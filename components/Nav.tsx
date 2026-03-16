"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const path = usePathname();
  const links = [
    { href: "/journal", label: "📝 Journal" },
    { href: "/symptoms", label: "🩺 Symptoms" },
    { href: "/dashboard", label: "✨ Patterns" },
    { href: "/demo", label: "🎮 Demo" },
  ];

  return (
    <nav className="border-b border-white/10 bg-[#0f1117]/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="font-bold text-emerald-400 text-lg tracking-tight">
          🌿 TriggerTrack
        </Link>
        <div className="flex gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                path === l.href
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
