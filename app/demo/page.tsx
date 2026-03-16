"use client";
import { useState } from "react";
import { DEMO_FOOD_ENTRIES, DEMO_SYMPTOM_ENTRIES, computeCorrelations } from "@/lib/store";

const correlations = computeCorrelations(DEMO_FOOD_ENTRIES, DEMO_SYMPTOM_ENTRIES);

const SYMPTOM_EMOJI: Record<string, string> = {
  headache: "🤕", bloating: "🫃", fatigue: "😴", "brain fog": "🌫️",
  "joint pain": "🦴", "skin issues": "🩹", "mood swings": "😤", nausea: "🤢",
  "digestive issues": "💩", "stomach pain": "😖", anxiety: "😰",
};

function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 70 ? "bg-red-400" : value >= 40 ? "bg-orange-400" : "bg-yellow-400";
  const label = value >= 70 ? "Strong" : value >= 40 ? "Moderate" : "Weak";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-20 text-right">{label} ({value}%)</span>
    </div>
  );
}

function timeLabel(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function DemoPage() {
  const [tab, setTab] = useState<"patterns" | "timeline" | "triggers" | "safe">("patterns");

  const negativeSymptoms = ["headache", "bloating", "fatigue", "brain fog", "joint pain", "stomach pain", "digestive issues", "nausea", "anxiety", "mood swings"];
  const triggerCorrs = correlations.filter(c => negativeSymptoms.some(s => c.symptom.includes(s)));

  const safeFoods = [
    { food: "eggs", energy: 4.8, count: 5 },
    { food: "oatmeal", energy: 4.6, count: 4 },
    { food: "salmon", energy: 4.5, count: 2 },
    { food: "banana", energy: 4.7, count: 6 },
    { food: "avocado", energy: 5.0, count: 2 },
    { food: "quinoa", energy: 4.9, count: 2 },
  ];

  const cutoff = Date.now() - 5 * 86400000;
  const timelineItems = [
    ...DEMO_FOOD_ENTRIES.filter(f => f.timestamp > cutoff).map(f => ({ ts: f.timestamp, type: "food" as const, label: f.foods.split(",")[0] })),
    ...DEMO_SYMPTOM_ENTRIES.filter(s => s.timestamp > cutoff).map(s => ({ ts: s.timestamp, type: "symptom" as const, label: s.symptom, severity: s.severity })),
  ].sort((a, b) => b.ts - a.ts);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 mb-6 text-sm text-amber-300">
        🎮 <strong>Demo Mode</strong> — This is sample data from a 2-week food diary. Patterns are based on real correlation logic.
      </div>

      <h1 className="text-2xl font-bold mb-2">✨ Pattern Dashboard — Demo</h1>
      <p className="text-gray-400 text-sm mb-6">2 weeks of data · 25 food entries · 17 symptom logs</p>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Correlations", value: correlations.length },
          { label: "Trigger Foods", value: new Set(triggerCorrs.map(c => c.food)).size },
          { label: "Safe Foods", value: safeFoods.length },
          { label: "Days Tracked", value: 14 },
        ].map(s => (
          <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-emerald-400">{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white/5 p-1 rounded-xl">
        {(["patterns", "triggers", "safe", "timeline"] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              tab === t ? "bg-emerald-500/30 text-emerald-400" : "text-gray-400 hover:text-gray-300"
            }`}
          >
            {t === "patterns" ? "🔗 Patterns" : t === "triggers" ? "🚨 Triggers" : t === "safe" ? "✅ Safe" : "⏱️ Timeline"}
          </button>
        ))}
      </div>

      {tab === "patterns" && (
        <div className="space-y-3">
          <p className="text-sm text-gray-400 mb-4">AI found these food→symptom connections in the data:</p>
          {correlations.slice(0, 10).map((c, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold capitalize text-orange-300 bg-orange-500/10 px-2 py-0.5 rounded-lg">{c.food}</span>
                  <span className="text-gray-500 text-sm">→ within 2-8 hours →</span>
                  <span className="capitalize">
                    {SYMPTOM_EMOJI[c.symptom] || "⚠️"} <span className="text-gray-300">{c.symptom}</span>
                  </span>
                </div>
                <span className="text-xs text-gray-500 shrink-0">{c.occurrences}/{c.totalFoodEaten} times</span>
              </div>
              <ConfidenceBar value={c.confidence} />
            </div>
          ))}
        </div>
      )}

      {tab === "triggers" && (
        <div>
          <p className="text-sm text-gray-400 mb-4">Foods most associated with negative symptoms:</p>
          <div className="space-y-3">
            {[...new Set(triggerCorrs.map(c => c.food))].map(food => {
              const related = triggerCorrs.filter(c => c.food === food).sort((a, b) => b.confidence - a.confidence);
              return (
                <div key={food} className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <div className="font-bold capitalize text-red-300 text-lg mb-2">🚫 {food}</div>
                  <div className="space-y-1.5">
                    {related.map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span>{SYMPTOM_EMOJI[r.symptom] || "⚠️"} <span className="capitalize text-gray-300">{r.symptom}</span></span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${r.confidence >= 70 ? "bg-red-500/30 text-red-300" : "bg-orange-500/30 text-orange-300"}`}>
                          {r.confidence}% confidence
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "safe" && (
        <div>
          <p className="text-sm text-gray-400 mb-4">Foods eaten when feeling best — no negative correlations found:</p>
          <div className="grid grid-cols-2 gap-3">
            {safeFoods.map(f => (
              <div key={f.food} className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                <div className="font-bold capitalize text-emerald-300 text-lg mb-1">{f.food}</div>
                <div className="text-sm text-gray-400">⚡ Energy {f.energy}/5</div>
                <div className="text-xs text-gray-500">Eaten {f.count} times</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "timeline" && (
        <div>
          <p className="text-sm text-gray-400 mb-4">Last 5 days — meals and symptoms on the same timeline:</p>
          <div className="relative border-l-2 border-white/10 ml-3 space-y-0">
            {timelineItems.map((item, i) => (
              <div key={i} className="relative pl-6 pb-4">
                <div className={`absolute -left-2 top-1.5 w-4 h-4 rounded-full border-2 ${
                  item.type === "food"
                    ? "bg-emerald-500 border-emerald-700"
                    : "bg-orange-400 border-orange-600"
                }`} />
                <div className="text-xs text-gray-500 mb-0.5">{timeLabel(item.ts)}</div>
                <div className={`text-sm font-medium ${item.type === "food" ? "text-emerald-300" : "text-orange-300"}`}>
                  {item.type === "food" ? "🍽️" : (SYMPTOM_EMOJI[item.label] || "⚠️")} <span className="capitalize">{item.label}</span>
                  {item.type === "symptom" && "severity" in item && (
                    <span className="ml-2 text-xs text-gray-500">severity {(item as {severity: number}).severity}/5</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 border-t border-white/10 pt-8 text-center">
        <p className="text-gray-400 mb-4">Ready to find your own patterns?</p>
        <a href="/journal" className="inline-block bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-8 py-3 rounded-xl transition-colors">
          Start Tracking Free →
        </a>
      </div>
    </div>
  );
}
