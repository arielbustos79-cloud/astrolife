import type { Metadata } from "next";
import { NavHeader } from "@/components/ui/NavHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { GuiaBody } from "@/components/guias/GuiaBody";
import { parseMarkdown } from "@/lib/markdown";

const TITLE = "Sobre AstroLife: quién está detrás y cómo usamos la IA";
const DESCRIPTION =
  "AstroLife es una plataforma de astrología occidental en español. Quién la creó, cómo usamos la inteligencia artificial y quiénes somos.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://astrolife.cl/sobre" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://astrolife.cl/sobre",
    siteName: "AstroLife",
    locale: "es_CL",
    type: "website",
  },
};

const TEXTO = `
AstroLife es una plataforma de astrología occidental en español, pensada para quienes quieren entender su carta natal sin tecnicismos. Su lema es "Una guía entre tanto caos".

## Quién está detrás

Soy Ariel Bustos, autodidacta. Exploro el desarrollo web y construí AstroLife como una herramienta de asesoría astrológica. No soy astrólogo profesional: los contenidos explican una tradición simbólica de forma clara y honesta, sin prometer predicciones.

## Cómo usamos la inteligencia artificial

Astrid es una inteligencia artificial, no una persona. Los horóscopos también se generan con IA. Sus respuestas son orientativas y no reemplazan el consejo de profesionales de la salud, el derecho o las finanzas. La astrología no es una ciencia ni predice el futuro.

## Quiénes somos

AstroLife es un proyecto de LongViva SpA, Santiago, Chile. Para consultas, visita [Contacto](https://astrolife.cl/contacto).
`;

export default function SobrePage() {
  const blocks = parseMarkdown(TEXTO, { title: "", file: "sobre" });

  return (
    <div className="min-h-screen bg-bg text-ink">
      <NavHeader variant="dark" />

      <main className="px-5 pb-10 pt-6">
        <h1 className="font-display mb-6 text-[2rem] font-bold leading-[1.15] text-ink">
          Sobre AstroLife
        </h1>
        <GuiaBody blocks={blocks} />
      </main>

      <SiteFooter />
    </div>
  );
}
