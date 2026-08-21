"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import { useGoogleLogin, googleLogout } from "@react-oauth/google";
import ScannerView from "./ScannerView";
import { eventConfig } from "@config/event.config";

// ─── Configuration ───────────────────────────────────────────────────────────
// The Apps Script URL is read from an environment variable — never hardcoded.
// Set NEXT_PUBLIC_APPS_SCRIPT_URL in .env.local (see .env.example).
const SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL ?? "";

// ─── Types ────────────────────────────────────────────────────────────────────
type Phase = "auth" | "verifying" | "denied" | "scanner";

interface StaffSession {
  email: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

// ─── Shared: Back to main page link ──────────────────────────────────────────
function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
      style={{ color: "#a09ec0" }}
      aria-label="Return to main page"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true">
        <polyline points="15 18 9 12 15 6" />
      </svg>
      Main Page
    </Link>
  );
}

// ─── Google logo SVG ─────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" className="animate-spin-smooth" width={size} height={size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" className="opacity-20" />
      <path d="M12 2a10 10 0 0 1 10 10" className="opacity-90" />
    </svg>
  );
}

// ─── Auth Screen ──────────────────────────────────────────────────────────────
function AuthScreen({
  onLogin,
  isVerifying,
  error,
}: {
  onLogin: () => void;
  isVerifying: boolean;
  error: string | null;
}) {
  return (
    <div className="scanner-page-bg min-h-dvh flex flex-col">
      {/* Sticky top bar */}
      <header className="scanner-topbar">
        <BackLink />
        <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: "#6d6a8a" }}>
          Staff Portal
        </span>
      </header>

      {/* Centred card */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="glass-card animate-fade-slide-up w-full max-w-sm mx-auto p-10 flex flex-col items-center text-center gap-8">
          {/* Logo */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg,${eventConfig.theme.primaryDark} 0%,${eventConfig.theme.primaryColor} 100%)`, boxShadow: `0 0 40px ${eventConfig.theme.primaryDark}66` }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <path d="M14 14h3v3h-3zM17 17h3v3h-3zM14 20h3" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight"
                style={{ background: `linear-gradient(90deg,${eventConfig.theme.primaryColor},${eventConfig.theme.accentColor})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {eventConfig.name}
              </h1>
              <p className="text-sm mt-1 font-medium" style={{ color: "#a09ec0" }}>Committee Check-In Portal</p>
            </div>
          </div>

          <div className="w-full h-px bg-gradient-to-r from-transparent via-violet-500/25 to-transparent" />

          <div className="flex flex-col gap-2 w-full">
            <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: "#6d6a8a" }}>Authorized Staff Only</p>
            <p className="text-sm leading-relaxed" style={{ color: "#a09ec0" }}>
              Sign in with your committee Google account to access the scanner.
            </p>
          </div>

          {error && (
            <div role="alert" className="w-full px-4 py-3 rounded-xl text-sm text-red-300 border animate-shake"
              style={{ background: "rgba(239,68,68,0.1)", borderColor: "rgba(239,68,68,0.3)" }}>
              {error}
            </div>
          )}

          <button id="google-sign-in-btn" onClick={onLogin} disabled={isVerifying}
            aria-label="Sign in with Google" className="btn-google w-full">
            {isVerifying ? (<><Spinner size={18} /><span>Verifying…</span></>) : (<><GoogleIcon /><span>Sign in with Google</span></>)}
          </button>

          <p className="text-xs" style={{ color: "#4e4a6a" }}>Access is restricted to whitelisted committee emails.</p>
        </div>
      </div>
    </div>
  );
}

// ─── Access Denied Screen ─────────────────────────────────────────────────────
function DeniedScreen({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  return (
    <div className="scanner-page-bg min-h-dvh flex flex-col">
      <header className="scanner-topbar">
        <BackLink />
        <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: "#6d6a8a" }}>Staff Portal</span>
      </header>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="glass-card animate-fade-slide-up w-full max-w-sm mx-auto p-10 flex flex-col items-center text-center gap-6">
          <div className="w-20 h-20 rounded-full flex items-center justify-center animate-pop-in"
            style={{ background: "rgba(239,68,68,0.12)", border: "2px solid rgba(239,68,68,0.45)", boxShadow: "0 0 32px rgba(239,68,68,0.3)" }}>
            <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none"
              stroke="#f87171" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Access Denied</h2>
            <p className="text-sm leading-relaxed" style={{ color: "#a09ec0" }}>
              <span className="text-white font-medium">{email}</span> is not an authorized committee member.
            </p>
            <p className="text-xs" style={{ color: "#6d6a8a" }}>Contact your event coordinator if you believe this is an error.</p>
          </div>

          <button id="denied-sign-out-btn" onClick={onSignOut} className="btn-danger w-full">
            Sign Out &amp; Try Another Account
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ScannerPage() {
  const [phase, setPhase]             = useState<Phase>("auth");
  const [isVerifying, setIsVerifying] = useState(false);
  const [authError, setAuthError]     = useState<string | null>(null);
  const [session, setSession]         = useState<StaffSession | null>(null);

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsVerifying(true);
      setAuthError(null);
      try {
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo",
          { headers: { Authorization: `Bearer ${tokenResponse.access_token}` } });
        const userInfo    = await userInfoRes.json();
        const staffEmail: string = userInfo.email   ?? "";
        const avatarUrl:  string = userInfo.picture ?? "";

        const verifyRes  = await fetch(SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body:    JSON.stringify({ action: "verifyStaff", staffEmail }),
        });
        const verifyData = await verifyRes.json();

        if (verifyData?.result === "success" && verifyData?.authorized) {
          setSession({ email: staffEmail, name: verifyData.name || staffEmail, role: verifyData.role || "Staff", avatarUrl });
          setPhase("scanner");
        } else if (verifyData?.result === "error") {
          setAuthError(`Server Error: ${verifyData.message}`);
          setPhase("auth");
        } else {
          setSession({ email: staffEmail, name: "", role: "", avatarUrl });
          setPhase("denied");
        }
      } catch {
        setAuthError("Verification failed. Check your connection and try again.");
        setPhase("auth");
      } finally {
        setIsVerifying(false);
      }
    },
    onError: () => {
      setAuthError("Google Sign-In was cancelled or failed. Please try again.");
      setIsVerifying(false);
    },
  });

  const handleSignOut = useCallback(() => {
    googleLogout();
    setSession(null);
    setPhase("auth");
    setAuthError(null);
  }, []);

  if (phase === "auth" || phase === "verifying") {
    return <AuthScreen onLogin={() => login()} isVerifying={isVerifying} error={authError} />;
  }
  if (phase === "denied") {
    return <DeniedScreen email={session?.email ?? ""} onSignOut={handleSignOut} />;
  }
  return <ScannerView session={session!} scriptUrl={SCRIPT_URL} onSignOut={handleSignOut} />;
}
