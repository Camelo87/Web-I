import { describe, expect, it } from "vitest";
import { POST } from "./route";

// Llamo al Route Handler como lo llamaría Next: con un Request de verdad.
// Compruebo el código de estado y el cuerpo, no cómo está hecho por dentro.
const pedir = (cuerpo: string, tipo = "application/json") =>
  POST(new Request("http://localhost/api/lista-compra", { method: "POST", headers: { "Content-Type": tipo }, body: cuerpo }));

describe("POST /api/lista-compra", () => {
  it("200: escala cada receta y suma los ingredientes repetidos", async () => {
    const res = await pedir(
      JSON.stringify({
        items: [
          { slug: "tortilla-de-patatas", raciones: 2 }, // 3 huevos, 100 ml de aceite
          { slug: "salmorejo-cordobes", raciones: 4 }, // 2 huevos, 120 ml de aceite
        ],
      }),
    );
    expect(res.status).toBe(200);
    const { recetas, lineas } = await res.json();
    expect(recetas).toEqual([
      { slug: "tortilla-de-patatas", nombre: "Tortilla de patatas", raciones: 2 },
      { slug: "salmorejo-cordobes", nombre: "Salmorejo cordobés", raciones: 4 },
    ]);
    expect(lineas).toContainEqual(expect.objectContaining({ nombre: "Huevos", cantidad: 5 }));
    expect(lineas).toContainEqual(expect.objectContaining({ nombre: "Aceite de oliva", cantidad: 220, unidad: "ml" }));
  });

  it("415 si no viene como JSON", async () => {
    const res = await pedir("items=tortilla", "application/x-www-form-urlencoded");
    expect(res.status).toBe(415);
  });

  it("400 si el JSON está roto", async () => {
    const res = await pedir('{"items": [');
    expect(res.status).toBe(400);
    expect(await res.json()).toHaveProperty("error");
  });

  it("422 con el campo exacto que falla", async () => {
    const res = await pedir(JSON.stringify({ items: [{ slug: "tortilla-de-patatas", raciones: 0 }] }));
    expect(res.status).toBe(422);
    expect((await res.json()).detalles).toEqual({ "items.0.raciones": ["Al menos 1 ración"] });
  });

  it("422 si la lista está vacía o repite una receta", async () => {
    expect((await pedir(JSON.stringify({ items: [] }))).status).toBe(422);
    const repetida = { slug: "tortilla-de-patatas", raciones: 2 };
    expect((await pedir(JSON.stringify({ items: [repetida, repetida] }))).status).toBe(422);
  });

  it("422 diciendo qué recetas no existen, para que el cliente las quite", async () => {
    const res = await pedir(
      JSON.stringify({
        items: [
          { slug: "tortilla-de-patatas", raciones: 2 },
          { slug: "receta-borrada", raciones: 1 },
        ],
      }),
    );
    expect(res.status).toBe(422);
    expect((await res.json()).detalles).toEqual({ desconocidas: ["receta-borrada"] });
  });
});
