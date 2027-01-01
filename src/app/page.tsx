import type { Metadata } from "next";
import Link from "next/link";
import { ZODIAC_SIGNS } from "@/lib/zodiac";
import { LandingCta } from "@/components/landing/LandingCta";
import { QueEsAstrolifeModal } from "@/components/landing/QueEsAstrolifeModal";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getGuiaPublicada } from "@/lib/guias";

export const metadata: Metadata = {
  title: {
    absolute: "AstroLife — Horóscopo diario y carta natal con IA",
  },
  description:
    "Carta natal gratis, horóscopo diario por signo y Astrid, una guía astrológica con IA en español. Calcula tu carta con tu fecha, hora y lugar.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "AstroLife — Horóscopo diario y carta natal con IA",
    description:
      "Carta natal gratis, horóscopo diario por signo y Astrid, una guía astrológica con IA en español. Calcula tu carta con tu fecha, hora y lugar.",
    url: "https://astrolife.cl",
    siteName: "AstroLife",
    locale: "es_CL",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AstroLife — Horóscopo diario y carta natal con IA",
    description:
      "Carta natal gratis, horóscopo diario por signo y Astrid, una guía astrológica con IA en español.",
  },
};

const FEATURES = [
  {
    icon: "🌟",
    title: "Horóscopo diario",
    description: "Generado por IA para tu signo, cada día.",
    href: "/inicio",
  },
  {
    icon: "⭕",
    title: "Carta natal real",
    description: "Calculada con tu fecha y lugar exacto de nacimiento.",
    href: "/carta-natal",
  },
  {
    icon: "✨",
    title: "Astrid, tu guía",
    description: "Tu guía astrológica personal disponible 24/7.",
    href: "/astrid",
  },
  {
    icon: "🌙",
    title: "Interpreta tu sueño",
    description: "Una lectura simbólica de lo que soñaste, junto a Astrid.",
    href: "/suenos",
  },
  {
    icon: "🪐",
    title: "Tránsitos planetarios",
    description: "Qué planetas te afectan este mes, personalizados según tu carta natal.",
    href: "/transitos",
  },
];

const jsonLdOrganization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AstroLife",
  url: "https://astrolife.cl",
  logo: "https://astrolife.cl/icons/icon-192.png",
  sameAs: [
    "https://www.instagram.com/astrolife.cl/",
    "https://www.facebook.com/profile.php?id=61594408834625",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    email: "hola@astrolife.cl",
    contactType: "customer support",
    availableLanguage: "Spanish",
  },
};

const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: "https://astrolife.cl",
  name: "AstroLife",
  description:
    "Astrología occidental en español con IA. Carta natal, horóscopo diario y Astrid, tu guía astrológica.",
  inLanguage: "es",
};

export default function LandingPage() {
  const guiaCartaNatal = getGuiaPublicada("carta-natal");

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
      />

      {/* Header */}
      <header className="flex items-center px-5 py-4">
        <div className="flex items-center gap-2">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" stroke="#9C7F4F" strokeWidth="1.5" />
            <path
              d="M14 4 L15.4 12.6 L24 14 L15.4 15.4 L14 24 L12.6 15.4 L4 14 L12.6 12.6 Z"
              fill="#8B6A3A"
            />
            <circle cx="14" cy="14" r="1.5" fill="#5A5078" />
          </svg>
          <span className="font-display text-lg font-bold text-ink">AstroLife</span>
        </div>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-8 text-center">
        <div
          className="mb-8 flex h-20 w-20 items-center justify-center rounded-full text-4xl"
          style={{
            background:
              "radial-gradient(circle, rgba(123,111,160,0.3) 0%, rgba(200,169,110,0.15) 60%, transparent 100%)",
          }}
        >
          🌙
        </div>

        <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-violet/30 bg-violet/10 px-3 py-1 text-[11px] tracking-wide text-violet">
          ✨ Astrología con IA
        </div>

        <h1 className="font-display mb-3 text-center text-ink">
          <span className="block text-[3.4rem] font-bold leading-none">AstroLife</span>
          <span className="mt-1 block text-[2.6rem] font-bold leading-[1.15]">Una guía entre nosotros.</span>
        </h1>

        <p className="max-w-[280px] text-[14px] leading-relaxed text-ink-muted">
          Astrología real. Personalizada por IA.
        </p>
        <p className="mb-8 max-w-[280px] text-[14px] leading-relaxed text-ink-muted" style={{ marginTop: "8px" }}>
          En español.
        </p>

        <LandingCta />
      </section>

      {/* Features */}
      <section className="px-4 pb-8">
        <QueEsAstrolifeModal />
        <div className="flex flex-col gap-2.5">
          {FEATURES.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="flex items-center gap-4 rounded-[14px] border border-line bg-surface px-4 py-3.5 transition-colors duration-150 hover:border-gold"
            >
              <span
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-xl"
                style={{ background: "rgba(123,111,160,0.12)" }}
              >
                {f.icon}
              </span>
              <div>
                <p className="text-[13px] font-semibold text-ink">{f.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">{f.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Guías */}
      {guiaCartaNatal && (
        <section className="px-4 pb-8">
          <div className="mb-4 flex items-baseline justify-between px-1">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted">Guías</h2>
            <Link href="/guias" className="text-[13px] text-ink-muted transition-colors hover:text-gold">
              Ver todas →
            </Link>
          </div>
          <Link
            href={`/guias/${guiaCartaNatal.slug}`}
            className="flex items-center gap-4 rounded-[14px] border border-line bg-surface px-4 py-3.5 transition-colors duration-150 hover:border-gold"
          >
            <span
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-xl"
              style={{ background: "rgba(123,111,160,0.12)" }}
            >
              📖
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">{guiaCartaNatal.title}</p>
              {guiaCartaNatal.description && (
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                  {guiaCartaNatal.description}
                </p>
              )}
            </div>
          </Link>
        </section>
      )}

      {/* Horóscopo por signo */}
      <section className="px-4 pb-8">
        <h2 className="mb-4 px-1 text-[13px] font-semibold uppercase tracking-wider text-ink-muted">
          Horóscopo de hoy por signo
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {ZODIAC_SIGNS.map((s) => (
            <Link
              key={s.id}
              href={`/horoscopo/${s.id}`}
              className="flex flex-col items-center gap-1 rounded-[12px] border border-line bg-surface px-2 py-3 text-center transition-colors duration-150 hover:border-gold"
            >
              <span className="text-2xl">{s.symbol}</span>
              <span className="text-[10px] text-ink-muted">{s.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />

    </div>
  );
}
