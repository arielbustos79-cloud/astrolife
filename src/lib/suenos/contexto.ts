// Server-only: arma el contexto astrológico del modo sueños.
import { calcularCieloActual } from "@/lib/astro/ephemeris";
import { calcularFaseLunar } from "@/lib/luna";
import { ZODIAC_SIGNS } from "@/lib/zodiac";

const PUNTOS = [
  ["sun", "Sol"],
  ["moon", "Luna"],
  ["venus", "Venus"],
  ["mars", "Marte"],
  ["saturn", "Saturno"],
  ["ascendant", "Ascendente"],
  ["midheaven", "Medio Cielo"],
] as const;

const ASPECTOS = [
  ["conjunción", 0],
  ["sextil", 60],
  ["cuadratura", 90],
  ["trígono", 120],
  ["oposición", 180],
] as const;

const ORBE = 3;

type Punto = { nombre: string; lon: number; casa: number | null };

/** La carta llega del navegador: solo se toman números válidos, nunca texto libre. */
function leerCarta(carta: unknown): Punto[] {
  if (!carta || typeof carta !== "object") return [];
  const origen = carta as Record<string, { longitude?: unknown; house?: unknown } | undefined>;
  return PUNTOS.flatMap(([clave, nombre]) => {
    const lon = origen[clave]?.longitude;
    if (typeof lon !== "number" || !Number.isFinite(lon) || lon < 0 || lon >= 360) return [];
    const house = origen[clave]?.house;
    const casa = typeof house === "number" && Number.isInteger(house) && house >= 1 && house <= 12 ? house : null;
    return [{ nombre, lon, casa }];
  });
}

function posicion(lon: number): string {
  return `${ZODIAC_SIGNS[Math.floor(lon / 30)].name} ${Math.floor(lon % 30)}°`;
}

function limpiarNombre(nombre: unknown): string {
  if (typeof nombre !== "string") return "";
  return nombre.replace(/[^\p{L}\p{M} '-]/gu, "").trim().slice(0, 40);
}

export function contextoSuenos(natalChart: unknown, nombre: unknown, ahora = new Date()): string {
  const carta = leerCarta(natalChart);
  const quien = limpiarNombre(nombre);
  const saludo = quien ? `Me llamo ${quien}. ` : "";

  if (carta.length === 0) {
    return `${saludo}No tienes mi carta natal. No menciones posiciones, casas, aspectos ni tránsitos: haz una lectura solo simbólica y dilo con naturalidad.`;
  }

  const cielo = calcularCieloActual(ahora);
  const aspectos: string[] = [];
  for (const { nombre: transitante, punto } of cielo) {
    for (const natal of carta) {
      const separacion = Math.abs(((punto.longitude - natal.lon + 540) % 360) - 180);
      const aspecto = ASPECTOS.find(([, angulo]) => Math.abs(separacion - angulo) <= ORBE);
      if (aspecto) aspectos.push(`${transitante} en tránsito en ${aspecto[0]} con mi ${natal.nombre} natal`);
    }
  }

  return [
    `${saludo}Esta es mi carta natal (casas por signo entero). Es lo único que sabes de ella: no inventes otras posiciones.`,
    ...carta.map((p) => `- ${p.nombre}: ${posicion(p.lon)}${p.casa ? `, casa ${p.casa}` : ""}`),
    `Cielo de hoy (no sabes de qué día es el sueño):`,
    ...cielo.map((c) => `- ${c.nombre}: ${posicion(c.punto.longitude)}`),
    `- Fase lunar: ${calcularFaseLunar(ahora).fase}`,
    aspectos.length ? `Aspectos de hoy con mi carta: ${aspectos.slice(0, 8).join("; ")}.` : "Hoy no hay aspectos estrechos con mi carta.",
  ].join("\n");
}
