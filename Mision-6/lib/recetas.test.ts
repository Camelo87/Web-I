import { describe, expect, it } from "vitest";
import { RECETAS } from "./datos";
import { filtrarRecetas, obtenerReceta } from "./recetas";
import type { Categoria } from "./tipos";

const nombres = (q?: string, categoria?: Categoria) =>
  filtrarRecetas(RECETAS, { q, categoria }).map((r) => r.nombre);

describe("filtrarRecetas", () => {
  it("busca sin importar mayúsculas ni tildes", () => {
    expect(nombres("AZUCAR")).toEqual(nombres("azúcar"));
    expect(nombres("azucar")).toContain("Natillas caseras");
  });

  it("encuentra recetas por un ingrediente aunque no salga en el nombre", () => {
    // Las tortitas llevan plátano; nada en su nombre lo dice.
    expect(nombres("platano")).toEqual(["Tortitas de avena"]);
  });

  it("combina categoría y texto", () => {
    expect(nombres("tomate", "entrante")).toEqual(["Salmorejo cordobés", "Gazpacho andaluz"]);
    expect(nombres("tomate", "postre")).toEqual([]);
  });

  it("sin filtro devuelve todas", () => {
    expect(nombres()).toHaveLength(RECETAS.length);
  });
});

describe("obtenerReceta", () => {
  it("devuelve undefined (y no lanza) si el slug no existe", async () => {
    await expect(obtenerReceta("no-existe")).resolves.toBeUndefined();
  });
});
