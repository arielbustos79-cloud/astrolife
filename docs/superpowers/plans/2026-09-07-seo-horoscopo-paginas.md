# Fase 2.1 SEO — Páginas de horóscopo por signo

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Crear 12 páginas públicas con ISR en `/horoscopo/[signo]` para capturar tráfico orgánico de "horóscopo [signo] hoy" en Google, más sitemap.xml y robots.txt.

**Architecture:** Server Components con `revalidate = 86400` (ISR 24h). El horóscopo se genera en el servidor llamando directamente al SDK de Anthropic (no a la API route POST). Dos nuevas librerías de datos: una con el info estático por signo (SEO), otra con la función de generación de horóscopo server-side.

**Tech Stack:** Next.js 16 App Router, TypeScript, Anthropic SDK (`@anthropic-ai/sdk`), Tailwind v4, `src/lib/zodiac.ts` existente.

**Spec:** Brief Fase 2.1 entregado por el usuario en chat (Septiembre 2026).

## Global Constraints

- `revalidate = 86400` en la página de signo — exactamente este valor, no otro.
- IDs de signos: `aries tauro geminis cancer leo virgo libra escorpio sagitario capricornio acuario piscis` (sin tildes en el path).
- `ZODIAC_SIGNS` existente en `src/lib/zodiac.ts` define `id`, `name`, `symbol`, `dateRange` — no duplicar.
- Modelo Anthropic: `claude-sonnet-4-6`, `max_tokens: 300`, mismo prompt que `/api/horoscopo/route.ts`.
- URL canónica base: `https://astrolife.cl`.
- Sistema de diseño bloqueado: fondo `#100A1A`, dorado `#C8A96E`, violeta `#7B6FA0`, texto `#F0EDE8`.
- No tocar páginas existentes de la app, auth ni componentes UI existentes.
- Commits frecuentes, una tarea por commit.

---

## Archivos a crear / modificar

| Acción | Ruta |
|--------|------|
| Crear | `src/lib/signos-info.ts` |
| Crear | `src/lib/horoscopo-servidor.ts` |
| Crear | `src/app/horoscopo/[signo]/page.tsx` |
| Crear | `src/app/sitemap.ts` |
| Crear | `src/app/robots.ts` |

---

### Task 1: Datos estáticos de los 12 signos

**Files:**
- Create: `src/lib/signos-info.ts`

**Interfaces:**
- Produces: `type SignoInfo`, `const SIGNOS_INFO: Record<string, SignoInfo>`, `function getSignoInfo(id: string): SignoInfo`

- [ ] **Step 1: Crear el archivo con todos los datos**

```typescript
// src/lib/signos-info.ts

export type SignoInfo = {
  elemento: "Fuego" | "Tierra" | "Aire" | "Agua";
  planeta: string;
  descripcion: string[];
  caracteristicas: string[];
  compatibilidades: string[];
};

export const SIGNOS_INFO: Record<string, SignoInfo> = {
  aries: {
    elemento: "Fuego",
    planeta: "Marte",
    descripcion: [
      "Aries es el primer signo del zodíaco, nacido entre el 21 de marzo y el 19 de abril bajo la influencia de Marte, el planeta de la acción y la valentía. Como signo cardinal de fuego, Aries inaugura el año astrológico con una energía pionera que impulsa a comenzar, liderar y conquistar nuevos territorios.",
      "Las personas nacidas bajo este signo se distinguen por su determinación y su capacidad de actuar con rapidez. No esperan que las oportunidades lleguen solas — las crean. Esta iniciativa los convierte en líderes naturales, aunque también puede derivar en impaciencia cuando los resultados no llegan al ritmo que esperan.",
      "En el amor, Aries es apasionado y directo. No guarda sus sentimientos — los expresa con la misma intensidad con que vive el resto de su vida. Busca una pareja que los desafíe intelectual y emocionalmente, alguien que pueda seguirles el paso sin apagar su llama.",
    ],
    caracteristicas: ["Valiente", "Apasionado", "Líder", "Impulsivo", "Honesto"],
    compatibilidades: ["Leo", "Sagitario", "Géminis"],
  },
  tauro: {
    elemento: "Tierra",
    planeta: "Venus",
    descripcion: [
      "Tauro es el segundo signo del zodíaco, nacido entre el 20 de abril y el 20 de mayo bajo la tutela de Venus, diosa del amor, la belleza y la abundancia. Como signo fijo de tierra, Tauro encarna la estabilidad, la constancia y el aprecio profundo por los placeres que la vida material puede ofrecer.",
      "Quienes nacen bajo este signo poseen una determinación extraordinaria. Una vez que Tauro decide algo, difícilmente cambia de rumbo — lo que otros interpretan como terquedad es, en realidad, una fidelidad inquebrantable a sus valores y decisiones. Esta firmeza los convierte en pilares en cualquier equipo o relación.",
      "En el amor, Tauro es leal y sensual. Construyen relaciones sólidas y duraderas, valoran la seguridad emocional y son de los amantes más devotos del zodíaco. Su lengua del amor suele ser el contacto físico y los gestos concretos de cuidado y presencia.",
    ],
    caracteristicas: ["Perseverante", "Leal", "Sensual", "Práctico", "Paciente"],
    compatibilidades: ["Virgo", "Capricornio", "Cáncer"],
  },
  geminis: {
    elemento: "Aire",
    planeta: "Mercurio",
    descripcion: [
      "Géminis es el tercer signo del zodíaco, nacido entre el 21 de mayo y el 20 de junio bajo la influencia de Mercurio, planeta de la comunicación, el intelecto y los viajes. Como signo mutable de aire, Géminis es el eterno explorador de ideas, conversaciones y conexiones humanas.",
      "La dualidad que simbolizan los gemelos no es una contradicción — es una capacidad única de ver el mundo desde múltiples ángulos al mismo tiempo. Géminis puede sostener conversaciones sobre temas completamente distintos en el mismo día y encontrar puntos de conexión donde otros no los ven.",
      "En el amor, Géminis necesita estimulación intelectual constante. Una pareja que los sorprenda con ideas, humor y perspectivas frescas captará su corazón mucho más que la rutina o la previsibilidad. Son compañeros brillantes, entretenidos y sorprendentemente leales cuando encuentran a alguien que puede seguirles el ritmo mental.",
    ],
    caracteristicas: ["Curioso", "Versátil", "Comunicativo", "Ingenioso", "Adaptable"],
    compatibilidades: ["Libra", "Acuario", "Aries"],
  },
  cancer: {
    elemento: "Agua",
    planeta: "Luna",
    descripcion: [
      "Cáncer es el cuarto signo del zodíaco, nacido entre el 21 de junio y el 22 de julio bajo la influencia de la Luna, el astro que rige las emociones, la memoria y los ciclos. Como signo cardinal de agua, Cáncer es el guardián del hogar, la familia y la intimidad emocional.",
      "Bajo esa apariencia reservada se esconde una de las personas más profundas y empáticas del zodíaco. Cáncer siente con una intensidad que pocos comprenden — capta el estado emocional de quienes los rodean antes de que esas personas sean conscientes de lo que sienten. Este don de empatía los convierte en amigos y confidentes excepcionales.",
      "En el amor, Cáncer entrega su corazón completamente cuando confía. Son de los signos más cariñosos y protectores del zodíaco. Necesitan sentirse seguros para abrirse, pero una vez que lo hacen, crean vínculos que perduran décadas.",
    ],
    caracteristicas: ["Empático", "Protector", "Intuitivo", "Leal", "Creativo"],
    compatibilidades: ["Piscis", "Escorpio", "Tauro"],
  },
  leo: {
    elemento: "Fuego",
    planeta: "Sol",
    descripcion: [
      "Leo es el quinto signo del zodíaco, nacido entre el 23 de julio y el 22 de agosto bajo la influencia del Sol, astro central de nuestro sistema y símbolo de la identidad, la vitalidad y la voluntad. Como signo fijo de fuego, Leo irradia carisma, generosidad y una presencia que ilumina cualquier espacio.",
      "Lejos del estereotipo superficial, Leo tiene una de las voluntades más fuertes del zodíaco y una generosidad que pocos signos pueden igualar. No buscan el centro de atención por vanidad — lo ocupan naturalmente porque tienen algo genuino que ofrecer. Cuando Leo brilla, arrastra a todos los que los rodean hacia una versión más luminosa de sí mismos.",
      "En el amor, Leo es apasionado, leal y dramáticamente romántico. Necesitan admiración genuina — no adulación vacía — y en reciprocidad ofrecen una devoción y generosidad difíciles de superar. Un Leo bien amado es una de las parejas más entregadas del zodíaco.",
    ],
    caracteristicas: ["Carismático", "Generoso", "Leal", "Creativo", "Decidido"],
    compatibilidades: ["Aries", "Sagitario", "Géminis"],
  },
  virgo: {
    elemento: "Tierra",
    planeta: "Mercurio",
    descripcion: [
      "Virgo es el sexto signo del zodíaco, nacido entre el 23 de agosto y el 22 de septiembre bajo la influencia de Mercurio, planeta de la mente y el análisis. Como signo mutable de tierra, Virgo combina la precisión intelectual con la capacidad de manifestar ideas en resultados concretos y funcionales.",
      "La atención al detalle de Virgo no es un defecto — es una superpotencia. Donde otros ven el panorama general, Virgo ve las grietas, los matices y las oportunidades de mejora que hacen la diferencia entre lo bueno y lo excelente. Esta capacidad analítica los convierte en indispensables en cualquier proyecto que requiera rigor y precisión.",
      "En el amor, Virgo expresa afecto a través del servicio y los cuidados prácticos. Son los que recuerdan lo que necesitas antes de que lo pidas, los que organizan los detalles para que todo fluya. Necesitan una pareja que aprecie estos gestos concretos como el lenguaje de amor que son.",
    ],
    caracteristicas: ["Analítico", "Meticuloso", "Confiable", "Servicial", "Inteligente"],
    compatibilidades: ["Tauro", "Capricornio", "Cáncer"],
  },
  libra: {
    elemento: "Aire",
    planeta: "Venus",
    descripcion: [
      "Libra es el séptimo signo del zodíaco, nacido entre el 23 de septiembre y el 22 de octubre bajo la influencia de Venus. Como signo cardinal de aire, Libra encarna la búsqueda del equilibrio, la justicia y la belleza en todas sus formas — desde las relaciones humanas hasta el arte y la arquitectura.",
      "El don de Libra es la diplomacia genuina. No es que eviten los conflictos por miedo — es que tienen la capacidad de ver el punto de vista de cada parte con una claridad poco común. Esta habilidad los convierte en mediadores naturales y consejeros de confianza para quienes los rodean.",
      "En el amor, Libra es romántico y refinado. Construyen relaciones con la misma atención que un artista construye una obra — cuidando los detalles, buscando la armonía y valorando la reciprocidad. Necesitan una pareja que comparta su amor por la estética, la conversación y los momentos bien vividos.",
    ],
    caracteristicas: ["Diplomático", "Justo", "Refinado", "Sociable", "Equilibrado"],
    compatibilidades: ["Géminis", "Acuario", "Sagitario"],
  },
  escorpio: {
    elemento: "Agua",
    planeta: "Plutón",
    descripcion: [
      "Escorpio es el octavo signo del zodíaco, nacido entre el 23 de octubre y el 21 de noviembre bajo la influencia de Plutón, planeta de la transformación, los misterios y la regeneración. Como signo fijo de agua, Escorpio posee una profundidad emocional y una intensidad que pocos signos pueden igualar.",
      "Escorpio ve lo que está debajo de la superficie — las motivaciones ocultas, las verdades no dichas, los patrones que se repiten. Esta perspicacia puede resultar incómoda para quienes prefieren la superficialidad, pero es un regalo invaluable en las relaciones y los proyectos que requieren honestidad radical.",
      "En el amor, Escorpio entrega todo o nada. No existe término medio. Cuando eligen a alguien, esa persona recibe una lealtad y una intensidad que pocos han experimentado. Necesitan confianza absoluta — y en reciprocidad ofrecen la clase de conexión transformadora que cambia a las personas para siempre.",
    ],
    caracteristicas: ["Intenso", "Perspicaz", "Leal", "Transformador", "Apasionado"],
    compatibilidades: ["Cáncer", "Piscis", "Virgo"],
  },
  sagitario: {
    elemento: "Fuego",
    planeta: "Júpiter",
    descripcion: [
      "Sagitario es el noveno signo del zodíaco, nacido entre el 22 de noviembre y el 21 de diciembre bajo la influencia de Júpiter, el planeta más grande del sistema solar y símbolo de la expansión, la sabiduría y la abundancia. Como signo mutable de fuego, Sagitario es el eterno buscador de verdad y horizonte.",
      "El optimismo de Sagitario no es ingenuidad — es una filosofía de vida construida sobre la convicción de que el mundo tiene más por ofrecer de lo que ya conocemos. Esta apertura mental los lleva a explorar ideas, culturas y perspectivas con una curiosidad genuina que los enriquece y enriquece a quienes los rodean.",
      "En el amor, Sagitario necesita libertad y un compañero de aventuras. No huyen del compromiso — huyen de la jaula. Con la pareja correcta, que comparta su sed de crecimiento y experiencia, Sagitario puede ser un compañero de vida extraordinariamente leal y estimulante.",
    ],
    caracteristicas: ["Optimista", "Aventurero", "Filosófico", "Honesto", "Generoso"],
    compatibilidades: ["Aries", "Leo", "Libra"],
  },
  capricornio: {
    elemento: "Tierra",
    planeta: "Saturno",
    descripcion: [
      "Capricornio es el décimo signo del zodíaco, nacido entre el 22 de diciembre y el 19 de enero bajo la influencia de Saturno, planeta de la disciplina, la responsabilidad y el tiempo. Como signo cardinal de tierra, Capricornio encarna la ambición estructurada y la capacidad de construir legados que perduran.",
      "La paciencia de Capricornio es estratégica. Saben que los objetivos más valiosos requieren tiempo, esfuerzo sostenido y la disposición a trabajar cuando otros descansaron. Esta disciplina los lleva, con frecuencia, a alcanzar posiciones de liderazgo y reconocimiento que parecían inalcanzables al inicio.",
      "En el amor, Capricornio es más romántico de lo que su exterior reservado sugiere. Expresan afecto a través de acciones concretas: estar presentes, ser confiables, construir juntos. Necesitan una pareja que valore la estabilidad y comparta su visión de futuro a largo plazo.",
    ],
    caracteristicas: ["Ambicioso", "Disciplinado", "Responsable", "Perseverante", "Práctico"],
    compatibilidades: ["Tauro", "Virgo", "Escorpio"],
  },
  acuario: {
    elemento: "Aire",
    planeta: "Urano",
    descripcion: [
      "Acuario es el undécimo signo del zodíaco, nacido entre el 20 de enero y el 18 de febrero bajo la influencia de Urano, planeta de la innovación, la revolución y lo inesperado. Como signo fijo de aire, Acuario combina la visión de futuro con la determinación de materializarla, frecuentemente adelantándose décadas a su tiempo.",
      "La originalidad de Acuario no es pose — es una perspectiva genuinamente distinta del mundo. Ven conexiones que otros no ven, cuestionan estructuras que otros dan por sentadas y proponen soluciones que inicialmente parecen extrañas y luego parecen obvias. Esta capacidad visionaria los convierte en agentes de cambio en cualquier campo.",
      "En el amor, Acuario necesita una pareja que sea también su mejor amigo. La conexión intelectual y el respeto mutuo por la individualidad son tan importantes para ellos como la atracción romántica. Con la persona correcta, pueden crear una relación tan única y estimulante como ellos mismos.",
    ],
    caracteristicas: ["Visionario", "Independiente", "Humanitario", "Original", "Inteligente"],
    compatibilidades: ["Géminis", "Libra", "Aries"],
  },
  piscis: {
    elemento: "Agua",
    planeta: "Neptuno",
    descripcion: [
      "Piscis es el duodécimo y último signo del zodíaco, nacido entre el 19 de febrero y el 20 de marzo bajo la influencia de Neptuno, planeta de los sueños, la espiritualidad y lo trascendente. Como signo mutable de agua, Piscis cierra el ciclo zodiacal portando la sabiduría acumulada de todos los signos anteriores.",
      "La sensibilidad de Piscis no es debilidad — es una antena extraordinariamente afinada para captar lo que está más allá de lo visible. Perciben emociones, atmósferas y necesidades con una precisión intuitiva que puede resultar casi sobrenatural. Este don los convierte en artistas, sanadores y empáticos excepcionales.",
      "En el amor, Piscis ama con una profundidad poética que pocos signos pueden igualar. Se entregan completamente, sueñan en grande y crean conexiones que trascienden lo cotidiano. Necesitan una pareja que les ofrezca la estabilidad que ellos a veces no pueden darse a sí mismos, y que aprecie la riqueza de su mundo interior.",
    ],
    caracteristicas: ["Intuitivo", "Compasivo", "Artístico", "Espiritual", "Empático"],
    compatibilidades: ["Cáncer", "Escorpio", "Tauro"],
  },
};

const FALLBACK: SignoInfo = SIGNOS_INFO.libra;

export function getSignoInfo(id: string): SignoInfo {
  return SIGNOS_INFO[id] ?? FALLBACK;
}
```

- [ ] **Step 2: Verificar TypeScript**

```bash
cd astrolife
npx tsc --noEmit 2>&1 | grep -v ".next"
```

Expected: sin output (sin errores).

- [ ] **Step 3: Commit**

```bash
git add src/lib/signos-info.ts
git commit -m "feat: datos estáticos SEO para los 12 signos zodiacales"
```

---

### Task 2: Función server-side de generación de horóscopo

**Files:**
- Create: `src/lib/horoscopo-servidor.ts`

**Interfaces:**
- Consumes: `@anthropic-ai/sdk` (ya instalado)
- Produces: `type HoroscopeResult`, `async function generarHoroscopo(signo: string): Promise<HoroscopeResult>`

- [ ] **Step 1: Crear la función**

```typescript
// src/lib/horoscopo-servidor.ts
// Server-only — solo importar desde Server Components o Route Handlers

import Anthropic from "@anthropic-ai/sdk";

export type HoroscopeResult = {
  texto: string;
  aspectos: string[];
  planeta: string;
};

const client = new Anthropic();

export async function generarHoroscopo(signo: string): Promise<HoroscopeResult> {
  const fecha = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Genera el horóscopo del día para ${signo}.

Fecha actual: ${fecha}

Responde SOLO con JSON, sin markdown ni explicaciones:
{
  "texto": "horóscopo en 2-3 oraciones, tono cálido y directo",
  "aspectos": ["aspecto 1", "aspecto 2", "aspecto 3"],
  "planeta": "planeta destacado del día"
}

El texto debe ser específico para hoy, no genérico. Máximo 3 oraciones.

Tono: español latinoamericano natural y elegante. Cercano pero con clase — como una persona culta hablando con un amigo. NUNCA uses modismos, contracciones informales como 'pa', 'po', 've', ni jerga. El tono es cálido, directo y sofisticado.`,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== "text") throw new Error("Respuesta no es texto");

  const raw = content.text.trim().replace(/^```json\s*/i, "").replace(/```\s*$/i, "");
  return JSON.parse(raw) as HoroscopeResult;
}
```

- [ ] **Step 2: Verificar TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep -v ".next"
```

Expected: sin output.

- [ ] **Step 3: Commit**

```bash
git add src/lib/horoscopo-servidor.ts
git commit -m "feat: función server-side para generación de horóscopo con Anthropic"
```

---

### Task 3: Página ISR `/horoscopo/[signo]`

**Files:**
- Create: `src/app/horoscopo/[signo]/page.tsx`

**Interfaces:**
- Consumes: `getSignoInfo(id)` → `SignoInfo` de Task 1; `generarHoroscopo(signo)` → `HoroscopeResult` de Task 2; `ZODIAC_SIGNS`, `getZodiacSign` de `src/lib/zodiac.ts`
- Produces: 12 rutas públicas `/horoscopo/[signo]` con ISR 24h

- [ ] **Step 1: Crear la página**

```tsx
// src/app/horoscopo/[signo]/page.tsx

import Link from "next/link";
import type { Metadata } from "next";
import { NavHeader } from "@/components/ui/NavHeader";
import { ZODIAC_SIGNS, getZodiacSign } from "@/lib/zodiac";
import { getSignoInfo } from "@/lib/signos-info";
import { generarHoroscopo } from "@/lib/horoscopo-servidor";

export const revalidate = 86400;

const SIGNOS_VALIDOS = ZODIAC_SIGNS.map((s) => s.id);

export async function generateStaticParams() {
  return SIGNOS_VALIDOS.map((signo) => ({ signo }));
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function fechaHoy() {
  return new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ signo: string }>;
}): Promise<Metadata> {
  const { signo } = await params;
  const sign = getZodiacSign(signo);
  const fecha = fechaHoy();
  const nombre = sign.name;

  return {
    title: `Horóscopo de ${nombre} hoy — AstroLife.cl`,
    description: `Horóscopo de ${nombre} para hoy, ${fecha}. Generado por inteligencia artificial, actualizado cada día. Descubre qué te deparan los astros.`,
    openGraph: {
      title: `Horóscopo ${nombre} — ${fecha}`,
      description: `Tu horóscopo de ${nombre} para hoy en AstroLife.cl`,
      url: `https://astrolife.cl/horoscopo/${signo}`,
      siteName: "AstroLife",
      locale: "es_CL",
      type: "article",
    },
    alternates: {
      canonical: `https://astrolife.cl/horoscopo/${signo}`,
    },
  };
}

export default async function HoroscopoSignoPage({
  params,
}: {
  params: Promise<{ signo: string }>;
}) {
  const { signo } = await params;

  // Fallback silencioso si el signo no existe
  const sign = getZodiacSign(signo);
  const info = getSignoInfo(signo);

  let horoscopo = { texto: "", aspectos: [] as string[], planeta: "" };
  try {
    horoscopo = await generarHoroscopo(sign.name);
  } catch {
    horoscopo = {
      texto: `El horóscopo de ${sign.name} para hoy se está actualizando. Vuelve en unos momentos.`,
      aspectos: [],
      planeta: info.planeta,
    };
  }

  const fecha = fechaHoy();
  const fechaCap = capitalize(fecha);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `Horóscopo de ${sign.name} hoy`,
    description: `Horóscopo diario de ${sign.name} generado por inteligencia artificial en AstroLife.cl`,
    publisher: {
      "@type": "Organization",
      name: "AstroLife",
      url: "https://astrolife.cl",
    },
    datePublished: new Date().toISOString(),
    dateModified: new Date().toISOString(),
  };

  return (
    <div className="min-h-screen" style={{ background: "#100A1A", color: "#F0EDE8" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <NavHeader variant="dark" />

      {/* Hero del signo */}
      <section className="px-5 pb-8 pt-6 text-center">
        <div
          className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full text-5xl"
          style={{ background: "rgba(200,169,110,0.12)", border: "1px solid rgba(200,169,110,0.25)" }}
        >
          {sign.symbol}
        </div>
        <h1 className="font-display mb-1 text-[2rem] font-bold" style={{ color: "#F0EDE8" }}>
          {sign.name}
        </h1>
        <p className="mb-3 text-[13px]" style={{ color: "#888880" }}>
          {sign.dateRange}
        </p>
        <div className="flex justify-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-[12px] font-medium"
            style={{ background: "rgba(200,169,110,0.12)", color: "#C8A96E" }}
          >
            {info.elemento}
          </span>
          <span
            className="rounded-full px-3 py-1 text-[12px] font-medium"
            style={{ background: "rgba(123,111,160,0.15)", color: "#A898C8" }}
          >
            {info.planeta}
          </span>
        </div>
      </section>

      {/* Horóscopo del día */}
      <section className="mx-5 mb-6 rounded-[18px] p-6" style={{ background: "#18102A", border: "1px solid #2A1F3D" }}>
        <h2 className="font-display mb-4 text-[1.1rem] font-semibold" style={{ color: "#C8A96E" }}>
          Horóscopo de {sign.name} para hoy, {fechaCap}
        </h2>
        <p className="mb-5 text-[15px] leading-[1.8]" style={{ color: "#D0CAE0" }}>
          {horoscopo.texto}
        </p>
        {horoscopo.aspectos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {horoscopo.aspectos.map((chip) => (
              <span
                key={chip}
                className="rounded-full px-3 py-1 text-[11px]"
                style={{ background: "rgba(200,169,110,0.1)", color: "#C8A96E", border: "1px solid rgba(200,169,110,0.2)" }}
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* CTA de registro */}
      <section className="mx-5 mb-8 rounded-[18px] p-6 text-center" style={{ background: "#1C1535", border: "1px solid #7B6FA040" }}>
        <p className="font-display mb-2 text-[1.1rem] font-bold" style={{ color: "#F0EDE8" }}>
          ✨ ¿Quieres tu horóscopo personalizado?
        </p>
        <p className="mb-5 text-[14px] leading-relaxed" style={{ color: "#A898A8" }}>
          Calcula tu carta natal real y Astrid te guía cada día según tus planetas.
        </p>
        <Link
          href="/carta-natal"
          className="inline-block rounded-full px-6 py-3 text-[14px] font-semibold transition-opacity hover:opacity-90"
          style={{ background: "#7B6FA0", color: "#F0EDE8" }}
        >
          Calcular mi carta natal →
        </Link>
      </section>

      {/* Información del signo (SEO) */}
      <section className="mx-5 mb-8">
        <h2 className="font-display mb-5 text-[1.3rem] font-bold" style={{ color: "#F0EDE8" }}>
          Sobre {sign.name}
        </h2>
        <div className="space-y-4">
          {info.descripcion.map((parrafo, i) => (
            <p key={i} className="text-[15px] leading-[1.8]" style={{ color: "#A898A8" }}>
              {parrafo}
            </p>
          ))}
        </div>

        {/* Características */}
        <div className="mt-6 rounded-[14px] p-5" style={{ background: "#18102A", border: "1px solid #2A1F3D" }}>
          <h3 className="font-display mb-3 font-semibold" style={{ color: "#C8A96E" }}>
            Características de {sign.name}
          </h3>
          <div className="flex flex-wrap gap-2">
            {info.caracteristicas.map((c) => (
              <span
                key={c}
                className="rounded-full px-3 py-1 text-[12px]"
                style={{ background: "#201535", color: "#D0CAE0", border: "1px solid #2A1F3D" }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* Compatibilidades */}
        <div className="mt-3 rounded-[14px] p-5" style={{ background: "#18102A", border: "1px solid #2A1F3D" }}>
          <h3 className="font-display mb-3 font-semibold" style={{ color: "#C8A96E" }}>
            Mayor compatibilidad
          </h3>
          <div className="flex flex-wrap gap-2">
            {info.compatibilidades.map((c) => (
              <span
                key={c}
                className="rounded-full px-3 py-1 text-[12px]"
                style={{ background: "#201535", color: "#D0CAE0", border: "1px solid #2A1F3D" }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Navegación entre signos */}
      <section className="mx-5 mb-8">
        <h3 className="font-display mb-4 text-[1rem] font-semibold" style={{ color: "#888880" }}>
          Otros signos
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {ZODIAC_SIGNS.map((s) => (
            <Link
              key={s.id}
              href={`/horoscopo/${s.id}`}
              className="flex flex-col items-center gap-1 rounded-[10px] p-3 transition-colors"
              style={
                s.id === signo
                  ? { background: "rgba(200,169,110,0.15)", border: "1px solid #C8A96E" }
                  : { background: "#18102A", border: "1px solid #2A1F3D" }
              }
            >
              <span className="text-xl">{s.symbol}</span>
              <span className="text-[9px]" style={{ color: s.id === signo ? "#C8A96E" : "#888880" }}>
                {s.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-5 py-6" style={{ borderColor: "#2A1F3D" }}>
        <p className="mb-2 text-center text-[11px]" style={{ color: "#888880" }}>
          © 2026 LongViva SpA
        </p>
        <div className="flex items-center justify-center gap-1 text-[11px]" style={{ color: "#888880" }}>
          <Link href="/terminos" className="px-2 hover:underline">Términos</Link>
          <span>·</span>
          <Link href="/privacidad" className="px-2 hover:underline">Privacidad</Link>
          <span>·</span>
          <Link href="/contacto" className="px-2 hover:underline">Contacto</Link>
        </div>
      </footer>
    </div>
  );
}
```

- [ ] **Step 2: Verificar TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep -v ".next"
```

Expected: sin output.

- [ ] **Step 3: Verificar que el build genera las 12 rutas**

```bash
npx next build 2>&1 | grep "horoscopo"
```

Expected: 12 líneas con `/horoscopo/[signo]` marcadas como `○` (static) o `●` (ISR).

- [ ] **Step 4: Commit**

```bash
git add src/app/horoscopo/
git commit -m "feat: páginas ISR /horoscopo/[signo] con contenido SEO y horóscopo IA"
```

---

### Task 4: Sitemap.xml y robots.txt

**Files:**
- Create: `src/app/sitemap.ts`
- Create: `src/app/robots.ts`

**Interfaces:**
- Produces: `GET /sitemap.xml`, `GET /robots.txt` — ambos generados automáticamente por Next.js

- [ ] **Step 1: Crear sitemap.ts**

```typescript
// src/app/sitemap.ts
import type { MetadataRoute } from "next";

const SIGNOS = [
  "aries", "tauro", "geminis", "cancer", "leo", "virgo",
  "libra", "escorpio", "sagitario", "capricornio", "acuario", "piscis",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paginasPrincipales: MetadataRoute.Sitemap = [
    {
      url: "https://astrolife.cl",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: "https://astrolife.cl/terminos",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: "https://astrolife.cl/privacidad",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: "https://astrolife.cl/contacto",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const paginasSignos: MetadataRoute.Sitemap = SIGNOS.map((signo) => ({
    url: `https://astrolife.cl/horoscopo/${signo}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...paginasPrincipales, ...paginasSignos];
}
```

- [ ] **Step 2: Crear robots.ts**

```typescript
// src/app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/"],
    },
    sitemap: "https://astrolife.cl/sitemap.xml",
  };
}
```

- [ ] **Step 3: Verificar TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep -v ".next"
```

Expected: sin output.

- [ ] **Step 4: Verificar rutas en dev**

```bash
npx next dev &
sleep 5
curl -s http://localhost:3000/sitemap.xml | head -30
curl -s http://localhost:3000/robots.txt
```

Expected del sitemap: XML con 16 URLs (4 principales + 12 signos).
Expected del robots: `User-agent: *`, `Allow: /`, `Disallow: /api/`, `Sitemap: https://astrolife.cl/sitemap.xml`

- [ ] **Step 5: Matar dev server y hacer commit**

```bash
kill %1
git add src/app/sitemap.ts src/app/robots.ts
git commit -m "feat: sitemap.xml y robots.txt para SEO"
```

---

## Self-Review

**Spec coverage:**

| Sección del brief | Tarea |
|-------------------|-------|
| Rutas públicas 12 signos + ISR | Task 3 |
| `generateStaticParams` | Task 3 |
| Hero del signo | Task 3 |
| Horóscopo del día con Claude | Task 2 + Task 3 |
| CTA de registro | Task 3 |
| Info del signo SEO (descripción, características, compatibilidades) | Task 1 + Task 3 |
| Navegación entre signos | Task 3 ✓ (añadido — mejora UX y SEO interno) |
| Footer | Task 3 |
| `generateMetadata` por signo | Task 3 |
| Structured Data JSON-LD | Task 3 |
| Sitemap.xml | Task 4 |
| robots.txt | Task 4 |
| Google Search Console | **Manual** — requiere acceso DNS de Cloudflare + acción en Search Console UI. No automatizable. Pasos: (1) Agregar propiedad en Search Console con tipo "Dominio", (2) copiar registro TXT `google-site-verification=...`, (3) agregarlo en Cloudflare DNS (Type: TXT, Name: @, Content: el valor), (4) verificar en Search Console, (5) Sitemaps → agregar `astrolife.cl/sitemap.xml`, (6) solicitar indexación de cada `/horoscopo/[signo]`. |

**Placeholder scan:** sin placeholders, todo el código está completo.

**Type consistency:** `HoroscopeResult` definido en Task 2, consumido en Task 3. `SignoInfo` + `getSignoInfo` definidos en Task 1, consumidos en Task 3. Consistentes.
