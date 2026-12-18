import fs from "node:fs";
import path from "node:path";

const GUIAS_DIR = path.join(process.cwd(), "content", "guias");

export type GuiaMeta = {
  slug: string;
  title: string;
  description: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  draft: boolean;
};

export type Guia = GuiaMeta & { body: string };

function parseFrontmatter(raw: string, file: string): { data: Record<string, string>; body: string } {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error(`[guias] ${file}: falta el frontmatter (--- ... ---).`);

  const data: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const i = line.indexOf(":");
    if (i < 1) throw new Error(`[guias] ${file}: línea de frontmatter inválida: "${line}".`);
    let value = line.slice(i + 1).trim();
    if (value.length >= 2 && /^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[line.slice(0, i).trim()] = value;
  }
  return { data, body: m[2] };
}

function isIsoDate(v: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
}

function toMeta(data: Record<string, string>, file: string): GuiaMeta {
  const need = (key: string): string => {
    if (!data[key]) throw new Error(`[guias] ${file}: falta "${key}" en el frontmatter.`);
    return data[key];
  };

  const slug = need("slug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`[guias] ${file}: slug inválido "${slug}" (solo minúsculas, números y guiones).`);
  }
  if (`${slug}.md` !== file) {
    throw new Error(`[guias] ${file}: el slug "${slug}" debe coincidir con el nombre del archivo.`);
  }

  const publishedAt = need("publishedAt");
  const updatedAt = need("updatedAt");
  if (!isIsoDate(publishedAt) || !isIsoDate(updatedAt)) {
    throw new Error(`[guias] ${file}: publishedAt y updatedAt deben tener formato AAAA-MM-DD.`);
  }
  if (data.draft !== "true" && data.draft !== "false") {
    throw new Error(`[guias] ${file}: draft debe ser true o false.`);
  }

  return {
    slug,
    title: need("title"),
    description: need("description"),
    author: need("author"),
    publishedAt,
    updatedAt,
    draft: data.draft === "true",
  };
}

function leerTodas(): Guia[] {
  if (!fs.existsSync(GUIAS_DIR)) return [];
  return fs
    .readdirSync(GUIAS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const { data, body } = parseFrontmatter(fs.readFileSync(path.join(GUIAS_DIR, file), "utf8"), file);
      return { ...toMeta(data, file), body };
    });
}

export function getGuiasPublicadas(): GuiaMeta[] {
  return leerTodas()
    .filter((g) => !g.draft)
    .map((g) => ({
      slug: g.slug,
      title: g.title,
      description: g.description,
      author: g.author,
      publishedAt: g.publishedAt,
      updatedAt: g.updatedAt,
      draft: g.draft,
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getGuiaPublicada(slug: string): Guia | null {
  return leerTodas().find((g) => !g.draft && g.slug === slug) ?? null;
}

export function formatFechaGuia(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
