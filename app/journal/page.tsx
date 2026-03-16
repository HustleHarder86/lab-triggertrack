"use client";
import { useState, useEffect } from "react";
import { getFoodEntries, saveFoodEntry, FoodEntry } from "@/lib/store";

const MOOD_LABELS = ["😞", "😕", "😐", "🙂", "😄"];
const ENERGY_LABELS = ["🪫", "😴", "⚡", "🔋", "⚡⚡"];

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function JournalPage() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [foods, setFoods] = useState("");
  const [notes, setNotes] = useState("");
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setEntries(getFoodEntries());
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!foods.trim()) return;
    saveFoodEntry({ timestamp: Date.now(), foods, notes, mood, energy });
    setEntries(getFoodEntries());
    setFoods("");
    setNotes("");
    setMood(3);
    setEnergy(3);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">📝 Food Journal</h1>
      <p className="text-gray-400 text-sm mb-6">Log what you ate and how you feel right now.</p>

      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">What did you eat? *</label>
          <textarea
            value={foods}
            onChange={(e) => setFoods(e.target.value)}
            placeholder="e.g. Greek yogurt, granola, milk latte..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 resize-none"
            rows={2}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mood</label>
            <div className="flex gap-2">
              {MOOD_LABELS.map((l, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setMood(i + 1)}
                  className={`text-xl p-1 rounded-lg transition-all ${mood === i + 1 ? "bg-emerald-500/30 scale-110" : "opacity-40 hover:opacity-70"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Energy</label>
            <div className="flex gap-2">
              {ENERGY_LABELS.map((l, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setEnergy(i + 1)}
                  className={`text-xl p-1 rounded-lg transition-all ${energy === i + 1 ? "bg-emerald-500/30 scale-110" : "opacity-40 hover:opacity-70"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Notes (optional)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How are you feeling? Any observations..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {saved ? "✅ Logged!" : "Log Entry"}
        </button>
      </form>

      <h2 className="text-lg font-semibold mb-4">Recent Entries</h2>
      {entries.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-3">🍽️</div>
          <p>No entries yet. Start logging your first meal!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((e) => (
            <div key={e.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="font-medium text-gray-100">{e.foods}</div>
                  {e.notes && <div className="text-sm text-gray-400 mt-1">{e.notes}</div>}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-gray-500 mb-1">{timeAgo(e.timestamp)}</div>
                  <div className="flex gap-1 justify-end">
                    <span title="Mood">{MOOD_LABELS[e.mood - 1]}</span>
                    <span title="Energy">{ENERGY_LABELS[e.energy - 1]}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
