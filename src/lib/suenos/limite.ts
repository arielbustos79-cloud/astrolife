// Server-only: límite diario de interpretaciones (tabla suenos_uso).
import { createHmac } from "node:crypto";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const LIMITE_SIN_SESION = 2;
export const LIMITE_CON_SESION = 5;
const TOPE_DIARIO_INICIAL = 100;

export type Rechazo = {
  status: 429 | 503;
  body: { error: string; motivo: "limite" | "tope" | "no-disponible"; sinSesion: boolean };
};

const AYUDA = "Si estás pasando un momento difícil, en Chile puedes llamar al *4141.";

function topeDiario(): number {
  const valor = Number.parseInt(process.env.SUENOS_TOPE_DIARIO ?? "", 10);
  return Number.isFinite(valor) && valor >= 0 ? valor : TOPE_DIARIO_INICIAL;
}

/** Descuenta una interpretación. Devuelve null si hay cupo, o el rechazo a responder. */
export async function consumirCupo(request: Request): Promise<Rechazo | null> {
  let sinSesion = true;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    sinSesion = !user;

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) throw new Error("Falta la configuración de Supabase en el servidor.");

    let clave: string;
    if (user) {
      clave = user.id;
    } else {
      // En Vercel estas cabeceras las fija la plataforma. La IP nunca se guarda: solo su HMAC.
      const ip =
        request.headers.get("x-real-ip") ??
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        "desconocida";
      clave = createHmac("sha256", process.env.SUENOS_SAL || serviceKey).update(ip).digest("hex");
    }

    const dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(new Date());
    const admin = createAdminClient(url, serviceKey, { auth: { persistSession: false } });
    const { data, error } = await admin.rpc("suenos_consumir", {
      p_clave: clave,
      p_dia: dia,
      p_limite: sinSesion ? LIMITE_SIN_SESION : LIMITE_CON_SESION,
      p_tope: topeDiario(),
    });
    if (error) throw new Error(error.message);

    if (data === "ok") return null;
    if (data === "tope") {
      return {
        status: 429,
        body: { error: `Hoy Astrid ya atendió muchos sueños, vuelve mañana 🌙 ${AYUDA}`, motivo: "tope", sinSesion },
      };
    }
    const invitacion = sinSesion ? " Si inicias sesión tienes más interpretaciones al día." : "";
    return {
      status: 429,
      body: { error: `Ya interpretamos tus sueños de hoy, mañana seguimos 🌙${invitacion} ${AYUDA}`, motivo: "limite", sinSesion },
    };
  } catch (error) {
    // Sin contador no se interpreta: protege el gasto.
    console.error("[suenos/limite]", error instanceof Error ? error.message : "error desconocido");
    return {
      status: 503,
      body: { error: "La interpretación de sueños no está disponible en este momento.", motivo: "no-disponible", sinSesion },
    };
  }
}
