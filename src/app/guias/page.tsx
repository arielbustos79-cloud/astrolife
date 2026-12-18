import type { Metadata } from "next";
import Link from "next/link";
import { NavHeader } from "@/components/ui/NavHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { formatFechaGuia, getGuiasPublicadas } from "@/lib/guias";

const TITLE = "Guías de astrología en español | AstroLife";
const DESCRIPTION =
  "Guías de astrología en español: carta natal, signos y tránsitos explicados paso a paso por AstroLife.";

export function generateMetadata(): Metadata {
  const hayGuias = getGuiasPublicadas().length > 0;
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    robots: hayGuias ? undefined : { index: false, follow: true },
    alternates: { canonical: "https://astrolife.cl/guias" },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: "https://astrolife.cl/guias",
      siteName: "AstroLife",
      locale: "es_CL",
      type: "website",
    },
  };
}

export default function GuiasPage() {
  const guias = getGuiasPublicadas();

  return (
    <div className="min-h-screen bg-bg text-ink">
      <NavHeader variant="dark" />

      <main className="px-5 pb-10 pt-6">
        <h1 className="font-display mb-2 text-[2rem] font-bold leading-[1.15] text-ink">
          Guías de astrología
        </h1>
        <p className="mb-8 text-[15px] leading-relaxed text-ink-muted">
          Artículos para entender tu carta natal, tus signos y los tránsitos, en español.
        </p>

        {guias.length === 0 ? (
          <p className="text-[14px] text-ink-muted">Pronto publicaremos las primeras guías.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {guias.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guias/${g.slug}`}
                  className="block rounded-[14px] border border-line bg-surface p-5 transition-colors duration-150 hover:border-gold"
                >
                  <h2 className="font-display mb-2 text-[1.2rem] font-semibold leading-snug text-ink">
                    {g.title}
                  </h2>
                  <p className="mb-3 text-[14px] leading-relaxed text-ink-muted">{g.description}</p>
                  <time dateTime={g.publishedAt} className="text-[12px] text-gold-dim">
                    {formatFechaGuia(g.publishedAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
