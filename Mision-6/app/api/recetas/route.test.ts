import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as getDetalle } from "./[slug]/route";
import { GET } from "./route";

const buscar = (consulta: string) => GET(new NextRequest(`http://localhost/api/recetas${consulta}`));

describe("GET /api/recetas", () => {
  it("200 con las recetas que coinciden, sin ingredientes ni pasos", async () => {
    const res = await buscar("?q=lentejas");
    expect(res.status).toBe(200);
    const { total, recetas } = await res.json();
    expect(total).toBe(1);
    expect(recetas[0]).toMatchObject({ slug: "lentejas-con-verduras" });
    expect(recetas[0]).not.toHaveProperty("ingredientes");
  });

  it("200 con lista vacía cuando no hay resultados (no es un error)", async () => {
    const res = await buscar("?q=caviar");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 0, recetas: [] });
  });

  it("400 si la categoría no existe", async () => {
    const res = await buscar("?categoria=sopas");
    expect(res.status).toBe(400);
    expect((await res.json()).detalles).toHaveProperty("categoria");
  });

  it("un parámetro vacío cuenta como «sin filtro»", async () => {
    const todas = await (await buscar("")).json();
    const vacia = await (await buscar("?q=&categoria=")).json();
    expect(vacia.total).toBe(todas.total);
  });
});

describe("GET /api/recetas/[slug]", () => {
  const contexto = (slug: string) => ({ params: Promise.resolve({ slug }) });

  it("200 con la receta completa", async () => {
    const res = await getDetalle(new Request("http://localhost"), contexto("gazpacho-andaluz"));
    expect(res.status).toBe(200);
    expect((await res.json()).ingredientes.length).toBeGreaterThan(0);
  });

  it("404 si no existe", async () => {
    const res = await getDetalle(new Request("http://localhost"), contexto("paella-de-chorizo"));
    expect(res.status).toBe(404);
  });
});
