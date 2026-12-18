"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { suggestEmail } from "@/lib/email-typo";

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [optin, setOptin]       = useState(false);
  const [sending, setSending]   = useState(false);
  const [sent, setSent]         = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [typoSuggestion, setTypoSuggestion] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);

  // Countdown tick — each change triggers a fresh 1-second timeout
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setTimeout(() => setCooldownSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldownSec]);

  function startCooldown() {
    setCooldownSec(60);
  }

  async function sendOtp(to: string) {
    const supabase = createClient();
    const { error: sbError } = await supabase.auth.signInWithOtp({
      email: to,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (sbError) throw new Error(sbError.message);
    try { localStorage.setItem("astrolife:pending-optin", String(optin)); } catch { /* noop */ }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    setError(null);
    try {
      await sendOtp(email.trim());
      setSent(true);
      startCooldown();
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : "desconocido"}`);
    } finally {
      setSending(false);
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      await sendOtp(email.trim());
      startCooldown();
    } catch { /* silent — user can try again */ }
    finally { setResending(false); }
  }

  function handleEmailBlur() {
    setTypoSuggestion(email.trim() ? suggestEmail(email.trim()) : null);
  }

  function applyTypoSuggestion() {
    if (!typoSuggestion) return;
    setEmail(typoSuggestion);
    setTypoSuggestion(null);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-5 py-10">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="13" stroke="#9C7F4F" strokeWidth="1.5" />
          <path
            d="M14 4 L15.4 12.6 L24 14 L15.4 15.4 L14 24 L12.6 15.4 L4 14 L12.6 12.6 Z"
            fill="#8B6A3A"
          />
          <circle cx="14" cy="14" r="1.5" fill="#5A5078" />
        </svg>
        <span className="font-display text-xl font-bold text-ink">AstroLife</span>
      </div>

      {/* Card */}
      <div className="w-full max-w-[400px] rounded-[18px] border border-line bg-surface p-8">
        {sent ? (
          <div className="text-center">
            <p className="mb-2 text-3xl">📬</p>
            <h2 className="font-display mb-3 text-xl font-bold text-ink">
              Revisa tu email
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-ink-muted">
              Te enviamos un enlace a{" "}
              <span className="text-ink">{email}</span>. Revisa tu bandeja de
              entrada y también spam o promociones. Puede tardar un minuto.
            </p>

            <button
              onClick={handleResend}
              disabled={resending || cooldownSec > 0}
              className="mb-3 w-full rounded-full border border-line py-3 text-[14px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:opacity-40"
            >
              {resending
                ? "Enviando…"
                : cooldownSec > 0
                ? `Reenviar enlace (${cooldownSec}s)`
                : "Reenviar enlace"}
            </button>

            <button
              onClick={() => { setSent(false); setEmail(""); setCooldownSec(0); }}
              className="text-[13px] text-ink-muted hover:text-ink"
            >
              Cambiar correo
            </button>
          </div>
        ) : (
          <>
            <h2 className="font-display mb-1 text-2xl font-bold text-ink">
              Acceder
            </h2>
            <p className="mb-6 text-sm text-ink-muted">
              Ingresa tu email y te enviamos un enlace de acceso.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setTypoSuggestion(null); }}
                  onBlur={handleEmailBlur}
                  placeholder="tu@email.com"
                  className="w-full rounded-[10px] border border-line bg-bg px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-gold"
                />
                {typoSuggestion && (
                  <div className="flex items-center gap-2 text-[12px] text-ink-muted">
                    <span>¿Quisiste decir <span className="text-ink">{typoSuggestion}</span>?</span>
                    <button
                      type="button"
                      onClick={applyTypoSuggestion}
                      className="rounded-full border border-gold px-2 py-0.5 text-[11px] font-semibold text-gold hover:bg-gold/10"
                    >
                      Sí, corregir
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <p className="text-[12px] text-red-400">{error}</p>
              )}

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={optin}
                  onChange={(e) => setOptin(e.target.checked)}
                  className="mt-0.5 h-4 w-4 flex-shrink-0 accent-gold"
                />
                <span className="text-[12px] leading-relaxed text-ink-muted">
                  Quiero recibir el horóscopo semanal y novedades de AstroLife
                </span>
              </label>

              <button
                type="submit"
                disabled={sending}
                className="w-full rounded-full bg-gold py-3.5 text-[15px] font-semibold text-bg transition-opacity hover:opacity-[.88] disabled:opacity-50"
              >
                {sending ? "Enviando…" : "Recibir enlace de acceso →"}
              </button>
            </form>

            <p className="mt-4 text-center text-[12px] text-ink-muted">
              Sin contraseña. Solo tu email.
            </p>
          </>
        )}
      </div>

      <p className="mt-6 text-[13px] text-ink-muted">
        <Link href="/" className="text-ink-muted hover:text-ink">
          ← Volver al inicio
        </Link>
      </p>
    </div>
  );
}
