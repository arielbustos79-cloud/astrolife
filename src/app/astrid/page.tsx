"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CieloNocturno } from "@/components/suenos/CieloNocturno";
import { TRASPASO_KEY, type TraspasoSueno } from "@/lib/suenos/constantes";
import { ChatBubble, TypingBubble, type ChatBubbleMessage } from "@/components/astrid/ChatBubble";
import { NavHeader } from "@/components/ui/NavHeader";
import { ChatInput } from "@/components/astrid/ChatInput";
import {
  welcomeFirstTime,
  welcomeReturning,
  ASTRID_WELCOME_MESSAGE_NO_CHART,
  ASTRID_WELCOME_MESSAGE_SUENOS,
  type AstridChatMessage,
} from "@/lib/anthropic/astrid";
import { getNatalChart } from "@/lib/astro/actions";
import type { NatalChart } from "@/lib/astro/ephemeris";
import { BIRTH_DATA_STORAGE_KEY } from "@/lib/astro/storage";
import type { BirthFormData } from "@/components/carta/BirthDataForm";
import { createClient } from "@/lib/supabase/client";

function leerTraspaso(): TraspasoSueno | null {
  try {
    const crudo = window.sessionStorage.getItem(TRASPASO_KEY);
    if (!crudo) return null;
    window.sessionStorage.removeItem(TRASPASO_KEY);
    const dato = JSON.parse(crudo) as Partial<TraspasoSueno>;
    return dato.sueno && dato.lectura ? { sueno: dato.sueno, lectura: dato.lectura } : null;
  } catch {
    return null;
  }
}

// La conversación del sueño se conserva mientras la pestaña siga abierta.
const CHAT_SUENOS_KEY = "astrolife:sueno-chat";

function leerConversacionSuenos(userId: string | null): ChatBubbleMessage[] {
  try {
    const crudo = window.sessionStorage.getItem(CHAT_SUENOS_KEY);
    if (!crudo) return [];
    const dato = JSON.parse(crudo) as { userId: string | null; messages: ChatBubbleMessage[] };
    // La de otra cuenta no se muestra (por ejemplo, tras cerrar sesión).
    if (dato.userId && dato.userId !== userId) {
      window.sessionStorage.removeItem(CHAT_SUENOS_KEY);
      return [];
    }
    return dato.messages;
  } catch {
    return [];
  }
}

function guardarConversacionSuenos(userId: string | null, messages: ChatBubbleMessage[]) {
  try {
    const completos = messages.filter((m) => m.text !== "").slice(-30);
    window.sessionStorage.setItem(CHAT_SUENOS_KEY, JSON.stringify({ userId, messages: completos }));
  } catch {
    // sin storage la conversación no se conserva
  }
}

function nowLabel() {
  return new Date().toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function tsLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

let nextId = 1;
function newId() {
  return `msg-${nextId++}`;
}

export default function AstridPage() {
  return (
    <Suspense fallback={<div className="h-svh bg-chat-bg" />}>
      <AstridSegunModo />
    </Suspense>
  );
}

function AstridSegunModo() {
  const modoSuenos = useSearchParams().get("modo") === "suenos";
  // key: al cambiar de modo el chat parte de cero
  return <AstridChat key={modoSuenos ? "suenos" : "normal"} modoSuenos={modoSuenos} />;
}

function AstridChat({ modoSuenos }: { modoSuenos: boolean }) {
  const router = useRouter();
  const iniciado = useRef(false);
  const cartaPendiente = useRef<Promise<NatalChart | null> | null>(null);
  const [messages, setMessages] = useState<ChatBubbleMessage[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [sending, setSending] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [chatStartedAt, setChatStartedAt] = useState("");
  const [natalChart, setNatalChart] = useState<NatalChart | null>(null);
  const [birthData, setBirthData] = useState<BirthFormData | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // En desarrollo React ejecuta el efecto dos veces; el traspaso del sueño se lee una sola.
    if (iniciado.current) return;
    iniciado.current = true;
    const t = nowLabel();
    setChatStartedAt(t);

    const init = async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      setUserId(session?.user.id ?? null);

      // 1. Load birth data: localStorage → Supabase fallback
      let parsedData: BirthFormData | null = null;
      const stored = window.localStorage.getItem(BIRTH_DATA_STORAGE_KEY);
      if (stored) {
        try {
          parsedData = JSON.parse(stored) as BirthFormData;
        } catch {
          window.localStorage.removeItem(BIRTH_DATA_STORAGE_KEY);
        }
      }

      if (!parsedData && session) {
        const { data: carta } = await supabase
          .from("carta_natal")
          .select("nombre,fecha_nacimiento,hora_nacimiento,lugar_nacimiento,utc_offset")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (carta) {
          const [lat, lon] = (carta.lugar_nacimiento as string).split(",").map(Number);
          parsedData = {
            name: (carta.nombre as string | null) ?? "",
            date: carta.fecha_nacimiento as string,
            time: carta.hora_nacimiento as string,
            utcOffsetHours: carta.utc_offset as number,
            latitude: lat,
            longitude: lon,
          };
          window.localStorage.setItem(BIRTH_DATA_STORAGE_KEY, JSON.stringify(parsedData));
        }
      }

      // Modo sueños: conversación propia, con el sueño traído desde /suenos si lo hay.
      if (modoSuenos) {
        if (parsedData) {
          setBirthData(parsedData);
          cartaPendiente.current = getNatalChart(parsedData).catch(() => null);
          void cartaPendiente.current.then(setNatalChart);
        }

        // Un sueño recién traído desde /suenos abre conversación nueva.
        const traspaso = leerTraspaso();
        const anterior = traspaso ? [] : leerConversacionSuenos(session?.user.id ?? null);
        if (anterior.length > 0) {
          // ids nuevos para que no choquen con los que se creen ahora
          setMessages(anterior.map((m) => ({ ...m, id: newId() })));
        } else if (traspaso) {
          setMessages([
            { id: newId(), role: "user", text: traspaso.sueno, time: t },
            { id: newId(), role: "astrid", text: traspaso.lectura, time: t },
          ]);
          if (session) {
            const base = { user_id: session.user.id };
            void supabase.from("chat_astrid").insert([
              { ...base, role: "user", content: traspaso.sueno },
              { ...base, role: "assistant", content: traspaso.lectura },
            ]).then(() => {});
          }
        } else {
          setMessages([{
            id: newId(),
            role: "astrid",
            text: ASTRID_WELCOME_MESSAGE_SUENOS,
            time: t,
            cta: parsedData ? undefined : { label: "Calcular mi carta natal", href: "/carta-natal" },
          }]);
        }
        setInitialized(true);
        return;
      }

      // 2. No birth data → no-chart welcome
      if (!parsedData) {
        setMessages([{
          id: newId(),
          role: "astrid",
          text: ASTRID_WELCOME_MESSAGE_NO_CHART,
          time: t,
          cta: { label: "Ir a Carta Natal", href: "/carta-natal" },
        }]);
        setInitialized(true);
        return;
      }

      // 3. Start chart calculation in background
      setBirthData(parsedData);
      getNatalChart(parsedData)
        .then((chart) => setNatalChart(chart))
        .catch(() => { /* Astrid works without chart */ });

      // 4. Load chat history if session exists
      if (session) {
        const { data: historial } = await supabase
          .from("chat_astrid")
          .select("id,role,content,created_at")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false })
          .limit(10);

        const ordered = (historial ?? []).reverse();

        if (ordered.length > 0) {
          // Has history → show history directly
          const mapped: ChatBubbleMessage[] = ordered.map((h) => ({
            id: `hist-${h.id as string}`,
            role: (h.role as string) === "user" ? "user" : "astrid",
            text: h.content as string,
            time: tsLabel(h.created_at as string),
          }));
          setMessages(mapped);
          setInitialized(true);
          return;
        }
      }

      // 5. No history → personalized first-time welcome
      const name = parsedData.name?.trim() || null;
      const welcomeText = welcomeFirstTime(name);
      setMessages([{ id: newId(), role: "astrid", text: welcomeText, time: t }]);
      setInitialized(true);
    };

    void init().then(() => {
      if (modoSuenos) return;
      try {
        const pending = localStorage.getItem("astrolife:mensaje-pendiente");
        if (pending) {
          localStorage.removeItem("astrolife:mensaje-pendiente");
          setPendingMessage(pending);
        }
      } catch { /* ignorar si localStorage no está disponible */ }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!initialized || !pendingMessage || sending) return;
    const msg = pendingMessage;
    setPendingMessage(null);
    void sendMessage(msg);
  }, [initialized, pendingMessage]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (modoSuenos && initialized) guardarConversacionSuenos(userId, messages);
  }, [modoSuenos, initialized, messages, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function saveMessage(role: "user" | "assistant", content: string) {
    if (!userId) return;
    try {
      await createClient()
        .from("chat_astrid")
        .insert({ user_id: userId, role, content });
    } catch { /* non-critical, ignore */ }
  }

  async function sendMessage(text: string) {
    const history: AstridChatMessage[] = [
      ...messages.map((m) => ({
        role: (m.role === "astrid" ? "assistant" : "user") as "assistant" | "user",
        content: m.text,
      })),
      { role: "user", content: text },
    ];

    const userMsgId = newId();
    setMessages((prev) => [...prev, { id: userMsgId, role: "user", text, time: nowLabel() }]);
    setSending(true);
    void saveMessage("user", text);

    const astridMessageId = newId();

    try {
      // En modo sueños se espera la carta para no interpretar sin ella.
      const carta = modoSuenos ? await cartaPendiente.current : natalChart;
      const res = await fetch("/api/astrid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          modo: modoSuenos ? "suenos" : undefined,
          natalChart: carta ?? undefined,
          birthData: birthData ?? undefined,
        }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        if (res.status === 429 && data?.error) {
          setMessages((prev) => [...prev, {
            id: astridMessageId,
            role: "astrid",
            text: data.error as string,
            time: nowLabel(),
            cta: data.motivo === "limite" && data.sinSesion ? { label: "Iniciar sesión", href: "/login" } : undefined,
          }]);
          return;
        }
        throw new Error(data?.error ?? "No se pudo conectar con Astrid.");
      }

      setMessages((prev) => [
        ...prev,
        { id: astridMessageId, role: "astrid", text: "", time: nowLabel() },
      ]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === astridMessageId ? { ...m, text: m.text + chunk } : m,
          ),
        );
      }

      void saveMessage("assistant", fullText);
    } catch (error) {
      const errText =
        error instanceof Error
          ? `Astrid no pudo responder ahora mismo. (${error.message})`
          : "Astrid no pudo responder ahora mismo.";
      setMessages((prev) => {
        const exists = prev.some((m) => m.id === astridMessageId);
        if (exists) {
          return prev.map((m) => (m.id === astridMessageId ? { ...m, text: errText } : m));
        }
        return [...prev, { id: astridMessageId, role: "astrid", text: errText, time: nowLabel() }];
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={`flex h-svh flex-col bg-chat-bg text-chat-ink ${modoSuenos ? "modo-suenos" : ""}`}>
      {modoSuenos && <CieloNocturno />}
      <NavHeader
        variant="dark"
        centerContent={
          <>
            <p className="font-display text-lg font-bold text-ink">Astrid</p>
            <p className="flex items-center gap-1 text-[12px]" style={{ color: "#7BC47B" }}>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#7BC47B]" />
              En línea
            </p>
          </>
        }
      />

      {modoSuenos && (
        <div className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-line bg-bg px-4 py-2">
          <p className="text-[12px] font-semibold text-gold">🌙 Modo sueños</p>
          <button
            type="button"
            onClick={() => router.replace("/astrid")}
            disabled={sending}
            className="rounded-full border border-line px-3 py-1 text-[11px] text-ink-muted hover:text-ink disabled:opacity-40"
          >
            Volver al chat normal
          </button>
        </div>
      )}

      {!modoSuenos && (
        <div className="flex flex-shrink-0 justify-end bg-bg px-4 pb-2">
          <button
            type="button"
            onClick={() => router.replace("/astrid?modo=suenos")}
            disabled={sending}
            className="rounded-full border border-[var(--suenos)] px-3 py-1 text-[11px] text-[var(--suenos)] hover:opacity-80 disabled:opacity-40"
          >
            🌙 Modo sueños
          </button>
        </div>
      )}

      {natalChart && (
        <p className="flex-shrink-0 bg-bg pb-2.5 text-center text-[11px] text-gold">
          ✨ Astrid conoce tu carta natal
        </p>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="mb-3 text-center text-[11px] text-[#999]">Hoy · {chatStartedAt}</p>
        <div className="flex flex-col gap-3">
          {!initialized ? (
            <TypingBubble />
          ) : (
            messages.map((m) =>
              m.role === "astrid" && m.text === "" && sending ? (
                <TypingBubble key={m.id} />
              ) : (
                <ChatBubble key={m.id} message={m} />
              ),
            )
          )}
        </div>
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={sendMessage} disabled={sending || !initialized} />
    </div>
  );
}
