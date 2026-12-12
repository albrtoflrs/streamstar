import Link from "next/link";
import type { ReactNode } from "react";
import { legal } from "@/lib/legal";

const pages = [
  { href: "/terminos", label: "Términos de uso" },
  { href: "/normas", label: "Normas de la comunidad" },
  { href: "/privacidad", label: "Privacidad" },
  { href: "/cookies", label: "Cookies" },
  { href: "/aviso-legal", label: "Aviso legal" },
];

/** Marco común de las páginas legales: título, fecha de actualización y enlaces entre ellas. */
export function LegalPage({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <article className="ss-container ss-legal">
      <h1 className="ss-h1">{title}</h1>
      <p className="ss-legal__meta">
        Última actualización: {legal.updated} · versión {legal.version}
      </p>
      {intro}
      {children}
      <nav aria-label="Textos legales" className="ss-legal__nav">
        {pages.map((p) => (
          <Link key={p.href} href={p.href}>
            {p.label}
          </Link>
        ))}
      </nav>
    </article>
  );
}

/** Tabla con scroll horizontal en móvil. */
export function LegalTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="ss-legal__table-wrap">
      <table className={className}>{children}</table>
    </div>
  );
}

export function Mail() {
  return <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>;
}
