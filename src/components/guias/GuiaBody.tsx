import type { ReactNode } from "react";
import Link from "next/link";
import type { Block, Inline } from "@/lib/markdown";

function renderInline(inlines: Inline[]): ReactNode[] {
  return inlines.map((node, i) => {
    switch (node.t) {
      case "text":
        return node.v;
      case "strong":
        return <strong key={i} className="font-semibold text-ink">{renderInline(node.c)}</strong>;
      case "em":
        return <em key={i}>{renderInline(node.c)}</em>;
      case "code":
        return (
          <code key={i} className="rounded bg-surface px-1.5 py-0.5 text-[0.9em] text-gold">
            {node.v}
          </code>
        );
      case "link": {
        const cls = "text-gold underline underline-offset-2 hover:opacity-80";
        const own = /^https:\/\/astrolife\.cl(\/.*)?$/.exec(node.href);
        const internal = own ? (own[1] ?? "/") : node.href.startsWith("/") ? node.href : null;
        return internal ? (
          <Link key={i} href={internal} className={cls}>{renderInline(node.c)}</Link>
        ) : (
          <a key={i} href={node.href} className={cls} rel="noopener noreferrer">{renderInline(node.c)}</a>
        );
      }
    }
  });
}

export function GuiaBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[16px] leading-[1.75] text-ink">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return (
              <h2 key={i} id={b.id} className="font-display mb-3 mt-10 scroll-mt-20 text-[1.5rem] font-bold leading-tight text-ink">
                {renderInline(b.c)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={b.id} className="font-display mb-2 mt-8 scroll-mt-20 text-[1.2rem] font-semibold leading-snug text-gold">
                {renderInline(b.c)}
              </h3>
            );
          case "h4":
            return (
              <h4 key={i} id={b.id} className="mb-2 mt-6 scroll-mt-20 text-[1rem] font-semibold text-ink">
                {renderInline(b.c)}
              </h4>
            );
          case "p":
            return <p key={i} className="mb-5">{renderInline(b.c)}</p>;
          case "ul":
            return (
              <ul key={i} className="mb-5 list-disc space-y-2 pl-5 marker:text-gold">
                {b.items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="mb-5 list-decimal space-y-2 pl-5 marker:text-gold">
                {b.items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={i} className="mb-5 border-l-2 border-gold pl-4 italic text-ink-muted">
                {b.c.map((p, j) => <p key={j} className={j ? "mt-3" : ""}>{renderInline(p)}</p>)}
              </blockquote>
            );
          case "hr":
            return <hr key={i} className="my-8 border-line" />;
        }
      })}
    </div>
  );
}
