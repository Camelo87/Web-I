// Tipos del dominio. Los comparten el servidor (páginas, API) y el cliente
// (escalador de raciones, lista de la compra), por eso no importan nada de
// servidor: un Client Component puede importar este archivo sin problema.

export const CATEGORIAS = {
  desayuno: "Desayuno",
  entrante: "Entrante",
  principal: "Principal",
  postre: "Postre",
} as const;

export type Categoria = keyof typeof CATEGORIAS;

export const DIFICULTADES = { facil: "Fácil", media: "Media", dificil: "Difícil" } as const;
export type Dificultad = keyof typeof DIFICULTADES;

/**
 * Un ingrediente con la cantidad separada de la unidad para poder escalarla.
 * En la M4 la cantidad era un texto libre ("4 medianas") y no se podía
 * multiplicar; aquí `cantidad: null` significa «al gusto».
 */
export type Ingrediente = {
  nombre: string;
  cantidad: number | null;
  /** "g", "ml", "cucharadas"… o "" para cosas que se cuentan (2 huevos). */
  unidad: string;
};

export type Receta = {
  slug: string;
  nombre: string;
  emoji: string;
  categoria: Categoria;
  dificultad: Dificultad;
  raciones: number;
  minutos: number;
  vegetariana: boolean;
  autor: string;
  resumen: string;
  ingredientes: Ingrediente[];
  pasos: string[];
};

/** Lo que devuelve el listado: la receta sin ingredientes ni pasos. */
export type ResumenReceta = Omit<Receta, "ingredientes" | "pasos">;

/** Una línea de la lista de la compra: un ingrediente sumado de varias recetas. */
export type LineaCompra = Ingrediente & { recetas: string[] };
