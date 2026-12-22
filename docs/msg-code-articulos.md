# Brief para Code: sección de artículos /guias (AstroLife)

## Contexto
AstroLife no tiene sección de artículos. Se necesita para AdSense (contenido editorial propio) y SEO. El primer artículo es "Carta natal: qué es y cómo leerla". Ariel lo exporta en Markdown y lo deja en el repo; Code arma la infraestructura.

Stack: Next.js 15 App Router, Vercel. Un push a main deploya a producción.

## Antes de tocar nada
1. Revisa la estructura actual (`src/app`, layout, componentes de header/footer, cómo se arma `sitemap` y `robots`, cómo se definen `metadata` en otras páginas).
2. Reporta qué encontraste y qué vas a crear. Si necesitas una dependencia nueva (MDX, remark, etc.), avísame antes de instalarla. Prefiero cero dependencias si se puede resolver simple.

## Tareas

### 1. Contenido
- Carpeta `content/guias/` con un archivo `.md` por artículo.
- Frontmatter: `title`, `description`, `slug`, `publishedAt`, `updatedAt`, `draft` (boolean).
- Primer archivo: `carta-natal.md`, con `draft: true` hasta que Ariel lo apruebe. Ariel pegará el cuerpo; deja un placeholder.

### 2. Rutas
- `/guias`: índice con lista de artículos publicados (título, descripción, fecha).
- `/guias/[slug]`: página del artículo. 404 si no existe o si `draft: true`.
- `generateStaticParams` para prerender.

### 3. Diseño
- Usa el design system actual: fondo #100A1A, dorado #C8A96E, violeta #7B6FA0, texto #F0EDE8, muted #888880, borde #2A1F3D, superficie #18102A. Playfair Display en títulos, Inter en texto.
- Ancho de lectura ~65-70 caracteres, buen interlineado, legible en móvil (Ariel lo revisa desde el teléfono).
- Header y footer del sitio, igual que en las otras páginas.
- Al final de cada artículo, un bloque CTA a `/carta-natal` ("Calcular mi carta natal").
- Espacio reservado para anuncios: NO insertes código de AdSense ahora. Solo deja el layout sin romperse cuando se agreguen.

### 4. SEO
- `generateMetadata` por artículo: title, description, canonical, Open Graph.
- JSON-LD tipo `Article` (headline, description, datePublished, dateModified, publisher AstroLife). El campo `author`: déjalo como Organization "AstroLife" hasta que Ariel confirme si firma con su nombre. No inventes datos de autor.
- Agrega `/guias` y cada artículo publicado al sitemap. Los `draft` no van.
- Un solo `h1` por página, jerarquía h2/h3 correcta.

### 5. Enlaces internos
- Link a `/guias` en el footer.
- En la landing y en `/carta-natal`, un enlace discreto a la guía solo cuando el artículo esté publicado (que dependa de `draft`, no hardcodeado).

## No tocar
Auth, middleware, RLS, Supabase, Brevo, `/terminos`, `/privacidad`, `ads.txt`, DNS, y los cambios de login/email que ya están pendientes de commit. Si esos cambios siguen sin commitear, no los mezcles en este commit.

## Verificación (con evidencia)
1. `npm run build` pasa sin errores ni warnings nuevos. Pega la salida.
2. Con `draft: true`, `/guias/carta-natal` devuelve 404 y no aparece en `/guias` ni en el sitemap.
3. Con `draft: false` en local, la página renderiza, tiene un solo h1, metadata correcta y JSON-LD válido (pega el JSON generado).
4. Capturas a 390px de ancho y a escritorio de `/guias` y del artículo.
5. Deja `draft: true` en el commit final.

## Entrega
- Commit en una rama aparte o en main sin push; yo decido el push (deploya a producción).
- Reporta: archivos creados/modificados, decisiones tomadas, y qué quedó sin verificar.
