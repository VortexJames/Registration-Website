import Image from "next/image";
import RegistrationCard from "@/components/RegistrationCard";

/**
 * Landing Page
 *
 * Layout:
 *   - Full-viewport hero background (generated image)
 *   - Dark overlay gradient for readability
 *   - Centred content column:
 *       • Event metadata / countdown copy (left-aligned on desktop)
 *       • Registration card (glassmorphic, right-aligned on desktop)
 *   - Footer strip with trust signals
 */
export default function Home() {
  return (
    <main className="relative min-h-dvh flex flex-col overflow-x-hidden">

      {/* ── Background Image ──────────────────────────────────────────── */}
      <div className="fixed inset-0 -z-10">
        <Image
          src="/hero-bg.jpg"
          alt=""
          fill
          priority
          quality={90}
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
        {/* Multi-layer overlay for depth & text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(4,4,18,0.82) 0%, rgba(8,6,26,0.65) 50%, rgba(16,4,34,0.78) 100%)",
          }}
        />
        {/* Bottom vignette */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-40"
          style={{
            background:
              "linear-gradient(to top, rgba(4,4,18,0.9) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* ── Top Navigation Bar ────────────────────────────────────────── */}
      <header className="relative z-10 w-full px-6 py-5 flex items-center justify-between max-w-6xl mx-auto">
        {/* Logo mark */}
        <div className="flex items-center gap-2.5 select-none">
          {/* Abstract hex logo */}
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none">
            <polygon
              points="16,2 29,9 29,23 16,30 3,23 3,9"
              fill="none"
              stroke="url(#logoGrad)"
              strokeWidth="2"
            />
            <polygon
              points="16,8 23,12 23,20 16,24 9,20 9,12"
              fill="url(#logoGrad)"
              opacity="0.35"
            />
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#f0abfc" />
              </linearGradient>
            </defs>
          </svg>
          <span
            className="text-base font-bold tracking-tight"
            style={{
              background: "linear-gradient(90deg, #a78bfa, #f0abfc)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Summit&nbsp;2026
          </span>
        </div>

        {/* Nav links */}
        <nav aria-label="Site navigation" className="hidden sm:flex items-center gap-6">
          {["Speakers", "Schedule", "Venue", "FAQ"].map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="text-sm font-medium transition-colors hover:text-violet-300"
              style={{ color: "rgba(200,195,230,0.75)" }}
            >
              {link}
            </a>
          ))}
        </nav>
      </header>

      {/* ── Hero Content ──────────────────────────────────────────────── */}
      <section
        className="relative z-10 flex-1 flex items-center"
        aria-labelledby="hero-heading"
      >
        <div className="w-full max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left column — event details */}
          <div className="flex flex-col gap-6 animate-fade-slide-up">
            {/* Date pill */}
            <div
              className="self-start flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{
                background: "rgba(167,139,250,0.1)",
                border: "1px solid rgba(167,139,250,0.25)",
                color: "#c4b5fd",
              }}
            >
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: "#a78bfa" }}
                aria-hidden="true"
              />
              12–14 September 2026 · San Francisco, CA
            </div>

            {/* Headline */}
            <div>
              <h2
                id="hero-heading"
                className="text-5xl sm:text-6xl font-extrabold leading-[1.05] tracking-tight text-white"
              >
                The Future{" "}
                <span
                  className="text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #a78bfa 0%, #f0abfc 50%, #818cf8 100%)",
                  }}
                >
                  Starts Here.
                </span>
              </h2>
              <p className="mt-4 text-lg leading-relaxed max-w-md" style={{ color: "#a09ec0" }}>
                Three days. 200+ speakers. Groundbreaking talks on AI, Web3, and
                the next wave of product innovation.
              </p>
            </div>

            {/* Trust / social proof row */}
            <div className="flex flex-wrap gap-6 pt-2">
              {[
                { value: "12,000+", label: "Attendees" },
                { value: "200+", label: "Speakers" },
                { value: "48", label: "Sessions" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p
                    className="text-2xl font-bold"
                    style={{
                      background: "linear-gradient(90deg, #a78bfa, #f0abfc)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {value}
                  </p>
                  <p className="text-xs mt-0.5 font-medium" style={{ color: "#6d6a8a" }}>
                    {label}
                  </p>
                </div>
              ))}
            </div>

            {/* Speaker avatars */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                {["🧑‍💻", "👩‍🔬", "🧑‍🎨", "👩‍💼", "🧑‍🚀"].map((emoji, i) => (
                  <div
                    key={i}
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-base"
                    style={{
                      background: `hsl(${260 + i * 20}deg 60% 25%)`,
                      border: "2px solid rgba(10,8,24,0.9)",
                    }}
                  >
                    {emoji}
                  </div>
                ))}
              </div>
              <p className="text-sm" style={{ color: "#7d7aaa" }}>
                Join world-class speakers &amp; innovators
              </p>
            </div>
          </div>

          {/* Right column — registration card */}
          <div
            className="flex justify-center lg:justify-end"
            style={{ animationDelay: "0.12s" }}
          >
            <RegistrationCard />
          </div>
        </div>
      </section>

      {/* ── Footer Strip ──────────────────────────────────────────────── */}
      <footer
        className="relative z-10 w-full border-t py-4"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{ color: "#4e4a6a" }}
        >
          <span>© 2026 Summit Events, Inc. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-violet-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
