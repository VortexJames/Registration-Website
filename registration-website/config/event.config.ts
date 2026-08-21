// ─────────────────────────────────────────────────────────────────────────────
//  config/event.config.ts
//
//  SINGLE SOURCE OF TRUTH for all event-specific data.
//  Edit the fields below to brand this template for your event.
//  Then set your environment variables in `.env.local` (see .env.example).
// ─────────────────────────────────────────────────────────────────────────────

export const eventConfig = {
  // ── Core identity ──────────────────────────────────────────────────────────
  /** Full display name shown in headings, emails, and browser tab. */
  name: "Hackathon Alpha 2026",

  /** Short name used in compact contexts (badges, tab titles, etc.). */
  shortName: "Summit2026",

  /** One-sentence description used in meta tags and the hero sub-headline. */
  description:
    "Three days. 200+ speakers. Groundbreaking talks on AI, Web3, and the next wave of product innovation — completely free.",

  /** SEO meta description (longer form for og:description / <meta description>). */
  metaDescription:
    "Secure your seat at Summit 2026 — the premier tech conference of the year. " +
    "Register now and receive your personalised access pass & QR code instantly.",

  // ── Event logistics ────────────────────────────────────────────────────────
  /** Human-readable date range shown in pills and footers. */
  date: "Sep 12–14, 2026",

  /** Short date string used in the registration card badge. */
  dateShort: "Sep 12, 2026",

  /** Venue name shown in the venue section. */
  venue: "Moscone Center West",

  /** Full venue address shown as sub-text in the venue section. */
  venueAddress: "747 Howard St, San Francisco, CA 94103 · 15 min from SFO via BART",

  /** Google Maps link for the venue's "Open in Maps" button. */
  venueMapsUrl:
    "https://maps.google.com/?q=Moscone+Center+West+San+Francisco",

  // ── URLs ───────────────────────────────────────────────────────────────────
  /**
   * External landing / main website URL.
   * After a successful registration the user is shown a link to this URL.
   * Also used as the canonical site URL in og:url.
   */
  officialWebsiteUrl: "https://summit2026.io",

  /** Support / contact email shown in the success screen and footer. */
  supportEmail: "support@summit2026.io",

  /** Organizer contact email shown in the footer. */
  contactEmail: "hello@summit2026.io",

  /** Organizer legal name shown in the footer copyright line. */
  organizerName: "Summit Events, Inc.",

  /** Copyright year. */
  year: "2026",

  // ── Theming ────────────────────────────────────────────────────────────────
  theme: {
    /**
     * Primary gradient start colour (violet by default).
     * Used in the logo mark, buttons, and accents.
     * Must be a valid CSS colour string.
     */
    primaryColor: "#2563eb",

    /**
     * Accent / gradient end colour (fuchsia by default).
     */
    accentColor: "#60a5fa",

    /**
     * Darker shade used for glow shadows and button backgrounds.
     */
    primaryDark: "#1e3a8a",

    /**
     * Path to the event logo image (relative to /public).
     * Set to "" to use the default SVG LogoMark instead.
     */
    logoPath: "",
  },

  // ── Ticket ─────────────────────────────────────────────────────────────────
  /**
   * Prefix for generated ticket IDs.
   * The Apps Script appends a 6-char alphanumeric suffix: e.g. "TKT-AB1234".
   * This must exactly match the prefix used in `apps-script/Code.gs`.
   */
  ticketPrefix: "HCK",

  // ── Stats row (hero section) ───────────────────────────────────────────────
  stats: [
    { value: "12,000+", label: "Attendees" },
    { value: "200+", label: "Speakers" },
    { value: "48", label: "Sessions" },
    { value: "3", label: "Days" },
  ],

  // ── Hero metadata pills ────────────────────────────────────────────────────
  heroPills: [
    { icon: "📅", label: "Sep 12–14, 2026" },
    { icon: "📍", label: "San Francisco, CA" },
    { icon: "🎟️", label: "Free · Limited Passes" },
  ],

  // ── Navigation links ───────────────────────────────────────────────────────
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Schedule", href: "#schedule" },
    { label: "Speakers", href: "#speakers" },
    { label: "Venue", href: "#venue" },
  ],

  // ── Event highlights bento grid ────────────────────────────────────────────
  highlights: [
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
  ],

  // ── Schedule / agenda ──────────────────────────────────────────────────────
  schedule: [
    { time: "08:00", label: "Doors Open & Registration" },
    { time: "09:00", label: "Opening Keynote — The AI-First Decade" },
    { time: "10:30", label: "Morning Sessions: AI · Web3 · Product" },
    { time: "12:30", label: "Networking Lunch & Expo Hall" },
    { time: "14:00", label: "Workshops & Investor Roundtables" },
    { time: "16:00", label: "Panel: Building the Next 100M-User Product" },
    { time: "17:30", label: "Closing Keynote & Awards" },
    { time: "18:30", label: "After-Party & Networking Reception" },
  ],

  // ── Why-attend highlights section copy ────────────────────────────────────
  highlightsSectionTitle: "Unparalleled Value,",
  highlightsSectionTitleAccent: "Zero Cost",
  highlightsSectionSubtitle:
    "Every pass includes full access to keynotes, workshops, the expo hall, and the evening networking reception.",

  // ── Schedule section copy ──────────────────────────────────────────────────
  scheduleSectionLabel: "Day 1 Overview",
  scheduleSectionSubtitle:
    "All times PDT · Full schedule released 2 weeks before the event.",

  // ── Registration card copy ─────────────────────────────────────────────────
  registrationCardTagline:
    "The premier innovation conference. Secure your seat — limited spots remaining.",
  registrationCardCapacityNote:
    "Limited capacity — only 847 passes remaining",

  // ── Hero CTA copy ──────────────────────────────────────────────────────────
  heroHeadline: "The Future",
  heroHeadlineAccent: "Starts Here.",
  heroPrimaryCtaLabel: "Claim Your Free Pass",
  heroSecondaryCtaLabel: "Explore Agenda",
} as const;

// Convenience type export so consuming files can type their props correctly.
export type EventConfig = typeof eventConfig;
