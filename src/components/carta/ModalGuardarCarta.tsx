"use client";

import { useState } from "react";
import { suggestEmail } from "@/lib/email-typo";

type ModalGuardarCartaProps = {
  onGuardar: (email: string) => Promise<void>;
};

export function ModalGuardarCarta({ onGuardar }: ModalGuardarCartaProps) {
  const [email, setEmail]       = useState("");
  const [sending, setSending]   = useState(false);
  const [sent, setSent]         = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [typoSuggestion, setTypoSuggestion] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    setError(null);
    try {
      await onGuardar(email.trim());
      setSent(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      if (msg.toLowerCase().includes("rate limit") || msg.includes("429")) {
        setError("Demasiados intentos. Espera unos minutos e intenta de nuevo.");
      } else {
        setError(`No se pudo enviar el enlace: ${msg}`);
      }
    } finally {
      setSending(false);
    }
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      style={{ background: "rgba(16, 10, 26, 0.85)", backdropFilter: "blur(4px)" }}
    >
      <div className="w-full max-w-[360px] rounded-[18px] border border-line bg-surface p-7">
        {sent ? (
          <div className="text-center">
            <p className="mb-3 text-3xl">📬</p>
            <p className="font-display mb-2 text-xl font-bold text-ink">
              Revisa tu email
            </p>
            <p className="text-sm leading-relaxed text-ink-muted">
              Te enviamos un enlace a{" "}
              <span className="text-ink">{email}</span>. Revisa tu bandeja de
              entrada y también spam o promociones. Puede tardar un minuto.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-1 text-2xl">✨</p>
            <p className="font-display mb-2 text-[1.3rem] font-bold leading-tight text-ink">
              Tu carta natal está lista
            </p>
            <p className="mb-5 text-[14px] leading-relaxed text-ink-muted">
              Guarda tu carta para acceder a Astrid y tu horóscopo personalizado.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setTypoSuggestion(null); }}
                  onBlur={handleEmailBlur}
                  placeholder="tu@email.com"
                  className="w-full rounded-[10px] border-[1.5px] border-line bg-bg px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-gold"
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
              {error && <p className="text-[12px] text-[#E8785A]">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="w-full rounded-full bg-gold py-3.5 text-[15px] font-semibold text-bg transition-opacity hover:opacity-[.88] disabled:opacity-50"
              >
                {sending ? "Enviando…" : "Guardar gratis →"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
