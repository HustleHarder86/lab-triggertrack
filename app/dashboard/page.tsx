"use client";
import { useState, useEffect } from "react";
import { getFoodEntries, getSymptomEntries, computeCorrelations, Correlation, FoodEntry, SymptomEntry } from "@/lib/store";
import Link from "next/link";

const SYMPTOM_EMOJI: Record<string, string> = {
  headache: "🤕", bloating: "🫃", fatigue: "😴", "brain fog": "🌫️",
  "joint pain": "🦴", "skin issues": "🩹", "mood swings": "😤", nausea: "🤢",
  "digestive issues": "💩", "heart palpitations": "💓", "hot flashes": "🥵", anxiety: "😰",
  "stomach pain": "😖",
};

function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 70 ? "bg-red-400" : value >= 40 ? "bg-orange-400" : "bg-yellow-400";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{value}%</span>
    </div>
  );
}

function timeLabel(ts: number) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function DashboardPage() {
  const [correlations, setCorrelations] = useState<Correlation[]>([]);
  const [foods, setFoods] = useState<FoodEntry[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomEntry[]>([]);

  useEffect(() => {
    const f = getFoodEntries();
    const s = getSymptomEntries();
    setFoods(f);
    setSymptoms(s);
    setCorrelations(computeCorrelations(f, s));
  }, []);

  const totalEntries = foods.length + symptoms.length;

  if (totalEntries === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">✨</div>
        <h1 className="text-2xl font-bold mb-3">No Data Yet</h1>
        <p className="text-gray-400 mb-6">Start logging meals and symptoms to see your patterns here.</p>
        <div className="flex gap-4 justify-center">
          <Link href="/journal" className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-xl font-medium transition-colors">
            Log a Meal
          </Link>
          <Link href="/demo" className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl font-medium transition-colors">
            See Demo
          </Link>
        </div>
      </div>
    );
  }

  const negativeSymptoms = ["headache", "bloating", "fatigue", "brain fog", "joint pain", "skin issues", "nausea", "digestive issues", "stomach pain", "anxiety", "mood swings"];
  
  const triggerCorrelations = correlations.filter(c => negativeSymptoms.some(s => c.symptom.includes(s)));
  
  // "Safe" foods = foods eaten with high mood/energy and no nearby symptoms
  const safeFoods: { food: string; avgEnergy: number; count: number }[] = [];
  const foodWordMap: Record<string, number[]> = {};
  for (const e of foods) {
    const words = e.foods.toLowerCase().split(/[\s,]+/).filter(w => w.length > 3);
    for (const w of words) {
      if (!foodWordMap[w]) foodWordMap[w] = [];
      foodWordMap[w].push(e.energy);
    }
  }
  for (const [food, energies] of Object.entries(foodWordMap)) {
    if (energies.length >= 2) {
      const avg = energies.reduce((a, b) => a + b, 0) / energies.length;
      const hasNegative = triggerCorrelations.some(c => c.food === food && c.confidence > 30);
      if (avg >= 4 && !hasNegative) {
        safeFoods.push({ food, avgEnergy: Math.round(avg * 10) / 10, count: energies.length });
      }
    }
  }
  safeFoods.sort((a, b) => b.avgEnergy - a.avgEnergy);

  // Timeline — last 48 hours
  const cutoff = Date.now() - 48 * 3600000;
  const timelineItems = [
    ...foods.filter(f => f.timestamp > cutoff).map(f => ({ ts: f.timestamp, type: "food" as const, label: f.foods.split(",")[0], data: f })),
    ...symptoms.filter(s => s.timestamp > cutoff).map(s => ({ ts: s.timestamp, type: "symptom" as const, label: s.symptom, data: s })),
  ].sort((a, b) => b.ts - a.ts);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">✨ Pattern Dashboard</h1>
      <p className="text-gray-400 text-sm mb-8">Based on {foods.length} food entries and {symptoms.length} symptom logs.</p>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Correlations Found", value: correlations.length },
          { label: "Trigger Foods", value: triggerCorrelations.length > 0 ? new Set(triggerCorrelations.map(c => c.food)).size : 0 },
          { label: "Safe Foods", value: safeFoods.length },
        ].map(s => (
          <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-emerald-400">{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Top correlations */}
      {correlations.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">🔗 Top Correlations</h2>
          <div className="space-y-3">
            {correlations.slice(0, 8).map((c, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold capitalize text-orange-300">{c.food}</span>
                    <span className="text-gray-500">→</span>
                    <span className="capitalize text-gray-300">
                      {SYMPTOM_EMOJI[c.symptom] || "⚠️"} {c.symptom}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">{c.occurrences}x</span>
                </div>
                <ConfidenceBar value={c.confidence} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trigger foods */}
      {triggerCorrelations.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">🚨 Trigger Foods</h2>
          <div className="grid grid-cols-2 gap-3">
            {[...new Set(triggerCorrelations.map(c => c.food))].slice(0, 8).map(food => {
              const worst = triggerCorrelations.filter(c => c.food === food).sort((a, b) => b.confidence - a.confidence)[0];
              return (
                <div key={food} className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <div className="font-semibold capitalize text-red-300 mb-1">{food}</div>
                  <div className="text-xs text-gray-400">
                    {SYMPTOM_EMOJI[worst.symptom] || "⚠️"} {worst.symptom} ({worst.confidence}% confidence)
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Safe foods */}
      {safeFoods.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">✅ Safe Foods</h2>
          <div className="grid grid-cols-2 gap-3">
            {safeFoods.slice(0, 6).map(f => (
              <div key={f.food} className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                <div className="font-semibold capitalize text-emerald-300 mb-1">{f.food}</div>
                <div className="text-xs text-gray-400">⚡ Avg energy {f.avgEnergy}/5 · {f.count} times</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      {timelineItems.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">⏱️ Last 48 Hours</h2>
          <div className="relative border-l border-white/10 ml-3 space-y-0">
            {timelineItems.map((item, i) => (
              <div key={i} className="relative pl-6 pb-4">
                <div className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full border-2 ${
                  item.type === "food" ? "bg-emerald-500 border-emerald-700" : "bg-orange-400 border-orange-600"
                }`} />
                <div className="text-xs text-gray-500 mb-0.5">{timeLabel(item.ts)}</div>
                <div className={`text-sm ${item.type === "food" ? "text-emerald-300" : "text-orange-300"}`}>
                  {item.type === "food" ? "🍽️" : (SYMPTOM_EMOJI[item.label] || "⚠️")} {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
