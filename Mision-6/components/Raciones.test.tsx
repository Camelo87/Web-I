// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RECETAS } from "@/lib/datos";
import Raciones from "./Raciones";

const tortilla = RECETAS.find((r) => r.slug === "tortilla-de-patatas")!;

function pintar() {
  render(<Raciones slug={tortilla.slug} racionesBase={tortilla.raciones} ingredientes={tortilla.ingredientes} />);
  const cantidad = (ingrediente: string) =>
    within(screen.getByText(ingrediente).closest("li")!).getByText(/./, { selector: "span + span" }).textContent;
  return { usuario: userEvent.setup(), cantidad };
}

describe("<Raciones />", () => {
  it("al subir raciones recalcula las cantidades que ve el usuario", async () => {
    const { usuario, cantidad } = pintar();
    expect(screen.getByText("4 raciones")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Añadir una ración" }));

    expect(screen.getByText("5 raciones")).toBeInTheDocument();
    expect(cantidad("Patatas")).toBe("1 kg"); // 800 g × 5/4
    expect(cantidad("Huevos")).toBe("7 ½"); // 6 × 5/4
    expect(cantidad("Sal")).toBe("al gusto");
  });

  it("no deja bajar de 1 ración", async () => {
    const { usuario, cantidad } = pintar();
    const quitar = screen.getByRole("button", { name: "Quitar una ración" });

    for (let i = 0; i < 5; i++) await usuario.click(quitar); // más clics de los necesarios

    expect(screen.getByText("1 ración")).toBeInTheDocument();
    expect(quitar).toBeDisabled();
    expect(cantidad("Cebolla")).toBe("¼");
  });

  it("guarda la receta con las raciones elegidas en la lista de la compra", async () => {
    const { usuario } = pintar();
    await usuario.click(screen.getByRole("button", { name: "Quitar una ración" }));
    await usuario.click(screen.getByRole("button", { name: "Añadir a mi lista" }));

    expect(JSON.parse(localStorage.getItem("la-despensa:lista")!)).toEqual([
      { slug: "tortilla-de-patatas", raciones: 3 },
    ]);
    expect(screen.getByRole("button", { name: /En tu lista \(3 raciones\)/ })).toBeDisabled();

    // Si cambia las raciones, el botón ofrece actualizar la lista.
    await usuario.click(screen.getByRole("button", { name: "Añadir una ración" }));
    expect(screen.getByRole("button", { name: "Cambiar a 4 en mi lista" })).toBeEnabled();
  });
});
