import type { Ingrediente, LineaCompra, Receta } from "./tipos";
import { normalizar } from "./texto";

// Lógica pura (sin React ni Next): la usan el escalador de raciones (cliente)
// y el Route Handler de la lista de la compra (servidor). Por eso está aquí y
// no dentro de un componente, y por eso es lo primero que tiene tests.

const UNIDADES_DE_PESO = new Set(["g", "ml"]);

/**
 * Multiplica una cantidad por (raciones / racionesBase) y la redondea a algo
 * que se pueda medir en una cocina:
 * - gramos y mililitros: de 5 en 5 (de 1 en 1 por debajo de 20),
 * - lo que se cuenta (huevos, dientes, cucharaditas): a cuartos, y nunca
 *   menos de ¼ (un huevo no desaparece por hacer 1 ración en vez de 4).
 * `null` («al gusto») se queda como está.
 */
export function escalarCantidad(
  cantidad: number | null,
  unidad: string,
  racionesBase: number,
  raciones: number,
): number | null {
  if (!Number.isInteger(racionesBase) || racionesBase < 1) {
    throw new RangeError(`Raciones base no válidas: ${racionesBase}`);
  }
  if (!Number.isInteger(raciones) || raciones < 1) {
    throw new RangeError(`Raciones no válidas: ${raciones}`);
  }
  if (cantidad === null) return null;

  const exacta = (cantidad * raciones) / racionesBase;
  if (UNIDADES_DE_PESO.has(unidad)) {
    const paso = exacta < 20 ? 1 : 5;
    return Math.max(paso, Math.round(exacta / paso) * paso);
  }
  return Math.max(0.25, Math.round(exacta * 4) / 4);
}

export function escalarIngredientes(
  ingredientes: Ingrediente[],
  racionesBase: number,
  raciones: number,
): Ingrediente[] {
  return ingredientes.map((ing) => ({
    ...ing,
    cantidad: escalarCantidad(ing.cantidad, ing.unidad, racionesBase, raciones),
  }));
}

const FRACCIONES: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });

/**
 * Cantidad + unidad listas para leer: "1 ½", "750 g", "1,2 kg", "2 dientes",
 * "al gusto". A partir de 1000 g / 1000 ml pasa a kg / l.
 */
export function formatearCantidad(cantidad: number | null, unidad: string): string {
  if (cantidad === null) return "al gusto";

  if (UNIDADES_DE_PESO.has(unidad)) {
    if (cantidad >= 1000) {
      return `${numero.format(cantidad / 1000)} ${unidad === "g" ? "kg" : "l"}`;
    }
    return `${numero.format(cantidad)} ${unidad}`;
  }

  const entera = Math.floor(cantidad);
  const resto = cantidad - entera;
  const texto = FRACCIONES[resto]
    ? entera === 0
      ? FRACCIONES[resto]
      : `${entera} ${FRACCIONES[resto]}`
    : numero.format(cantidad);
  if (!unidad) return texto;
  // "1 dientes" → "1 diente", "½ cucharaditas" → "½ cucharadita"
  const enSingular = cantidad <= 1 && unidad.endsWith("s") ? unidad.slice(0, -1) : unidad;
  return `${texto} ${enSingular}`;
}

/**
 * Junta los ingredientes de varias recetas (ya escaladas a sus raciones) en
 * una lista de la compra. Dos ingredientes son el mismo si coinciden nombre
 * (sin mayúsculas ni tildes) y unidad: "Ajo · dientes" no se suma con
 * "Ajo · g", porque no se pueden sumar peras con manzanas.
 */
export function sumarIngredientes(
  pedidos: { receta: Receta; raciones: number }[],
): LineaCompra[] {
  const lineas = new Map<string, LineaCompra>();

  for (const { receta, raciones } of pedidos) {
    for (const ing of escalarIngredientes(receta.ingredientes, receta.raciones, raciones)) {
      const clave = `${normalizar(ing.nombre)}|${ing.unidad}`;
      const linea = lineas.get(clave);
      if (!linea) {
        lineas.set(clave, { ...ing, recetas: [receta.nombre] });
        continue;
      }
      // «Al gusto» + 200 ml = 200 ml: lo que se puede medir manda.
      if (ing.cantidad !== null) linea.cantidad = (linea.cantidad ?? 0) + ing.cantidad;
      if (!linea.recetas.includes(receta.nombre)) linea.recetas.push(receta.nombre);
    }
  }

  return [...lineas.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}
