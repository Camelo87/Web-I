import { sumarIngredientes } from "@/lib/cantidades";
import { esquemaPedidoLista } from "@/lib/esquemas";
import { obtenerReceta } from "@/lib/recetas";
import { detallesZod, errorJson } from "@/lib/respuestas";

/**
 * POST /api/lista-compra
 * Cuerpo: { items: [{ slug: "tortilla-de-patatas", raciones: 2 }, …] }
 *
 * Calcula la lista de la compra: escala cada receta a sus raciones y suma
 * los ingredientes repetidos. No guarda nada (la lista vive en el
 * localStorage del navegador); por eso es POST y no GET: el pedido va en el
 * cuerpo, que puede ser largo, y no tiene sentido cachearlo por URL.
 *
 * 200 → { recetas: [{ slug, nombre, raciones }], lineas: LineaCompra[] }
 * 400 → el cuerpo no es JSON válido
 * 415 → no viene con Content-Type: application/json
 * 422 → JSON válido pero que no cumple el esquema, o con slugs que no existen
 *       (detalles.desconocidas trae cuáles, para que el cliente los quite)
 */
export async function POST(request: Request) {
  const tipo = request.headers.get("content-type") ?? "";
  if (!tipo.includes("application/json")) {
    return errorJson(415, "El cuerpo debe ser JSON (Content-Type: application/json)");
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return errorJson(400, "El cuerpo no es un JSON válido");
  }

  const pedido = esquemaPedidoLista.safeParse(cuerpo);
  if (!pedido.success) {
    return errorJson(422, "El pedido no es válido", detallesZod(pedido.error));
  }

  const encontradas = await Promise.all(
    pedido.data.items.map(async ({ slug, raciones }) => ({ slug, raciones, receta: await obtenerReceta(slug) })),
  );
  const desconocidas = encontradas.filter((e) => !e.receta).map((e) => e.slug);
  if (desconocidas.length > 0) {
    return errorJson(422, "Hay recetas que no existen", { desconocidas });
  }

  const pedidos = encontradas.map(({ receta, raciones }) => ({ receta: receta!, raciones }));
  return Response.json({
    recetas: pedidos.map(({ receta, raciones }) => ({ slug: receta.slug, nombre: receta.nombre, raciones })),
    lineas: sumarIngredientes(pedidos),
  });
}
