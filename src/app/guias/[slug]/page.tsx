import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NavHeader } from "@/components/ui/NavHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { GuiaBody } from "@/components/guias/GuiaBody";
import { formatFechaGuia, getGuiaPublicada, getGuiasPublicadas } from "@/lib/guias";
import { parseMarkdown } from "@/lib/markdown";

const SITE = "https://astrolife.cl";

export const dynamicParams = false;

export function generateStaticParams() {
  return getGuiasPublicadas().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guia = getGuiaPublicada(slug);
  if (!guia) return {};

  const url = `${SITE}/guias/${guia.slug}`;
  return {
    title: `${guia.title} | AstroLife`,
    description: guia.description,
    authors: [{ name: guia.author }],
    alternates: { canonical: url },
    openGraph: {
      title: guia.title,
      description: guia.description,
      url,
      siteName: "AstroLife",
      locale: "es_CL",
      type: "article",
      publishedTime: guia.publishedAt,
      modifiedTime: guia.updatedAt,
    },
    twitter: {
      card: "summary_large_image",
      title: guia.title,
      description: guia.description,
    },
  };
}

export default async function GuiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guia = getGuiaPublicada(slug);
  if (!guia) notFound();

  const blocks = parseMarkdown(guia.body, { title: guia.title, file: `${guia.slug}.md` });
  const url = `${SITE}/guias/${guia.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guia.title,
    description: guia.description,
    datePublished: guia.publishedAt,
    dateModified: guia.updatedAt,
    inLanguage: "es",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@type": "Person", name: guia.author },
    publisher: {
      "@type": "Organization",
      name: "AstroLife",
      url: SITE,
      logo: { "@type": "ImageObject", url: `${SITE}/icons/icon-192.png` },
    },
  };

  return (
    <div className="min-h-screen bg-bg text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <NavHeader variant="dark" />

      <main>
        <article className="px-5 pb-10 pt-6">
          <Link href="/guias" className="mb-5 inline-block text-[13px] text-gold hover:opacity-80">
            ← Guías
          </Link>

          <header className="mb-8">
            <h1 className="font-display mb-3 text-[2rem] font-bold leading-[1.15] text-ink">
              {guia.title}
            </h1>
            <p className="mb-4 text-[13px] text-ink-muted">
              Por {guia.author} ·{" "}
              <time dateTime={guia.publishedAt}>{formatFechaGuia(guia.publishedAt)}</time>
              {guia.updatedAt !== guia.publishedAt && (
                <>
                  {" · "}Actualizado el{" "}
                  <time dateTime={guia.updatedAt}>{formatFechaGuia(guia.updatedAt)}</time>
                </>
              )}
            </p>
            <p className="text-[15px] leading-relaxed text-ink-muted">{guia.description}</p>
          </header>

          <GuiaBody blocks={blocks} />
        </article>

        <section
          className="mx-5 mb-8 rounded-[18px] p-6 text-center"
          style={{ background: "#1C1535", border: "1px solid #7B6FA040" }}
        >
          <p className="font-display mb-2 text-[1.1rem] font-bold text-ink">
            ¿Quieres ver tu propia carta natal?
          </p>
          <p className="mb-5 text-[14px] leading-relaxed text-ink-muted">
            Ingresa tu fecha, hora y lugar de nacimiento y obtén tu carta gratis.
          </p>
          <Link
            href="/carta-natal"
            className="inline-block rounded-full bg-violet px-6 py-3 text-[14px] font-semibold text-ink transition-opacity hover:opacity-90"
          >
            Calcular mi carta natal →
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
