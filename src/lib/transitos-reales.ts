// Server-only — importar solo desde Server Components o Route Handlers

import { calcularCieloActual } from "@/lib/astro/ephemeris";

const SIGNOS = [
  "Aries", "Tauro", "Géminis", "Cáncer", "Leo", "Virgo",
  "Libra", "Escorpio", "Sagitario", "Capricornio", "Acuario", "Piscis",
];

export const COLORES_PLANETA: Record<string, string> = {
  Sol:      "#FFD080",
  Luna:     "#C4B8E8",
  Mercurio: "#A8D8A8",
  Venus:    "#F0D0E8",
  Marte:    "#E8785A",
  Júpiter:  "#F0C080",
  Saturno:  "#C8A96E",
  Urano:    "#80D8F0",
  Neptuno:  "#80C8F0",
};

export const SIMBOLOS_PLANETA: Record<string, string> = {
  Sol:      "☉",
  Luna:     "☽",
  Mercurio: "☿",
  Venus:    "♀",
  Marte:    "♂",
  Júpiter:  "♃",
  Saturno:  "♄",
  Urano:    "⛢",
  Neptuno:  "♆",
};

export type TransitoReal = {
  planeta: string;
  simbolo: string;
  color: string;
  signo: string;
  transito: string;
  grado: number;
  descripcion: string;
  estado: "Activo";
};

function longitudASigno(lonDeg: number): string {
  const n = ((lonDeg % 360) + 360) % 360;
  return SIGNOS[Math.floor(n / 30)];
}

function gradoEnSigno(lonDeg: number): number {
  const n = ((lonDeg % 360) + 360) % 360;
  return Math.floor(n % 30);
}

function makeTransito(nombre: string, lonDeg: number): TransitoReal {
  const signo = longitudASigno(lonDeg);
  return {
    planeta: nombre,
    simbolo: SIMBOLOS_PLANETA[nombre] ?? "★",
    color: COLORES_PLANETA[nombre] ?? "#C8A96E",
    signo,
    transito: `${nombre} en ${signo}`,
    grado: gradoEnSigno(lonDeg),
    descripcion: "",
    estado: "Activo",
  };
}

const SIGNOS_ORDEN = [
  "Aries", "Tauro", "Géminis", "Cáncer", "Leo", "Virgo",
  "Libra", "Escorpio", "Sagitario", "Capricornio", "Acuario", "Piscis",
];

const ASPECTOS = [
  { nombre: "Conjunción", angulo: 0,   simbolo: "☌", orbe: 3 },
  { nombre: "Sextil",     angulo: 60,  simbolo: "⚹", orbe: 3 },
  { nombre: "Cuadratura", angulo: 90,  simbolo: "□", orbe: 3 },
  { nombre: "Trígono",    angulo: 120, simbolo: "△", orbe: 3 },
  { nombre: "Oposición",  angulo: 180, simbolo: "☍", orbe: 3 },
];

export type TransitoPersonal = {
  transito: TransitoReal;
  planetaNatal: string;
  aspecto: string;
  simboloAspecto: string;
  diferencia: number;
  intensidad: "alta" | "media";
  descripcion: string;
};

function transitoALongitud(transito: TransitoReal): number {
  const idx = SIGNOS_ORDEN.findIndex(
    (s) => s.toLowerCase() === transito.signo.toLowerCase()
  );
  return (idx >= 0 ? idx * 30 : 0) + transito.grado;
}

function diferenciaAngular(lon1: number, lon2: number): number {
  return Math.abs(((lon1 - lon2 + 540) % 360) - 180);
}

function detectarAspecto(diff: number) {
  for (const asp of ASPECTOS) {
    if (Math.abs(diff - asp.angulo) <= asp.orbe) return asp;
  }
  return null;
}

export function calcularTransitosPersonales(
  transitosActuales: TransitoReal[],
  planetasNatales: Record<string, { longitude: number }>
): Omit<TransitoPersonal, "descripcion">[] {
  const resultado: Omit<TransitoPersonal, "descripcion">[] = [];

  for (const transito of transitosActuales) {
    const transitoLon = transitoALongitud(transito);
    for (const [clave, datos] of Object.entries(planetasNatales)) {
      const diff = diferenciaAngular(transitoLon, datos.longitude);
      const asp = detectarAspecto(diff);
      if (asp) {
        resultado.push({
          transito,
          planetaNatal: clave.charAt(0).toUpperCase() + clave.slice(1),
          aspecto: asp.nombre,
          simboloAspecto: asp.simbolo,
          diferencia: Math.round(diff * 10) / 10,
          intensidad: asp.angulo === 0 || asp.angulo === 180 ? "alta" : "media",
        });
      }
    }
  }

  return resultado.sort((a, b) => (a.intensidad === "alta" ? -1 : 1));
}

/** Posiciones geocéntricas (vistas desde la Tierra), sin la Luna. */
export function calcularTransitos(fecha: Date = new Date()): TransitoReal[] {
  return calcularCieloActual(fecha)
    .filter(({ nombre }) => nombre !== "Luna")
    .map(({ nombre, punto }) => makeTransito(nombre, punto.longitude));
}
