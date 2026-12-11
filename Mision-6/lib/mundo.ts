import "server-only";
import { cacheLife } from "next/cache";
import { aListado, aPlato, pedirMealDb, type Zona } from "./mealdb";

// Data fetching en el servidor con caché. 'use cache' guarda el resultado
// (la clave incluye los argumentos: una entrada por zona y por id) y
// cacheLife('hours') lo da por bueno unas horas: TheMealDB casi no cambia y
// así no se le pregunta en cada visita.
// Si pedirMealDb lanza un error, no se guarda nada en caché y el error llega
// al error.tsx más cercano.

export async function obtenerPlatosDeZona(zona: Zona) {
  "use cache";
  cacheLife("hours");
  return aListado(await pedirMealDb(`filter.php?a=${encodeURIComponent(zona)}`));
}

export async function obtenerPlato(id: string) {
  "use cache";
  cacheLife("hours");
  return aPlato(await pedirMealDb(`lookup.php?i=${encodeURIComponent(id)}`));
}
