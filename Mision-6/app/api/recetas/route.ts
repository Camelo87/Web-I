import type { NextRequest } from "next/server";
import { esquemaFiltro } from "@/lib/esquemas";
import { obtenerRecetas } from "@/lib/recetas";
import { detallesZod, errorJson } from "@/lib/respuestas";

/**
 * GET /api/recetas?q=texto&categoria=postre
 * 200 → { total, recetas: ResumenReceta[] } (lista vacía si no hay resultados:
 *       no encontrar nada no es un error)
 * 400 → parámetros no válidos (categoría que no existe, búsqueda > 50 caracteres)
 *
 * Lo consume el buscador de la portada (components/Buscador.tsx) desde el navegador.
 * Solo exporto GET: cualquier otro método recibe un 405 de Next automáticamente.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const filtro = esquemaFiltro.safeParse({
    // "" y null cuentan como «sin filtro»
    q: params.get("q") || undefined,
    categoria: params.get("categoria") || undefined,
  });
  if (!filtro.success) {
    return errorJson(400, "Parámetros de búsqueda no válidos", detallesZod(filtro.error));
  }

  const recetas = await obtenerRecetas(filtro.data);
  return Response.json({ total: recetas.length, recetas });
}
