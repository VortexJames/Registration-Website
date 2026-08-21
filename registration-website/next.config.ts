import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // ── Turbopack alias (Next.js 16+ default bundler) ───────────────────────────
  // Registers @config/* so Turbopack resolves config/event.config.ts from
  // anywhere via: import { eventConfig } from "@config/event.config"
  turbopack: {
    root: __dirname,
    resolveAlias: {
      "@config": path.resolve(__dirname, "config"),
    },
  },
};

export default nextConfig;
