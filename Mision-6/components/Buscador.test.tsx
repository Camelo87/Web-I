// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Buscador from "./Buscador";

function simularApi(estado: number, cuerpo: unknown) {
  const fetch = vi.fn(async () => Response.json(cuerpo, { status: estado }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

const tortilla = { slug: "tortilla-de-patatas", nombre: "Tortilla de patatas", emoji: "🥔" };

describe("<Buscador />", () => {
  it("espera a que el usuario deje de escribir y hace una sola petición", async () => {
    const fetch = simularApi(200, { total: 1, recetas: [tortilla] });
    render(<Buscador />);

    await userEvent.type(screen.getByRole("searchbox"), "huevo");

    expect(await screen.findByRole("link", { name: /Tortilla de patatas/ })).toHaveAttribute(
      "href",
      "/recetas/tortilla-de-patatas",
    );
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("/api/recetas?q=huevo", expect.anything());
  });

  it("dice que no hay nada cuando el API devuelve una lista vacía", async () => {
    simularApi(200, { total: 0, recetas: [] });
    render(<Buscador />);
    await userEvent.type(screen.getByRole("searchbox"), "caviar");
    expect(await screen.findByText("Nada con «caviar». Prueba con otro ingrediente.")).toBeInTheDocument();
  });

  it("enseña el error del API en vez de quedarse cargando", async () => {
    simularApi(400, { error: "Parámetros de búsqueda no válidos" });
    render(<Buscador />);
    await userEvent.type(screen.getByRole("searchbox"), "x");
    expect(await screen.findByRole("alert")).toHaveTextContent("Parámetros de búsqueda no válidos");
  });
});
