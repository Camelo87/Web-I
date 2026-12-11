import { z } from "zod";

// Cliente de TheMealDB (el API de la M2), sin nada de Next: se puede probar
// con Vitest cambiando fetch por un doble. Las funciones con caché que usan
// las páginas están en lib/mundo.ts.

export const MEALDB_URL = process.env.MEALDB_URL ?? "https://www.themealdb.com/api/json/v1/1";

/** Las cocinas que enseño, con su nombre en TheMealDB y en castellano. */
export const ZONAS = {
  Spanish: "España",
  Italian: "Italia",
  Mexican: "México",
  Japanese: "Japón",
  Indian: "India",
  Moroccan: "Marruecos",
  Greek: "Grecia",
} as const;

export type Zona = keyof typeof ZONAS;

export function esZona(valor: unknown): valor is Zona {
  return typeof valor === "string" && Object.hasOwn(ZONAS, valor);
}

/** Los id de TheMealDB son números ("52982"). Cualquier otra cosa es un 404 sin preguntar al API. */
export function esIdValido(id: string): boolean {
  return /^\d{1,7}$/.test(id);
}

export type PlatoResumen = { id: string; nombre: string; foto: string };

export type Plato = PlatoResumen & {
  categoria: string;
  zona: string;
  instrucciones: string[];
  ingredientes: { nombre: string; medida: string }[];
  video: string | null;
};

// TheMealDB contesta { meals: null } cuando no encuentra nada.
const esquemaListado = z.object({
  meals: z.array(z.object({ idMeal: z.string(), strMeal: z.string(), strMealThumb: z.url() })).nullable(),
});

// looseObject: deja pasar strIngredient1…20 y strMeasure1…20 sin listarlos uno a uno.
const esquemaPlato = z.looseObject({
  idMeal: z.string(),
  strMeal: z.string(),
  strCategory: z.string().nullable(),
  strArea: z.string().nullable(),
  strInstructions: z.string().nullable(),
  strMealThumb: z.url(),
  strYoutube: z.string().nullable().optional(),
});

const esquemaDetalle = z.object({ meals: z.array(esquemaPlato).nullable() });

/**
 * GET a TheMealDB. Lanza un Error si la red falla, si el API no responde 2xx
 * o si el JSON no tiene la forma esperada: eso lo recoge app/mundo/error.tsx.
 */
export async function pedirMealDb(ruta: string, opciones?: RequestInit): Promise<unknown> {
  const res = await fetch(`${MEALDB_URL}/${ruta}`, opciones);
  if (!res.ok) throw new Error(`TheMealDB respondió ${res.status}`);
  return res.json();
}

export function aListado(datos: unknown): PlatoResumen[] {
  const { meals } = esquemaListado.parse(datos);
  return (meals ?? []).map((m) => ({ id: m.idMeal, nombre: m.strMeal, foto: m.strMealThumb }));
}

/** `null` si TheMealDB no conoce ese id (meals: null). */
export function aPlato(datos: unknown): Plato | null {
  const { meals } = esquemaDetalle.parse(datos);
  const m = meals?.[0];
  if (!m) return null;

  const ingredientes: Plato["ingredientes"] = [];
  for (let i = 1; i <= 20; i++) {
    const nombre = String(m[`strIngredient${i}`] ?? "").trim();
    // Los huecos vienen como "", " " o null según el plato.
    if (!nombre) continue;
    ingredientes.push({ nombre, medida: String(m[`strMeasure${i}`] ?? "").trim() });
  }

  return {
    id: m.idMeal,
    nombre: m.strMeal,
    foto: m.strMealThumb,
    categoria: m.strCategory ?? "Sin categoría",
    zona: m.strArea ?? "Desconocida",
    instrucciones: (m.strInstructions ?? "")
      .split(/\r?\n/)
      .map((p) => p.replace(/^(step\s*)?\d+[.):]?\s*/i, "").trim())
      .filter((p) => p.length > 0),
    ingredientes,
    video: m.strYoutube ? m.strYoutube : null,
  };
}
