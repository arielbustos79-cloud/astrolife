import type { BirthFormData } from "@/components/carta/BirthDataForm";
import { BIRTH_DATA_STORAGE_KEY } from "@/lib/astro/storage";
import { createClient } from "@/lib/supabase/client";

/** Datos de nacimiento guardados: primero localStorage, luego la carta de la cuenta. */
export async function cargarDatosNacimiento(): Promise<BirthFormData | null> {
  try {
    const guardado = window.localStorage.getItem(BIRTH_DATA_STORAGE_KEY);
    if (guardado) return JSON.parse(guardado) as BirthFormData;
  } catch {
    // dato corrupto o storage bloqueado: se intenta con la cuenta
  }

  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: carta } = await supabase
    .from("carta_natal")
    .select("nombre,fecha_nacimiento,hora_nacimiento,lugar_nacimiento,utc_offset")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (!carta) return null;

  const [latitude, longitude] = (carta.lugar_nacimiento as string).split(",").map(Number);
  return {
    name: (carta.nombre as string | null) ?? "",
    date: carta.fecha_nacimiento as string,
    time: carta.hora_nacimiento as string,
    utcOffsetHours: carta.utc_offset as number,
    latitude,
    longitude,
  };
}
