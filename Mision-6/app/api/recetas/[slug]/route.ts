import { obtenerReceta } from "@/lib/recetas";
import { errorJson } from "@/lib/respuestas";

/**
 * GET /api/recetas/:slug
 * 200 → la receta completa (con ingredientes y pasos)
 * 404 → no hay ninguna receta con ese slug
 *
 * En Next 16 `params` es una promesa: hay que esperarla.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/recetas/[slug]">) {
  const { slug } = await ctx.params;
  const receta = await obtenerReceta(slug);
  if (!receta) {
    return errorJson(404, `No hay ninguna receta con el slug «${slug}»`);
  }
  return Response.json(receta);
}
