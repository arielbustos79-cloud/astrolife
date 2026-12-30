"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getNatalChart } from "@/lib/astro/actions";
import { cargarDatosNacimiento } from "@/lib/astro/cargar-datos-nacimiento";
import type { NatalChart } from "@/lib/astro/ephemeris";
import {
  CONTEXTO_MAX,
  SUENO_MAX,
  SUENO_MIN,
  TRASPASO_KEY,
  type TraspasoSueno,
} from "@/lib/suenos/constantes";

type Carta = { natalChart: NatalChart; name: string } | null;

async function cargarCarta(): Promise<Carta> {
  try {
    const datos = await cargarDatosNacimiento();
    if (!datos) return null;
    return { natalChart: await getNatalChart(datos), name: datos.name ?? "" };
  } catch {
    return null; // sin carta la lectura es solo simbólica
  }
}

const CAMPO =
  "w-full rounded-[14px] border border-line bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none";

export function SuenosClient() {
  const [sueno, setSueno] = useState("");
  const [contexto, setContexto] = useState("");
  const [lectura, setLectura] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; ofrecerLogin: boolean } | null>(null);
  const [tieneCarta, setTieneCarta] = useState<boolean | null>(null);
  const carta = useRef<Promise<Carta> | null>(null);

  useEffect(() => {
    carta.current = cargarCarta();
    void carta.current.then((c) => setTieneCarta(c !== null));
  }, []);

  const corto = sueno.trim().length < SUENO_MIN;

  async function interpretar(e: React.FormEvent) {
    e.preventDefault();
    if (corto || enviando) return;
    setEnviando(true);
    setTerminado(false);
    setAviso(null);
    setLectura("");

    try {
      const c = await carta.current;
      const res = await fetch("/api/suenos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sueno: sueno.trim(),
          contexto: contexto.trim() || undefined,
          natalChart: c?.natalChart,
          birthData: c ? { name: c.name } : undefined,
        }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        setAviso({
          texto: data?.error ?? "No se pudo interpretar tu sueño. Inténtalo de nuevo.",
          ofrecerLogin: data?.motivo === "limite" && data?.sinSesion === true,
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const trozo = decoder.decode(value, { stream: true });
        setLectura((previo) => previo + trozo);
      }
      setTerminado(true);
    } catch {
      setAviso({ texto: "Se cortó la conexión mientras Astrid respondía. Inténtalo de nuevo.", ofrecerLogin: false });
    } finally {
      setEnviando(false);
    }
  }

  function guardarTraspaso() {
    const relato = contexto.trim() ? `${sueno.trim()}\n\nAl despertar: ${contexto.trim()}` : sueno.trim();
    const traspaso: TraspasoSueno = { sueno: relato, lectura };
    try {
      window.sessionStorage.setItem(TRASPASO_KEY, JSON.stringify(traspaso));
    } catch {
      // sin storage el chat parte desde la bienvenida
    }
  }

  return (
    <>
      <form onSubmit={interpretar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink">Cuéntame tu sueño</span>
          <textarea
            value={sueno}
            onChange={(e) => setSueno(e.target.value)}
            maxLength={SUENO_MAX}
            rows={6}
            placeholder="Estaba en una casa que no conocía…"
            className={CAMPO}
          />
          <span className="text-right text-[11px] text-ink-muted">
            {corto ? `Mínimo ${SUENO_MIN} caracteres · ` : ""}
            {sueno.length}/{SUENO_MAX}
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink">
            ¿Cómo te sentiste al despertar? <span className="font-normal text-ink-muted">(opcional)</span>
          </span>
          <input
            type="text"
            value={contexto}
            onChange={(e) => setContexto(e.target.value)}
            maxLength={CONTEXTO_MAX}
            placeholder="Con calma, con miedo, con nostalgia…"
            className={CAMPO}
          />
        </label>

        <button
          type="submit"
          disabled={corto || enviando}
          className="rounded-full bg-violet px-6 py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {enviando ? "Astrid está leyendo tu sueño…" : "Interpretar mi sueño"}
        </button>
      </form>

      <p className="mt-3 text-center text-[12px] text-ink-muted">
        Interpretación simbólica, no es ciencia ni diagnóstico.
      </p>

      {aviso && (
        <div role="alert" className="mt-5 rounded-[14px] border border-gold/40 bg-surface p-4 text-[14px] leading-relaxed">
          <p>{aviso.texto}</p>
          {aviso.ofrecerLogin && (
            <Link href="/login" className="mt-2 inline-block font-semibold text-gold">
              Iniciar sesión →
            </Link>
          )}
        </div>
      )}

      {lectura && (
        <section
          aria-live="polite"
          aria-busy={enviando}
          className="voz-sueno mt-6 whitespace-pre-wrap rounded-[18px] border border-line bg-surface p-5 text-[15px] leading-relaxed text-ink"
        >
          {lectura}
        </section>
      )}

      {terminado && (
        <Link
          href="/astrid?modo=suenos"
          onClick={guardarTraspaso}
          className="mt-4 block rounded-full border border-gold px-6 py-3 text-center text-[14px] font-semibold text-gold hover:opacity-90"
        >
          Seguir hablando con Astrid →
        </Link>
      )}

      {tieneCarta === false && (
        <Link
          href="/carta-natal"
          className="mt-6 block rounded-[14px] border border-line bg-surface p-4 text-center text-[13px] text-ink-muted hover:border-gold"
        >
          Calcula tu carta natal para una lectura más personal →
        </Link>
      )}
    </>
  );
}
