"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * GitHub Pages sirve 404.html para /stream/<slug>/ que aún no tiene página estática.
 * Si el enlace es de un stream, lo abrimos en la ficha dinámica.
 */
export function StreamRedirect() {
  const router = useRouter();
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const path = window.location.pathname.slice(base.length);
    const match = path.match(/^\/stream\/([a-z0-9-]{3,80})\/?$/);
    if (match) router.replace(`/ver/?s=${match[1]}`);
  }, [router]);
  return null;
}
