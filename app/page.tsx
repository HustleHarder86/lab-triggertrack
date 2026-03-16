import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-1.5 rounded-full mb-6">
          🌿 AI-Powered Food Pattern Detection
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          Finally Understand{" "}
          <span className="text-emerald-400">What Your Food</span>
          <br />Does to Your Body
        </h1>
        <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
          Log meals and symptoms. Our AI finds hidden patterns — like "you get
          bloating 4 hours after eating dairy" — that take humans months to spot.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link
            href="/journal"
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors"
          >
            Start Tracking Free →
          </Link>
          <Link
            href="/demo"
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-semibold px-8 py-3.5 rounded-xl transition-colors"
          >
            See Demo Patterns
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
          {[
            { n: "2-8h", label: "Pattern window tracked" },
            { n: "30+", label: "Symptoms detected" },
            { n: "100%", label: "Private — local only" },
          ].map((s) => (
            <div key={s.n} className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{s.n}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: "📝", step: "1", title: "Log What You Eat", desc: "Quick text entry for meals. Takes 10 seconds. Log anytime, anywhere." },
            { icon: "🩺", step: "2", title: "Track How You Feel", desc: "Tap to select symptoms. Rate severity. Note energy & mood patterns." },
            { icon: "✨", step: "3", title: "AI Finds Patterns", desc: "We analyze your 2-8 hour windows and surface correlations with confidence scores." },
          ].map((card) => (
            <div key={card.step} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="text-3xl mb-4">{card.icon}</div>
              <div className="text-xs text-emerald-400 font-semibold mb-1">STEP {card.step}</div>
              <h3 className="font-bold text-lg mb-2">{card.title}</h3>
              <p className="text-gray-400 text-sm">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Made For</h2>
        <p className="text-gray-400 text-center mb-10">People who deserve answers, not guesswork.</p>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { icon: "🫃", title: "IBS & Digestive Issues", desc: "Finally pinpoint your triggers. Stop guessing, start knowing." },
            { icon: "🤰", title: "Pregnancy Nutrition", desc: "Track how foods affect your energy, nausea, and wellbeing during pregnancy." },
            { icon: "🔬", title: "Elimination Diets", desc: "Structured tracking makes reintroduction phase crystal clear." },
            { icon: "⚡", title: "Chronic Fatigue & Brain Fog", desc: "Connect the dots between what you eat and how you think & feel." },
          ].map((c) => (
            <div key={c.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 flex gap-4">
              <div className="text-3xl">{c.icon}</div>
              <div>
                <h3 className="font-semibold mb-1">{c.title}</h3>
                <p className="text-sm text-gray-400">{c.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* Free */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <div className="text-2xl font-bold mb-1">Free</div>
            <div className="text-4xl font-bold mb-6">$0</div>
            <ul className="space-y-3 text-sm text-gray-300 mb-8">
              {["Unlimited food logging", "Symptom tracking", "Basic pattern detection", "Local storage (private)"].map((f) => (
                <li key={f} className="flex gap-2"><span className="text-emerald-400">✓</span>{f}</li>
              ))}
            </ul>
            <Link href="/journal" className="block text-center bg-white/10 hover:bg-white/20 py-3 rounded-xl transition-colors font-medium">
              Get Started
            </Link>
          </div>
          {/* Premium */}
          <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-2xl p-8 relative">
            <div className="absolute -top-3 right-6 bg-emerald-500 text-white text-xs px-3 py-1 rounded-full font-semibold">POPULAR</div>
            <div className="text-2xl font-bold mb-1 text-emerald-400">Premium</div>
            <div className="text-4xl font-bold mb-6">$12.99<span className="text-lg text-gray-400">/mo</span></div>
            <ul className="space-y-3 text-sm text-gray-300 mb-8">
              {["Everything in Free", "Advanced AI correlations", "Export PDF reports", "Meal pattern calendar", "Priority support", "Coming soon: AI chat"].map((f) => (
                <li key={f} className="flex gap-2"><span className="text-emerald-400">✓</span>{f}</li>
              ))}
            </ul>
            <button className="block w-full text-center bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-xl transition-colors font-medium">
              Coming Soon
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-sm text-gray-500">
        <p>🌿 TriggerTrack — Your data stays on your device. Always private.</p>
      </footer>
    </main>
  );
}
