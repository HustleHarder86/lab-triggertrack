"use client";
import { useState, useEffect } from "react";
import { getSymptomEntries, saveSymptomEntry, SymptomEntry } from "@/lib/store";

const PRESET_SYMPTOMS = [
  { emoji: "🤕", name: "headache" },
  { emoji: "🫃", name: "bloating" },
  { emoji: "😴", name: "fatigue" },
  { emoji: "🌫️", name: "brain fog" },
  { emoji: "🦴", name: "joint pain" },
  { emoji: "🩹", name: "skin issues" },
  { emoji: "😤", name: "mood swings" },
  { emoji: "🤢", name: "nausea" },
  { emoji: "💩", name: "digestive issues" },
  { emoji: "💓", name: "heart palpitations" },
  { emoji: "🥵", name: "hot flashes" },
  { emoji: "😰", name: "anxiety" },
];

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const SYMPTOM_EMOJI: Record<string, string> = Object.fromEntries(PRESET_SYMPTOMS.map(s => [s.name, s.emoji]));

export default function SymptomsPage() {
  const [entries, setEntries] = useState<SymptomEntry[]>([]);
  const [selected, setSelected] = useState("");
  const [custom, setCustom] = useState("");
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setEntries(getSymptomEntries());
  }, []);

  const symptom = custom.trim() || selected;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!symptom) return;
    saveSymptomEntry({ timestamp: Date.now(), symptom, severity, notes });
    setEntries(getSymptomEntries());
    setSelected("");
    setCustom("");
    setSeverity(3);
    setNotes("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">🩺 Symptom Tracker</h1>
      <p className="text-gray-400 text-sm mb-6">Log how you&apos;re feeling right now. Be specific — it helps find patterns.</p>

      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">Select a symptom</label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {PRESET_SYMPTOMS.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => { setSelected(s.name); setCustom(""); }}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs transition-all ${
                  selected === s.name && !custom
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                    : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-gray-300"
                }`}
              >
                <span className="text-xl">{s.emoji}</span>
                <span className="capitalize">{s.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Or enter custom symptom</label>
          <input
            value={custom}
            onChange={(e) => { setCustom(e.target.value); setSelected(""); }}
            placeholder="e.g. itchy eyes, chest tightness..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            Severity: <span className="text-emerald-400">{severity}/5</span>
          </label>
          <div className="flex gap-2">
            {[1,2,3,4,5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSeverity(n)}
                className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-all ${
                  severity >= n
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                    : "border-white/10 bg-white/5 text-gray-500"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>Mild</span><span>Severe</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Notes (optional)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any other context..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <button
          type="submit"
          disabled={!symptom}
          className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {saved ? "✅ Logged!" : "Log Symptom"}
        </button>
      </form>

      <h2 className="text-lg font-semibold mb-4">Recent Symptoms</h2>
      {entries.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-3">✨</div>
          <p>No symptoms logged yet. Hopefully it stays that way!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((e) => (
            <div key={e.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{SYMPTOM_EMOJI[e.symptom] || "⚠️"}</span>
                <div>
                  <div className="font-medium capitalize">{e.symptom}</div>
                  {e.notes && <div className="text-sm text-gray-400">{e.notes}</div>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-500 mb-1">{timeAgo(e.timestamp)}</div>
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(n => (
                    <div key={n} className={`w-2 h-2 rounded-full ${n <= e.severity ? "bg-orange-400" : "bg-white/10"}`} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
