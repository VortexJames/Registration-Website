"use client";

import { useState, useId, FormEvent } from "react";
import { eventConfig } from "@config/event.config";

// ─── Configuration ──────────────────────────────────────────────────────────
// The Apps Script URL is read from an environment variable — never hardcoded.
// Set NEXT_PUBLIC_APPS_SCRIPT_URL in .env.local (see .env.example).
const SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL ?? "";

// ─── Types ───────────────────────────────────────────────────────────────────
type FormState = "idle" | "loading" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
}

// ─── Validation ──────────────────────────────────────────────────────────────
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(name: string, email: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!name.trim()) errors.name = "Full name is required.";
  if (!email.trim()) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  return errors;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Animated loading spinner (SVG) */
function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className="animate-spin-smooth"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="10" className="opacity-25" />
      <path d="M12 2a10 10 0 0 1 10 10" className="opacity-90" />
    </svg>
  );
}

/** Error alert banner */
function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" aria-live="assertive" className="banner-error animate-shake">
      {/* Warning icon */}
      <svg
        aria-hidden="true"
        className="shrink-0 mt-0.5"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

/** Inline field-level error */
function FieldError({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-1.5 text-xs text-red-400 pl-1">
      {message}
    </p>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function RegistrationCard() {
  // ── State ──
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [networkError, setNetworkError] = useState<string | null>(null);
  // Track whether the user has attempted submission (for "dirty" validation)
  const [submitted, setSubmitted] = useState(false);

  // Stable IDs for accessibility
  const nameId = useId();
  const emailId = useId();

  const isLoading = formState === "loading";

  // ── Live validation after first submit attempt ──
  function handleNameChange(value: string) {
    setName(value);
    if (submitted) {
      const errs = validate(value, email);
      setFieldErrors((prev) => ({ ...prev, name: errs.name }));
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    if (submitted) {
      const errs = validate(name, value);
      setFieldErrors((prev) => ({ ...prev, email: errs.email }));
    }
  }

  // ── Submit Handler ──────────────────────────────────────────────────────────
  // State transition flow:
  //   idle  ──[submit]──►  loading  ──[success]──►  success
  //                                ──[failure]──►  error (stays on form)
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setNetworkError(null);

    // 1. Client-side validation ─ bail early if any errors
    const errors = validate(name, email);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return; // Stay in idle, show inline errors
    }

    // 2. Transition → loading (disables button, shows spinner)
    setFormState("loading");

    try {
      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        // Google Apps Script requires "text/plain" to avoid CORS preflight
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action:       "register",
          name:         name.trim(),
          email:        email.trim(),
          // Forward the prefix so Apps Script generates the correct ticket ID
          // (e.g. "HCK-AB1234") regardless of what TICKET_PREFIX is set to in Code.gs.
          ticketPrefix: eventConfig.ticketPrefix,
        }),
      });

      if (!response.ok) {
        // HTTP-level failure (4xx / 5xx from Apps Script)
        throw new Error(`Server responded with status ${response.status}.`);
      }

      const data = await response.json();

      if (data?.result === "success") {
        // 3a. Transition → success  ✓
        setFormState("success");
      } else {
        // 3b. Apps Script returned a logical error payload
        throw new Error(data?.message ?? "Registration failed. Please try again.");
      }
    } catch (err: unknown) {
      // 3c. Transition → error  ✗  (network drop, CORS, bad JSON, etc.)
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please check your connection and try again.";
      setNetworkError(message);
      setFormState("error"); // Show error banner, re-enable button
    }
  }

  // ─── Success State ────────────────────────────────────────────────────────
  if (formState === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="glass-card success-card animate-glow-pulse animate-fade-slide-up w-full max-w-md mx-auto p-10 flex flex-col items-center text-center gap-6"
      >
        {/* Animated checkmark circle */}
        <div className="animate-pop-in flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400/60 shadow-[0_0_32px_rgba(16,185,129,0.35)]">
          <svg
            aria-hidden="true"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#34d399"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            You&apos;re Registered! 🎉
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Check your inbox — your <span className="text-violet-300 font-medium">access pass</span>{" "}
            &amp; <span className="text-violet-300 font-medium">QR code</span> are on their way to{" "}
            <span className="text-white font-medium">{email}</span>.
          </p>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Didn&apos;t receive it? Check your spam folder or contact{" "}
          <a
            href={`mailto:${eventConfig.supportEmail}`}
            className="text-violet-400 underline underline-offset-2 hover:text-violet-300 transition-colors"
          >
            {eventConfig.supportEmail}
          </a>
        </p>

        {/* Link back to official event website */}
        {eventConfig.officialWebsiteUrl && (
          <a
            href={eventConfig.officialWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary !w-auto !px-6 !py-2.5 !text-sm"
          >
            Visit Event Website ↗
          </a>
        )}
      </div>
    );
  }

  // ─── Idle / Loading / Error State (Form) ─────────────────────────────────
  return (
    <div className="glass-card animate-fade-slide-up w-full max-w-md mx-auto">
      {/* Card Header */}
      <div className="px-8 pt-8 pb-6">
        {/* Event badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase mb-5"
          style={{ background: "rgba(167,139,250,0.12)", border: "1px solid rgba(167,139,250,0.3)", color: "var(--accent)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" aria-hidden="true" />
          Live Event · {eventConfig.dateShort}
        </div>

        <h1 className="text-3xl font-bold text-white leading-tight tracking-tight">
          {eventConfig.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {eventConfig.registrationCardTagline}
        </p>
      </div>

      {/* Divider */}
      <div className="mx-8 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

      {/* Form */}
      <form
        id="registration-form"
        noValidate
        onSubmit={handleSubmit}
        className="px-8 pt-6 pb-8 flex flex-col gap-5"
        aria-label="Event registration form"
      >
        {/* Network / submission error banner */}
        {formState === "error" && networkError && (
          <ErrorBanner message={networkError} />
        )}

        {/* ── Full Name ── */}
        <div>
          <div className="field-wrapper">
            <input
              id={nameId}
              type="text"
              name="fullName"
              autoComplete="name"
              required
              aria-required="true"
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? `${nameId}-error` : undefined}
              disabled={isLoading}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className={`field-input${fieldErrors.name ? " is-error" : ""}`}
              // placeholder must be non-empty for :not(:placeholder-shown) trick
              placeholder=" "
            />
            <label htmlFor={nameId} className="field-label">
              Full Name
            </label>
          </div>
          {fieldErrors.name && (
            <FieldError message={fieldErrors.name} />
          )}
        </div>

        {/* ── Email Address ── */}
        <div>
          <div className="field-wrapper">
            <input
              id={emailId}
              type="email"
              name="email"
              autoComplete="email"
              required
              aria-required="true"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
              disabled={isLoading}
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              className={`field-input${fieldErrors.email ? " is-error" : ""}`}
              placeholder=" "
            />
            <label htmlFor={emailId} className="field-label">
              Email Address
            </label>
          </div>
          {fieldErrors.email && (
            <FieldError message={fieldErrors.email} />
          )}
        </div>

        {/* ── Submit Button ── */}
        <button
          type="submit"
          id="registration-submit-btn"
          aria-label={isLoading ? "Processing your registration…" : "Complete Registration"}
          disabled={isLoading}
          className="btn-primary mt-1"
        >
          {isLoading ? (
            <>
              <Spinner />
              <span>Processing…</span>
            </>
          ) : (
            <>
              {/* Arrow icon */}
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
              Complete Registration
            </>
          )}
        </button>

        {/* Legal micro-copy */}
        <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
          By registering you agree to our{" "}
          <a href="#" className="text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors">
            Terms
          </a>{" "}
          &amp;{" "}
          <a href="#" className="text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors">
            Privacy Policy
          </a>
          .
        </p>
      </form>
    </div>
  );
}
