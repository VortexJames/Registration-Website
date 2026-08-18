import Link from "next/link";
import Image from "next/image";
import RegistrationCard from "@/components/RegistrationCard";

// ─── Data ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "About",     href: "#about"     },
  { label: "Schedule",  href: "#schedule"  },
  { label: "Speakers",  href: "#speakers"  },
  { label: "Venue",     href: "#venue"     },
];

const STATS = [
  { value: "12,000+", label: "Attendees" },
  { value: "200+",    label: "Speakers"  },
  { value: "48",      label: "Sessions"  },
  { value: "3",       label: "Days"      },
];

const HIGHLIGHTS = [
  {
    icon: "🧠",
    title: "AI & Deep Tech Keynotes",
    desc: "Hear directly from the researchers and founders redefining intelligence — from LLM architecture to autonomous agents in production.",
    accent: "#a78bfa",
    glow: "rgba(167,139,250,0.15)",
  },
  {
    icon: "🌐",
    title: "Web3 & Decentralised Future",
    desc: "From zero-knowledge proofs to real-world asset tokenization — explore where the next internet is being built.",
    accent: "#38bdf8",
    glow: "rgba(56,189,248,0.12)",
  },
  {
    icon: "🤝",
    title: "Curated Networking",
    desc: "Structured roundtables, investor meet-ups, and a dedicated networking floor connecting 12,000+ builders, founders, and executives.",
    accent: "#34d399",
    glow: "rgba(52,211,153,0.12)",
  },
  {
    icon: "🎟️",
    title: "Free Digital Pass",
    desc: "Register today and receive an instant QR-coded digital pass via email. No printer needed — just scan and walk in.",
    accent: "#f0abfc",
    glow: "rgba(240,171,252,0.12)",
  },
];

const SCHEDULE = [
  { time: "08:00",  label: "Doors Open & Registration" },
  { time: "09:00",  label: "Opening Keynote — The AI-First Decade" },
  { time: "10:30",  label: "Morning Sessions: AI · Web3 · Product" },
  { time: "12:30",  label: "Networking Lunch & Expo Hall" },
  { time: "14:00",  label: "Workshops & Investor Roundtables" },
  { time: "16:00",  label: "Panel: Building the Next 100M-User Product" },
  { time: "17:30",  label: "Closing Keynote & Awards" },
  { time: "18:30",  label: "After-Party & Networking Reception" },
];

// ─── Logo mark ────────────────────────────────────────────────────────────────
function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none">
      <polygon points="16,2 29,9 29,23 16,30 3,23 3,9" fill="none" stroke="url(#lg)" strokeWidth="2" />
      <polygon points="16,8 23,12 23,20 16,24 9,20 9,12" fill="url(#lg)" opacity="0.35" />
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#f0abfc" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <main className="relative min-h-dvh flex flex-col overflow-x-hidden bg-[#08080f] text-[#f1f0ff]">

      {/* ── Fixed hero background ── */}
      <div className="fixed inset-0 -z-10">
        <Image src="/hero-bg.jpg" alt="" fill priority quality={75}
          style={{ objectFit: "cover", objectPosition: "center" }} />
        <div aria-hidden="true" className="absolute inset-0"
          style={{ background: "linear-gradient(135deg,rgba(4,4,18,0.88) 0%,rgba(8,6,26,0.72) 50%,rgba(16,4,34,0.85) 100%)" }} />
        <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-64"
          style={{ background: "linear-gradient(to top,rgba(4,4,18,1) 0%,transparent 100%)" }} />
      </div>

      {/* ════════════════════════════════════
          NAVIGATION BAR
      ════════════════════════════════════ */}
      <header
        className="sticky top-0 z-50 w-full border-b"
        style={{
          background: "rgba(8,8,15,0.75)",
          backdropFilter: "blur(20px)",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 shrink-0 select-none">
            <LogoMark />
            <span className="text-base font-bold tracking-tight"
              style={{ background: "linear-gradient(90deg,#a78bfa,#f0abfc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Summit 2026
            </span>
            {/* Live registration badge */}
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-widest uppercase"
              style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", color: "#34d399" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              Registration Open
            </span>
          </a>

          {/* Centre nav */}
          <nav aria-label="Site navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => (
              <a key={label} href={href}
                className="px-4 py-2 text-sm font-medium rounded-lg transition-colors hover:text-white hover:bg-white/5"
                style={{ color: "rgba(200,195,230,0.7)" }}>
                {label}
              </a>
            ))}
          </nav>

          {/* Right CTA + Staff link */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/scanner"
              className="hidden sm:block text-xs font-medium transition-colors"
              style={{ color: "#6d6a8a" }}>
              Staff Portal
            </Link>
            <a href="#register"
              className="btn-primary !py-2 !px-5 !text-sm !font-semibold !rounded-lg !w-auto">
              Register Now
            </a>
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════ */}
      <section id="about" className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-10 lg:pt-28 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-center">

          {/* Left — copy */}
          <div className="flex flex-col gap-7 animate-fade-slide-up">

            {/* Metadata pill bar */}
            <div className="flex flex-wrap gap-2">
              {[
                { icon: "📅", label: "Sep 12–14, 2026" },
                { icon: "📍", label: "San Francisco, CA" },
                { icon: "🎟️", label: "Free · Limited Passes" },
              ].map(({ icon, label }) => (
                <span key={label}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ background: "rgba(167,139,250,0.09)", border: "1px solid rgba(167,139,250,0.22)", color: "#c4b5fd" }}>
                  <span>{icon}</span>{label}
                </span>
              ))}
            </div>

            {/* Headline */}
            <h2 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.04] tracking-tight text-white">
              The Future{" "}
              <span className="text-transparent bg-clip-text"
                style={{ backgroundImage: "linear-gradient(135deg,#a78bfa 0%,#f0abfc 50%,#818cf8 100%)" }}>
                Starts Here.
              </span>
            </h2>

            <p className="text-lg leading-relaxed max-w-md" style={{ color: "#a09ec0" }}>
              Three days. 200+ speakers. Groundbreaking talks on AI, Web3, and the next wave of product innovation — completely free.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-wrap gap-3">
              <a href="#register" className="btn-primary !w-auto !px-7 !py-3">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
                Claim Your Free Pass
              </a>
              <a href="#schedule"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1.5px solid rgba(255,255,255,0.12)",
                  color: "#e0deff",
                }}>
                Explore Agenda
              </a>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-8 pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              {STATS.map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-bold"
                    style={{ background: "linear-gradient(90deg,#a78bfa,#f0abfc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    {value}
                  </p>
                  <p className="text-xs mt-0.5 font-medium" style={{ color: "#6d6a8a" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — registration card */}
          <div className="flex justify-center lg:justify-end" style={{ animationDelay: "0.12s" }}>
            <div id="register" className="w-full max-w-md">
              {/* "Official Digital Pass" wrapper */}
              <div className="glass-card overflow-hidden">
                {/* Capacity notice banner */}
                <div className="px-8 py-3 flex items-center justify-between gap-4"
                  style={{ background: "rgba(167,139,250,0.07)", borderBottom: "1px solid rgba(167,139,250,0.12)" }}>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
                    <p className="text-xs font-semibold" style={{ color: "#fbbf24" }}>
                      Limited capacity — only 847 passes remaining
                    </p>
                  </div>
                  <span className="shrink-0 flex items-center gap-1 text-xs font-semibold"
                    style={{ color: "#34d399" }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Instant QR Delivery
                  </span>
                </div>
                {/* The existing form — fully preserved */}
                <RegistrationCard />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          EVENT HIGHLIGHTS BENTO GRID
      ════════════════════════════════════ */}
      <section id="speakers" className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "#a78bfa" }}>
            Why Attend
          </p>
          <h2 className="text-4xl font-extrabold text-white tracking-tight">
            Unparalleled Value, <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(135deg,#a78bfa,#f0abfc)" }}>Zero Cost</span>
          </h2>
          <p className="mt-4 text-base max-w-xl mx-auto" style={{ color: "#a09ec0" }}>
            Every pass includes full access to keynotes, workshops, the expo hall, and the evening networking reception.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {HIGHLIGHTS.map(({ icon, title, desc, accent, glow }) => (
            <div key={title}
              className="group relative flex flex-col gap-4 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
              style={{
                background: `radial-gradient(ellipse at top left, ${glow} 0%, rgba(10,10,20,0.6) 70%)`,
                border: "1px solid rgba(255,255,255,0.07)",
                backdropFilter: "blur(12px)",
              }}>
              {/* Icon */}
              <div className="text-3xl w-12 h-12 flex items-center justify-center rounded-xl"
                style={{ background: `${glow}`, border: `1px solid ${accent}22` }}>
                {icon}
              </div>
              <div>
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#a09ec0" }}>{desc}</p>
              </div>
              {/* Bottom accent line */}
              <div className="absolute bottom-0 left-6 right-6 h-px rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════
          AGENDA / TIMELINE
      ════════════════════════════════════ */}
      <section id="schedule" className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "#a78bfa" }}>Day 1 Overview</p>
          <h2 className="text-4xl font-extrabold text-white tracking-tight">Event Agenda</h2>
          <p className="mt-4 text-base" style={{ color: "#a09ec0" }}>All times PDT · Full schedule released 2 weeks before the event.</p>
        </div>

        <div className="max-w-2xl mx-auto flex flex-col gap-0">
          {SCHEDULE.map(({ time, label }, i) => (
            <div key={i} className="flex gap-5 group">
              {/* Timeline line + dot */}
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 mt-1.5 rounded-full shrink-0 border-2 transition-colors duration-200"
                  style={{ borderColor: "rgba(167,139,250,0.5)", background: "#08080f" }}
                  aria-hidden="true" />
                {i < SCHEDULE.length - 1 && (
                  <div className="w-px flex-1 mt-1" style={{ background: "rgba(255,255,255,0.07)" }} />
                )}
              </div>
              {/* Content */}
              <div className={`pb-7 ${i === SCHEDULE.length - 1 ? "pb-0" : ""} flex-1`}>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-base font-semibold text-white leading-tight group-hover:text-violet-300 transition-colors">
                    {label}
                  </p>
                  <span className="shrink-0 font-mono text-xs pt-0.5" style={{ color: "#6d6a8a" }}>{time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════
          VENUE SECTION
      ════════════════════════════════════ */}
      <section id="venue" className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="rounded-2xl overflow-hidden flex flex-col sm:flex-row items-center gap-8 p-8 sm:p-12"
          style={{ background: "rgba(167,139,250,0.06)", border: "1px solid rgba(167,139,250,0.15)" }}>
          <div className="text-5xl shrink-0">📍</div>
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "#a78bfa" }}>Venue</p>
            <h3 className="text-2xl font-bold text-white">Moscone Center West</h3>
            <p className="mt-1 text-sm" style={{ color: "#a09ec0" }}>747 Howard St, San Francisco, CA 94103 · 15 min from SFO via BART</p>
          </div>
          <div className="sm:ml-auto shrink-0">
            <a href="https://maps.google.com/?q=Moscone+Center+West+San+Francisco" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#e0deff" }}>
              Open in Maps ↗
            </a>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          FOOTER
      ════════════════════════════════════ */}
      <footer className="relative z-10 w-full mt-auto border-t py-8"
        style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(4,4,14,0.8)" }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 select-none">
            <LogoMark size={22} />
            <span className="text-sm font-bold" style={{ color: "#a09ec0" }}>Summit 2026</span>
          </div>

          <p className="text-xs text-center" style={{ color: "#4e4a6a" }}>
            © 2026 Summit Events, Inc. · Organised by the Global Innovators Foundation ·{" "}
            <a href="mailto:hello@summit2026.io" className="hover:text-violet-400 transition-colors">
              hello@summit2026.io
            </a>
          </p>

          {/* Quick links */}
          <div className="flex gap-5 text-xs" style={{ color: "#4e4a6a" }}>
            <a href="#" className="hover:text-violet-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Contact</a>
            <Link href="/scanner" className="hover:text-violet-400 transition-colors font-medium">Staff Portal</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
