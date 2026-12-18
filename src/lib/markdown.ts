export type Inline =
  | { t: "text"; v: string }
  | { t: "strong" | "em"; c: Inline[] }
  | { t: "code"; v: string }
  | { t: "link"; href: string; c: Inline[] };

export type Block =
  | { t: "h2" | "h3" | "h4"; id: string; c: Inline[] }
  | { t: "p"; c: Inline[] }
  | { t: "ul" | "ol"; items: Inline[][] }
  | { t: "quote"; c: Inline[][] }
  | { t: "hr" };

const INLINE =
  /\*\*(.+?)\*\*|\*([^\s*](?:[^*]*?[^\s*])?)\*|(?<![\w])_([^\s_](?:[^_]*?[^\s_])?)_(?![\w])|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/;

function isSafeHref(href: string): boolean {
  if (href.startsWith("//")) return false;
  return /^(\/|#|https?:\/\/|mailto:)/i.test(href);
}

function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let rest = src;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) {
      out.push({ t: "text", v: rest });
      break;
    }
    if (m.index > 0) out.push({ t: "text", v: rest.slice(0, m.index) });
    if (m[1] !== undefined) out.push({ t: "strong", c: parseInline(m[1]) });
    else if (m[2] !== undefined) out.push({ t: "em", c: parseInline(m[2]) });
    else if (m[3] !== undefined) out.push({ t: "em", c: parseInline(m[3]) });
    else if (m[4] !== undefined) out.push({ t: "code", v: m[4] });
    else if (isSafeHref(m[6])) out.push({ t: "link", href: m[6], c: parseInline(m[5]) });
    else out.push({ t: "text", v: m[5] });
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

function plain(inlines: Inline[]): string {
  return inlines
    .map((i) => (i.t === "text" || i.t === "code" ? i.v : plain(i.c)))
    .join("");
}

function slugify(text: string): string {
  return (
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "seccion"
  );
}

function unsupported(file: string, lineNo: number, what: string): never {
  throw new Error(`[guias] ${file}:${lineNo} usa ${what}, que el renderizador no soporta.`);
}

export function parseMarkdown(body: string, opts: { title: string; file: string }): Block[] {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  const usedIds = new Map<string, number>();

  let para: string[] = [];
  let list: { t: "ul" | "ol"; items: string[] } | null = null;
  let quote: string[] | null = null;

  function flushPara() {
    if (para.length) blocks.push({ t: "p", c: parseInline(para.join(" ")) });
    para = [];
  }
  function flushList() {
    if (list) blocks.push({ t: list.t, items: list.items.map(parseInline) });
    list = null;
  }
  function flushQuote() {
    if (quote) {
      const paras: string[][] = [[]];
      for (const q of quote) {
        if (q === "") paras.push([]);
        else paras[paras.length - 1].push(q);
      }
      blocks.push({
        t: "quote",
        c: paras.filter((p) => p.length).map((p) => parseInline(p.join(" "))),
      });
    }
    quote = null;
  }
  function flushAll() {
    flushPara();
    flushList();
    flushQuote();
  }

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const line = raw.replace(/\s+$/, "");

    if (line.trim() === "") {
      flushAll();
      return;
    }
    if (/^\s*!\[/.test(line)) unsupported(opts.file, lineNo, "imágenes");
    if (/^\s*\|.*\|\s*$/.test(line)) unsupported(opts.file, lineNo, "tablas");
    if (/^\s*<[a-zA-Z!/]/.test(line)) unsupported(opts.file, lineNo, "HTML");

    const h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) {
      flushAll();
      const inlines = parseInline(h[2]);
      const text = plain(inlines);
      const isFirst = blocks.length === 0;
      if (h[1].length === 1 && isFirst && text.trim().toLowerCase() === opts.title.trim().toLowerCase()) {
        return;
      }
      const level = Math.min(Math.max(h[1].length, 2), 4);
      const base = slugify(text);
      const n = (usedIds.get(base) ?? 0) + 1;
      usedIds.set(base, n);
      blocks.push({
        t: `h${level}` as "h2" | "h3" | "h4",
        id: n === 1 ? base : `${base}-${n}`,
        c: inlines,
      });
      return;
    }

    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flushAll();
      blocks.push({ t: "hr" });
      return;
    }

    const q = /^>\s?(.*)$/.exec(line);
    if (q) {
      flushPara();
      flushList();
      (quote ??= []).push(q[1].trim());
      return;
    }

    const ul = /^(\s*)[-*+]\s+(.*)$/.exec(line);
    const ol = /^(\s*)\d+[.)]\s+(.*)$/.exec(line);
    const marker = ul ? { t: "ul" as const, text: ul[2] } : ol ? { t: "ol" as const, text: ol[2] } : null;
    if (marker) {
      flushPara();
      flushQuote();
      if (list && list.t !== marker.t) flushList();
      (list ??= { t: marker.t, items: [] }).items.push(marker.text.trim());
      return;
    }

    if (list && /^\s{2,}\S/.test(line)) {
      list.items[list.items.length - 1] += ` ${line.trim()}`;
      return;
    }

    flushList();
    flushQuote();
    para.push(line.trim());
  });
  flushAll();

  return blocks;
}
