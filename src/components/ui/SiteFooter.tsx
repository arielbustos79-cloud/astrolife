import Link from "next/link";
import { getGuiasPublicadas } from "@/lib/guias";

export function SiteFooter() {
  const hayGuias = getGuiasPublicadas().length > 0;

  return (
    <footer className="border-t border-line px-5 py-5">
      <p className="mb-2.5 text-center text-[11px] text-ink-muted">© 2026 LongViva SpA</p>
      <div className="flex items-center justify-center gap-1 text-[11px] text-ink-muted">
        {hayGuias && (
          <>
            <Link href="/guias" className="px-2 hover:text-ink">Guías</Link>
            <span>·</span>
          </>
        )}
        <Link href="/sobre" className="px-2 hover:text-ink">Sobre</Link>
        <span>·</span>
        <Link href="/terminos" className="px-2 hover:text-ink">Términos</Link>
        <span>·</span>
        <Link href="/privacidad" className="px-2 hover:text-ink">Privacidad</Link>
        <span>·</span>
        <Link href="/contacto" className="px-2 hover:text-ink">Contacto</Link>
      </div>
    </footer>
  );
}
