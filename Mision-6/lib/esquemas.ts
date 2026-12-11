import { z } from "zod";
import { CATEGORIAS, type Categoria } from "./tipos";

// Validación de lo que entra por el API (y por la URL de /recetas).
// Como en la M4, Zod es la única fuente de verdad: si algo no pasa por aquí,
// no llega a la lógica.

const categorias = Object.keys(CATEGORIAS) as [Categoria, ...Categoria[]];

export const esquemaFiltro = z.object({
  q: z.string().trim().max(50, "La búsqueda es demasiado larga").optional(),
  categoria: z.enum(categorias, { error: "Categoría desconocida" }).optional(),
});

export type Filtro = z.infer<typeof esquemaFiltro>;

export const esquemaSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug no válido");

export const esquemaPedidoLista = z.object({
  items: z
    .array(
      z.object({
        slug: esquemaSlug,
        raciones: z
          .number({ error: "Las raciones deben ser un número" })
          .int("Sin decimales")
          .min(1, "Al menos 1 ración")
          .max(50, "Como mucho 50 raciones"),
      }),
      { error: "items debe ser una lista" },
    )
    .min(1, "La lista está vacía")
    .max(30, "Como mucho 30 recetas")
    .refine((items) => new Set(items.map((i) => i.slug)).size === items.length, {
      error: "Hay recetas repetidas: junta sus raciones en una sola línea",
    }),
});

export type PedidoLista = z.infer<typeof esquemaPedidoLista>;
