import type { z } from "zod";

// Todas las respuestas de error del API tienen la misma forma:
// { error: "mensaje para personas", detalles?: { campo: ["problema"] } }
// Así el cliente siempre sabe dónde mirar.

export function errorJson(estado: number, error: string, detalles?: unknown, cabeceras?: HeadersInit) {
  return Response.json(detalles === undefined ? { error } : { error, detalles }, {
    status: estado,
    headers: cabeceras,
  });
}

/** Los problemas de Zod agrupados por ruta: { "items.0.raciones": ["Al menos 1 ración"] }. */
export function detallesZod(error: z.ZodError): Record<string, string[]> {
  const detalles: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const ruta = issue.path.join(".") || "(raíz)";
    (detalles[ruta] ??= []).push(issue.message);
  }
  return detalles;
}
