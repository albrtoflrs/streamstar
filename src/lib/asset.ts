/** Ruta a un archivo de /public con el prefijo de GitHub Pages cuando hace falta. */
export function asset(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
