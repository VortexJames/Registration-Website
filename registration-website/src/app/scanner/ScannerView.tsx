"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { eventConfig } from "@config/event.config";

// ─── Types ────────────────────────────────────────────────────────────────────
type ScanResult = "success" | "duplicate" | "invalid" | null;

interface ScanModal {
  type: ScanResult;
  name?: string;
  time?: string;
  ticketId?: string;
}

interface StaffSession {
  email: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

interface Props {
  session: StaffSession;
  scriptUrl: string;
  onSignOut: () => void;
}

// ─── Ticket ID extractor ──────────────────────────────────────────────────────
// Resilience strategy (tried in order):
//   1. Configured prefix match anywhere in the raw string  →  "HCK-AB1234"
//   2. URL ?ticket= query param containing the prefix      →  https://…?ticket=HCK-AB1234
//   3. Legacy TKT- fallback (backward compat with old QRs) →  "TKT-AB1234"
//   4. Raw text fallback — return the trimmed+uppercased string and let the
//      server decide; avoids silently swallowing ambiguous / unknown IDs.
function extractTicketId(raw: string): string | null {
  if (!raw) return null;
  const clean = raw.trim();

  // Escape the prefix for use in a RegExp
  const prefix  = (eventConfig.ticketPrefix || "TKT").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`${prefix}-[A-Z0-9]+`, "i");

  // ── Stage 1: direct match anywhere in the string ──
  const directMatch = clean.match(pattern);
  if (directMatch) return directMatch[0].toUpperCase();

  // ── Stage 2: URL with ?ticket= param ──
  try {
    const url   = new URL(clean);
    const param = url.searchParams.get("ticket");
    if (param) {
      const m = param.match(pattern);
      if (m) return m[0].toUpperCase();
    }
  } catch { /* not a URL — continue */ }

  // ── Stage 3: legacy TKT- prefix (backward compat) ──
  if ((eventConfig.ticketPrefix as string) !== "TKT") {
    const legacyMatch = clean.match(/TKT-[A-Z0-9]+/i);
    if (legacyMatch) return legacyMatch[0].toUpperCase();
  }

  // ── Stage 4: raw fallback — pass through and let the server validate ──
  // Only pass through if it looks like a ticket ID (no spaces, reasonable length)
  const trimmed = clean.toUpperCase();
  if (trimmed.length <= 32 && !/\s/.test(trimmed)) return trimmed;

  return null;
}


// ─── Audio feedback (Web Audio API) ──────────────────────────────────────────
function playTone(type: "success" | "duplicate" | "invalid") {
  try {
    const ctx  = new AudioContext();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const configs = {
      success:   { freq: 880, dur: 0.18, type: "sine"     as OscillatorType },
      duplicate: { freq: 440, dur: 0.22, type: "square"   as OscillatorType },
      invalid:   { freq: 220, dur: 0.28, type: "sawtooth" as OscillatorType },
    };
    const cfg = configs[type];
    osc.type = cfg.type;
    osc.frequency.setValueAtTime(cfg.freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.dur);
    osc.start();
    osc.stop(ctx.currentTime + cfg.dur);
  } catch { /* AudioContext not available */ }
}

// ─── Result Modal ─────────────────────────────────────────────────────────────
function ResultModal({ modal }: { modal: ScanModal }) {
  const configs = {
    success: {
      bg: "rgba(16,185,129,0.13)", border: "rgba(16,185,129,0.45)",
      glow: "rgba(16,185,129,0.35)", color: "#34d399",
      label: "Checked In Successfully ✓",
      icon: (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
          stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    },
    duplicate: {
      bg: "rgba(245,158,11,0.13)", border: "rgba(245,158,11,0.45)",
      glow: "rgba(245,158,11,0.3)", color: "#fbbf24",
      label: "Already Checked In ⚠",
      icon: (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
          stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
    },
    invalid: {
      bg: "rgba(239,68,68,0.13)", border: "rgba(239,68,68,0.45)",
      glow: "rgba(239,68,68,0.3)", color: "#f87171",
      label: "Invalid Pass ✕",
      icon: (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
          stroke="#f87171" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      ),
    },
  };
  if (!modal.type) return null;
  const cfg = configs[modal.type];
  return (
    <div className="result-modal-overlay" role="status" aria-live="assertive">
      <div
        className="result-modal animate-slide-up"
        style={{
          background: cfg.bg,
          border: `1.5px solid ${cfg.border}`,
          boxShadow: `0 0 48px ${cfg.glow}, 0 24px 64px rgba(0,0,0,0.6)`,
        }}
      >
        <div
          className="result-icon-circle animate-pop-in"
          style={{ borderColor: cfg.border, boxShadow: `0 0 28px ${cfg.glow}` }}
        >
          {cfg.icon}
        </div>
        <p className="result-label" style={{ color: cfg.color }}>{cfg.label}</p>
        {modal.name && <p className="result-name">{modal.name}</p>}
        {modal.type === "duplicate" && modal.time && (
          <p className="result-time">Checked in at {modal.time}</p>
        )}
        {modal.ticketId && <p className="result-ticket">{modal.ticketId}</p>}
      </div>
    </div>
  );
}

// ─── Scanner View ─────────────────────────────────────────────────────────────
export default function ScannerView({ session, scriptUrl, onSignOut }: Props) {
  const [modal, setModal]         = useState<ScanModal>({ type: null });
  const [scanning, setScanning]   = useState(true);
  const [scanCount, setScanCount] = useState(0);
  const [isPosting, setIsPosting] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const qrRef      = useRef<InstanceType<typeof import("html5-qrcode").Html5Qrcode> | null>(null);
  const pauseRef   = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Kept for potential future use (e.g. dynamic sizing)
  const containerRef = useRef<HTMLDivElement>(null);

  // ── Start / Stop camera ────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (qrRef.current) return;
    const { Html5Qrcode } = await import("html5-qrcode");
    const scanner = new Html5Qrcode("qr-reader");
    qrRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        handleQrDetect,
        () => { /* scan frame errors — ignore */ }
      );
      setScanning(true);
    } catch (err) {
      console.error("Camera error:", err);
      setScanning(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stopCamera = useCallback(async () => {
    if (qrRef.current) {
      try { await qrRef.current.stop(); } catch { /* ignore */ }
      try { qrRef.current.clear(); }    catch { /* ignore */ }
      qrRef.current = null;
    }
    setScanning(false);
  }, []);

  // ── Shared check-in POST logic ─────────────────────────────────────────────
  const doCheckIn = useCallback(async (rawText: string, resumeCamera: () => void) => {
    const ticketId = extractTicketId(rawText);

    if (!ticketId) {
      playTone("invalid");
      setModal({ type: "invalid", ticketId: rawText.slice(0, 32) });
      setTimeout(() => {
        setModal({ type: null });
        pauseRef.current = false;
        resumeCamera();
      }, 2500);
      return;
    }

    setIsPosting(true);
    try {
      const res  = await fetch(scriptUrl, {
        method:  "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body:    JSON.stringify({ action: "checkIn", ticketId, staffEmail: session.email }),
      });
      const data = await res.json();

      if (data?.result === "success") {
        playTone("success");
        setScanCount((c) => c + 1);
        setModal({ type: "success", name: data.name, ticketId });
      } else if (data?.result === "already_checked_in") {
        playTone("duplicate");
        setModal({ type: "duplicate", name: data.name, time: data.time, ticketId });
      } else {
        playTone("invalid");
        setModal({ type: "invalid", ticketId });
      }
    } catch {
      playTone("invalid");
      setModal({ type: "invalid", ticketId });
    } finally {
      setIsPosting(false);
    }

    setTimeout(() => {
      setModal({ type: null });
      pauseRef.current = false;
      resumeCamera();
    }, 2500);
  }, [scriptUrl, session.email]);

  // ── Camera QR detect handler ───────────────────────────────────────────────
  const handleQrDetect = useCallback(async (rawText: string) => {
    if (pauseRef.current || isPosting) return;
    pauseRef.current = true;
    await stopCamera();
    await doCheckIn(rawText, startCamera);
  }, [isPosting, stopCamera, doCheckIn, startCamera]);

  // ── Image upload handler ───────────────────────────────────────────────────
  const handleImageFile = useCallback(async (file: File) => {
    if (uploadBusy || isPosting) return;

    // Stop live camera while processing image
    const wasScanning = !!qrRef.current;
    if (wasScanning) await stopCamera();

    setUploadBusy(true);
    pauseRef.current = true;

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      // Create a temporary off-screen scanner just for file scanning
      const tempId = "qr-file-scanner";
      let tempDiv = document.getElementById(tempId);
      if (!tempDiv) {
        tempDiv = document.createElement("div");
        tempDiv.id = tempId;
        tempDiv.style.display = "none";
        document.body.appendChild(tempDiv);
      }
      const fileScanner = new Html5Qrcode(tempId);
      const decoded = await fileScanner.scanFile(file, /* showImage */ false);
      try { fileScanner.clear(); } catch { /* ignore */ }
      await doCheckIn(decoded, wasScanning ? startCamera : () => {});
    } catch {
      // QR not found in image
      playTone("invalid");
      setModal({ type: "invalid" });
      setTimeout(() => {
        setModal({ type: null });
        pauseRef.current = false;
        if (wasScanning) startCamera();
      }, 2500);
    } finally {
      setUploadBusy(false);
      // Reset file input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [uploadBusy, isPosting, stopCamera, startCamera, doCheckIn]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  }, [handleImageFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) handleImageFile(file);
  }, [handleImageFile]);

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  useEffect(() => {
    startCamera();
    return () => { stopCamera(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isBusy = isPosting || uploadBusy;

  return (
    <div className="scanner-page-bg min-h-dvh flex flex-col">

      {/* ── Top bar ── */}
      <header className="scanner-topbar">
        {/* Left: back link + avatar + name */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium transition-colors mr-1"
            style={{ color: "#a09ec0" }}
            aria-label="Return to main page"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Main Page
          </Link>
          <div style={{ width: "1px", height: "16px", background: "rgba(255,255,255,0.1)" }} className="hidden sm:block" aria-hidden="true" />
          {session.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.avatarUrl} alt={session.name}
              className="w-9 h-9 rounded-full border-2"
              style={{ borderColor: "rgba(167,139,250,0.4)" }} />
          ) : (
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: "linear-gradient(135deg,#7c3aed,#a78bfa)" }}>
              {session.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-white leading-none">{session.name}</p>
            <p className="text-xs mt-0.5" style={{ color: "#a09ec0" }}>{session.role}</p>
          </div>
        </div>

        {/* Right: scan counter + sign out */}
        <div className="flex items-center gap-3">
          <div className="scanner-badge">
            <span className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: scanning ? "#34d399" : "#6d6a8a" }} />
            <span className="text-xs font-semibold" style={{ color: "#a09ec0" }}>
              {scanCount} checked in
            </span>
          </div>
          <button id="scanner-sign-out-btn" onClick={onSignOut} className="btn-sign-out" aria-label="Sign out">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* ── Main scanner area ── */}
      <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-8">

        <div className="text-center mb-2">
          <h2 className="text-xl font-bold text-white tracking-tight">QR Check-In Scanner</h2>
          <p className="text-sm mt-1" style={{ color: "#a09ec0" }}>
            Point camera at attendee&apos;s QR code
          </p>
        </div>

        {/* Camera viewfinder */}
        <div className="scanner-viewfinder-wrap" ref={containerRef}>
          <div className="scanner-corners" aria-hidden="true">
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
          </div>
          {scanning && !modal.type && (
            <div className="scanner-line" aria-hidden="true" />
          )}
          <div id="qr-reader" className="scanner-qr-reader" />
        </div>

        {/* Status pill */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold"
          style={{
            background: scanning ? "rgba(52,211,153,0.08)" : "rgba(107,114,128,0.1)",
            border: `1px solid ${scanning ? "rgba(52,211,153,0.3)" : "rgba(107,114,128,0.2)"}`,
            color: scanning ? "#34d399" : "#6b7280",
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              background: scanning ? "#34d399" : "#6b7280",
              animation: scanning ? "pulse 1.5s ease-in-out infinite" : "none",
            }}
          />
          {isBusy ? "Processing…" : scanning ? "Camera Active — Ready to Scan" : "Paused"}
        </div>

        {/* ── Image upload fallback ── */}
        <div className="upload-zone-wrap w-full" style={{ maxWidth: "380px" }}>
          <div className="upload-divider">
            <span>or upload QR image</span>
          </div>

          <input
            ref={fileInputRef}
            id="qr-file-input"
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={isBusy}
            onChange={handleFileChange}
            aria-label="Upload QR code image"
          />

          <label
            htmlFor="qr-file-input"
            className={`upload-dropzone${isDragging ? " dragging" : ""}${isBusy ? " busy" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {uploadBusy ? (
              /* Spinner while processing image */
              <div className="flex flex-col items-center gap-3">
                <svg
                  aria-hidden="true"
                  className="animate-spin-smooth"
                  width="28" height="28" viewBox="0 0 24 24"
                  fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round"
                >
                  <circle cx="12" cy="12" r="10" className="opacity-20" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
                <span className="text-sm font-medium" style={{ color: "#a78bfa" }}>
                  Reading QR code…
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                {/* Upload icon */}
                <div className="upload-icon-wrap">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold" style={{ color: "#c4b5fd" }}>
                    {isDragging ? "Drop image here" : "Drag & drop or click to browse"}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "#6d6a8a" }}>
                    PNG, JPG, WebP — any QR code screenshot
                  </p>
                </div>
              </div>
            )}
          </label>
        </div>
      </main>

      {/* ── Result modal overlay ── */}
      {modal.type && <ResultModal modal={modal} />}
    </div>
  );
}
