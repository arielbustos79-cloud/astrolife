import type { Metadata } from "next";
import { CieloNocturno } from "@/components/suenos/CieloNocturno";
import { SuenosClient } from "@/components/suenos/SuenosClient";
import { NavHeader } from "@/components/ui/NavHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";

const TITLE = "Interpreta tu sueño con Astrid | AstroLife";
const DESCRIPTION =
  "Cuéntale tu sueño a Astrid y recibe una lectura simbólica en español, inspirada en Jung, Freud y la Gestalt, y en tu carta natal si la tienes.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/suenos" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://astrolife.cl/suenos",
    siteName: "AstroLife",
    locale: "es_CL",
    type: "website",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Interpretación de sueños de AstroLife",
  url: "https://astrolife.cl/suenos",
  description: DESCRIPTION,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Web",
  inLanguage: "es",
  offers: { "@type": "Offer", price: "0", priceCurrency: "CLP" },
};

export default function SuenosPage() {
  return (
    <div className="modo-suenos flex min-h-screen flex-col">
      <CieloNocturno />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <NavHeader variant="dark" />
      <main className="flex-1 px-5 pb-10 pt-6">
        <h1 className="font-display mb-2 text-[2rem] font-bold leading-[1.15] text-ink">Interpreta tu sueño</h1>
        <p className="mb-6 text-[15px] leading-relaxed text-ink-muted">
          Astrid te acompaña a explorar lo que soñaste. No hay un significado único: tú decides qué te resuena.
        </p>
        <SuenosClient />
      </main>
      <SiteFooter />
    </div>
  );
}
