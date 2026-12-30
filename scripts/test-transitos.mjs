// Uso: node scripts/test-transitos.mjs  (Node 24 o superior)
//
// Compara calcularTransitos() con JPL Horizons: longitud eclíptica geocéntrica
// aparente, equinoccio de la fecha (quantity 31, center 500@399, tiempo UT).

import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resuelve el alias "@/..." de tsconfig para importar el código de src/.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const url = new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href;
      return { url, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

const { calcularTransitos, calcularTransitosPersonales } = await import("@/lib/transitos-reales");

const SIGNOS = [
  "Aries", "Tauro", "Géminis", "Cáncer", "Leo", "Virgo",
  "Libra", "Escorpio", "Sagitario", "Capricornio", "Acuario", "Piscis",
];

const PLANETAS = ["Sol", "Mercurio", "Venus", "Marte", "Júpiter", "Saturno", "Urano", "Neptuno"];

const HORIZONS = {
  "2025-03-20T18:00:00Z": [0.3715, 7.6499, 4.0927, 110.3423, 74.3672, 353.121, 54.2769, 359.6316],
  "2026-12-29T00:00:00Z": [277.2631, 275.1144, 230.5254, 159.4788, 146.6106, 8.2266, 62.3963, 1.6878],
  "2027-07-15T12:00:00Z": [112.8026, 92.2791, 105.2217, 180.1505, 147.857, 27.3326, 68.4318, 6.6514],
};

for (const [instante, longitudes] of Object.entries(HORIZONS)) {
  test(`tránsitos geocéntricos en ${instante}`, () => {
    const obtenido = calcularTransitos(new Date(instante)).map(
      (t) => `${t.planeta} en ${t.signo} ${t.grado}°`,
    );
    const esperado = PLANETAS.map(
      (p, i) => `${p} en ${SIGNOS[Math.floor(longitudes[i] / 30)]} ${Math.floor(longitudes[i] % 30)}°`,
    );
    assert.deepEqual(obtenido, esperado);
  });
}

test("los aspectos se detectan al cruzar 0° Aries, en ambos sentidos", () => {
  // Tránsito en `signo grado`, punto natal en `natal`; separación esperada.
  const casos = [
    { signo: "Aries", grado: 1, natal: 359, aspecto: "Conjunción" }, // 2°
    { signo: "Piscis", grado: 29, natal: 1, aspecto: "Conjunción" }, // 2°
    { signo: "Aries", grado: 10, natal: 310, aspecto: "Sextil" }, // 60°
    { signo: "Aries", grado: 10, natal: 280, aspecto: "Cuadratura" }, // 90°
    { signo: "Aries", grado: 10, natal: 250, aspecto: "Trígono" }, // 120°
  ];
  for (const { signo, grado, natal, aspecto } of casos) {
    const resultado = calcularTransitosPersonales(
      [{ planeta: "Sol", signo, grado }],
      { sun: { longitude: natal } },
    );
    assert.deepEqual(
      resultado.map((r) => r.aspecto),
      [aspecto],
      `${signo} ${grado}° contra ${natal}°`,
    );
  }
});
