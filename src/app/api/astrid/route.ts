import Anthropic from "@anthropic-ai/sdk";
import {
  ASTRID_MODEL,
  buildSystemPrompt,
  type AstridChatMessage,
} from "@/lib/anthropic/astrid";
import { SUENO_MAX, SUENOS_MAX_TOKENS } from "@/lib/suenos/constantes";
import { contextoSuenos } from "@/lib/suenos/contexto";
import { consumirCupo } from "@/lib/suenos/limite";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    messages?: AstridChatMessage[];
    modo?: string;
    natalChart?: unknown;
    birthData?: { name?: string; date?: string; time?: string; utcOffsetHours?: number; latitude?: number; longitude?: number };
  };
  const messages = body.messages ?? [];
  const modoSuenos = body.modo === "suenos";

  if (messages.length === 0) {
    return Response.json({ error: "Falta el mensaje." }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Falta configurar ANTHROPIC_API_KEY en .env.local." },
      { status: 500 },
    );
  }

  // Modo sueños: mismo límite diario que /suenos, e historial acotado para controlar el costo.
  let conversacion = messages;
  if (modoSuenos) {
    const ultimo = messages[messages.length - 1];
    if (ultimo.role !== "user" || typeof ultimo.content !== "string" || ultimo.content.length > SUENO_MAX + 600) {
      return Response.json({ error: `El mensaje es muy largo (máximo ${SUENO_MAX} caracteres).` }, { status: 400 });
    }
    const rechazo = await consumirCupo(request);
    if (rechazo) return Response.json(rechazo.body, { status: rechazo.status });
    conversacion = messages.slice(-10).map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));
  }

  const systemPrompt = buildSystemPrompt(modoSuenos ? "suenos" : undefined);

  // Build context message with name + birth details + planetary positions.
  // Injected as a user/assistant exchange so Astrid has structured data
  // (exact degrees, houses, user's name) to reason about specific aspects.
  let contextMessage: string | null = null;
  if (modoSuenos) {
    contextMessage = contextoSuenos(body.natalChart, body.birthData?.name);
  } else if (body.natalChart || body.birthData) {
    const bd = body.birthData ?? {};
    const nombre = bd.name?.trim() || "no proporcionado";
    const lines = [
      `- Nombre: ${nombre}`,
      bd.date ? `- Fecha de nacimiento: ${bd.date}` : null,
      bd.time ? `- Hora: ${bd.time}` : null,
      bd.utcOffsetHours != null ? `- Offset UTC: ${bd.utcOffsetHours}` : null,
      body.natalChart ? `- Posiciones planetarias: ${JSON.stringify(body.natalChart)}` : null,
    ].filter(Boolean);
    contextMessage = `Mis datos:\n${lines.join("\n")}`;
  }

  const messagesWithContext: AstridChatMessage[] = contextMessage
    ? [
        { role: "user", content: contextMessage },
        { role: "assistant", content: "Entendido, tengo tus datos. ¿En qué te puedo ayudar hoy? ✨" },
        ...conversacion,
      ]
    : conversacion;

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const claudeStream = client.messages.stream({
          model: ASTRID_MODEL,
          max_tokens: modoSuenos ? SUENOS_MAX_TOKENS : 1024,
          system: systemPrompt,
          messages: messagesWithContext,
        });

        claudeStream.on("text", (chunk) => {
          controller.enqueue(encoder.encode(chunk));
        });

        await claudeStream.finalMessage();
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
