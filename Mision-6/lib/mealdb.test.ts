import { describe, expect, it, vi } from "vitest";
import { aListado, aPlato, esIdValido, pedirMealDb } from "./mealdb";

const plato = {
  idMeal: "52982",
  strMeal: "Spanish Tortilla",
  strCategory: "Vegetarian",
  strArea: "Spanish",
  strInstructions: "STEP 1\r\nPeel the potatoes.\r\n\r\n2. Fry them slowly.",
  strMealThumb: "https://www.themealdb.com/images/media/meals/x.jpg",
  strYoutube: "",
  strIngredient1: "Potatoes",
  strMeasure1: "800g",
  strIngredient2: " ",
  strMeasure2: " ",
  strIngredient3: null,
  strMeasure3: null,
  strIngredient4: "Eggs",
  strMeasure4: "6",
};

describe("aPlato (respuesta de lookup.php)", () => {
  it("se salta los huecos vacíos o null de strIngredient1…20", () => {
    expect(aPlato({ meals: [plato] })?.ingredientes).toEqual([
      { nombre: "Potatoes", medida: "800g" },
      { nombre: "Eggs", medida: "6" },
    ]);
  });

  it("limpia las líneas en blanco y los «STEP 1» / «2.» de las instrucciones", () => {
    expect(aPlato({ meals: [plato] })?.instrucciones).toEqual(["Peel the potatoes.", "Fry them slowly."]);
  });

  it("un vídeo vacío es null, no un enlace roto", () => {
    expect(aPlato({ meals: [plato] })?.video).toBeNull();
  });

  it("devuelve null cuando TheMealDB no conoce el id (meals: null)", () => {
    expect(aPlato({ meals: null })).toBeNull();
  });

  it("lanza si la respuesta no tiene la forma esperada", () => {
    expect(() => aPlato({ comidas: [] })).toThrow();
  });
});

describe("aListado (respuesta de filter.php)", () => {
  it("una zona sin platos (meals: null) es una lista vacía, no un error", () => {
    expect(aListado({ meals: null })).toEqual([]);
  });
});

describe("pedirMealDb", () => {
  it("lanza un error con el código cuando TheMealDB no responde 2xx", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("caído", { status: 503 })));
    await expect(pedirMealDb("filter.php?a=Spanish")).rejects.toThrow("503");
  });
});

describe("esIdValido", () => {
  it.each([
    ["52982", true],
    ["abc", false],
    ["52982; DROP", false],
    ["", false],
  ])("%s → %s", (id, valido) => {
    expect(esIdValido(id)).toBe(valido);
  });
});
