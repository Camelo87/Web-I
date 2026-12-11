import "server-only";
import { RECETAS } from "./datos";
import type { Filtro } from "./esquemas";
import type { Receta, ResumenReceta } from "./tipos";
import { normalizar } from "./texto";

// Capa de acceso a datos. `server-only` hace que el build falle si algún
// Client Component la importa: así la «base de datos» nunca acaba en el
// bundle del navegador.
//
// Las páginas (Server Components) llaman a estas funciones directamente; NO
// hacen fetch a mi propio /api/recetas, porque sería una petición HTTP del
// servidor a sí mismo. El API es para lo que corre en el navegador.
//
// Son async a propósito: si mañana los datos vienen de una base de datos de
// verdad, las páginas no cambian.

function resumir(receta: Receta): ResumenReceta {
  const { slug, nombre, emoji, categoria, dificultad, raciones, minutos, vegetariana, autor, resumen } = receta;
  return { slug, nombre, emoji, categoria, dificultad, raciones, minutos, vegetariana, autor, resumen };
}

/** Filtra por categoría y por texto (en el nombre, el resumen o los ingredientes). */
export function filtrarRecetas(recetas: Receta[], { q, categoria }: Filtro = {}): Receta[] {
  const buscado = q ? normalizar(q) : "";
  return recetas.filter((r) => {
    if (categoria && r.categoria !== categoria) return false;
    if (!buscado) return true;
    const texto = normalizar([r.nombre, r.resumen, ...r.ingredientes.map((i) => i.nombre)].join(" "));
    return texto.includes(buscado);
  });
}

export async function obtenerRecetas(filtro: Filtro = {}): Promise<ResumenReceta[]> {
  return filtrarRecetas(RECETAS, filtro).map(resumir);
}

/** `undefined` si no existe: quien llama decide si es un 404 o un notFound(). */
export async function obtenerReceta(slug: string): Promise<Receta | undefined> {
  return RECETAS.find((r) => r.slug === slug);
}

export async function obtenerSlugs(): Promise<string[]> {
  return RECETAS.map((r) => r.slug);
}
