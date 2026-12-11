import { describe, expect, it } from "vitest";
import { escalarCantidad, formatearCantidad, sumarIngredientes } from "./cantidades";
import type { Receta } from "./tipos";

describe("escalarCantidad", () => {
  it("escala gramos y mililitros y los redondea de 5 en 5", () => {
    expect(escalarCantidad(800, "g", 4, 1)).toBe(200);
    expect(escalarCantidad(200, "ml", 4, 3)).toBe(150);
    // 150 ml para 4 → 112,5 ml para 3: se redondea a 115, no se queda en 112,5
    expect(escalarCantidad(150, "ml", 4, 3)).toBe(115);
  });

  it("por debajo de 20 g redondea de 1 en 1 para no perder precisión", () => {
    expect(escalarCantidad(30, "ml", 2, 1)).toBe(15);
    expect(escalarCantidad(20, "g", 6, 1)).toBe(3);
  });

  it("lo que se cuenta se redondea a cuartos y nunca baja de ¼", () => {
    expect(escalarCantidad(6, "", 4, 1)).toBe(1.5);
    // 1 cebolla para 4 personas → para 1 sería 0,25: cuarto de cebolla
    expect(escalarCantidad(1, "", 4, 1)).toBe(0.25);
    // 1 diente para 10 → 0,1 para 1: redondeado a cuartos daría 0 y el
    // ingrediente desaparecería de la receta. Se queda en ¼.
    expect(escalarCantidad(1, "dientes", 10, 1)).toBe(0.25);
  });

  it("los gramos tampoco bajan a 0", () => {
    // 20 g para 50 → 0,4 g para 1: como mínimo 1 g
    expect(escalarCantidad(20, "g", 50, 1)).toBe(1);
  });

  it("deja «al gusto» como está", () => {
    expect(escalarCantidad(null, "", 4, 10)).toBeNull();
  });

  it("rechaza raciones que no tienen sentido", () => {
    expect(() => escalarCantidad(100, "g", 4, 0)).toThrow(RangeError);
    expect(() => escalarCantidad(100, "g", 4, -2)).toThrow(RangeError);
    expect(() => escalarCantidad(100, "g", 4, 1.5)).toThrow(RangeError);
    expect(() => escalarCantidad(100, "g", 0, 2)).toThrow(RangeError);
  });
});

describe("formatearCantidad", () => {
  it.each([
    [1.5, "", "1 ½"],
    [0.25, "", "¼"],
    [3, "", "3"],
    [1000, "g", "1 kg"],
    [1250, "ml", "1,25 l"],
    [750, "g", "750 g"],
    [2, "dientes", "2 dientes"],
    [1, "dientes", "1 diente"],
    [0.5, "cucharaditas", "½ cucharadita"],
    [null, "", "al gusto"],
  ])("%s %s → «%s»", (cantidad, unidad, esperado) => {
    expect(formatearCantidad(cantidad, unidad)).toBe(esperado);
  });
});

describe("sumarIngredientes", () => {
  const receta = (nombre: string, raciones: number, ingredientes: Receta["ingredientes"]): Receta => ({
    slug: nombre.toLowerCase(),
    nombre,
    emoji: "",
    categoria: "principal",
    dificultad: "facil",
    raciones,
    minutos: 10,
    vegetariana: true,
    autor: "test",
    resumen: "",
    ingredientes,
    pasos: [],
  });

  const tortilla = receta("Tortilla", 4, [
    { nombre: "Huevos", cantidad: 6, unidad: "" },
    { nombre: "Aceite de oliva", cantidad: 200, unidad: "ml" },
    { nombre: "Sal", cantidad: null, unidad: "" },
  ]);
  const ensalada = receta("Ensalada", 2, [
    { nombre: "huevos", cantidad: 2, unidad: "" },
    { nombre: "Aceite de Oliva", cantidad: 30, unidad: "ml" },
    { nombre: "Aceite de oliva", cantidad: 1, unidad: "cucharadas" },
    { nombre: "Sal", cantidad: 2, unidad: "" },
  ]);

  it("suma el mismo ingrediente de varias recetas ya escalado a sus raciones", () => {
    const lista = sumarIngredientes([
      { receta: tortilla, raciones: 2 }, // 3 huevos, 100 ml
      { receta: ensalada, raciones: 4 }, // 4 huevos, 60 ml
    ]);
    const huevos = lista.find((l) => l.nombre === "Huevos");
    expect(huevos).toMatchObject({ cantidad: 7, recetas: ["Tortilla", "Ensalada"] });
    expect(lista.find((l) => l.unidad === "ml")?.cantidad).toBe(160);
  });

  it("no mezcla unidades distintas aunque el nombre coincida", () => {
    const lista = sumarIngredientes([{ receta: ensalada, raciones: 2 }]);
    const aceites = lista.filter((l) => l.nombre.toLowerCase().startsWith("aceite"));
    expect(aceites.map((a) => `${a.cantidad} ${a.unidad}`).sort()).toEqual(["1 cucharadas", "30 ml"]);
  });

  it("«al gusto» más una cantidad medible se queda con la cantidad", () => {
    const lista = sumarIngredientes([
      { receta: tortilla, raciones: 4 },
      { receta: ensalada, raciones: 2 },
    ]);
    expect(lista.find((l) => l.nombre === "Sal")?.cantidad).toBe(2);
  });

  it("devuelve la lista ordenada alfabéticamente y vacía si no hay pedidos", () => {
    const nombres = sumarIngredientes([{ receta: tortilla, raciones: 4 }]).map((l) => l.nombre);
    expect(nombres).toEqual(["Aceite de oliva", "Huevos", "Sal"]);
    expect(sumarIngredientes([])).toEqual([]);
  });
});
