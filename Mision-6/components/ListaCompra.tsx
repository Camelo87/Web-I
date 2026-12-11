"use client";

// 'use client': lee el localStorage (solo existe en el navegador) y llama a
// mi propio Route Handler POST /api/lista-compra cada vez que la lista cambia.

import Link from "next/link";
import { useEffect, useState } from "react";
import { useListaCompra } from "@/hooks/useListaCompra";
import { formatearCantidad } from "@/lib/cantidades";
import { ponerEnLista, quitarDeLista, vaciarLista } from "@/lib/listaLocal";
import type { LineaCompra } from "@/lib/tipos";

type Respuesta = {
  recetas: { slug: string; nombre: string; raciones: number }[];
  lineas: LineaCompra[];
};

type Estado =
  | { tipo: "cargando" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo"; datos: Respuesta };

export default function ListaCompra() {
  const lista = useListaCompra();
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });
  const [compradas, setCompradas] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (lista.length === 0) return;
    // Si la lista cambia antes de que llegue la respuesta anterior, se cancela
    // esa petición: así nunca se pinta una respuesta vieja encima de una nueva
    // (lo mismo que hacía el buscador de la M2).
    const control = new AbortController();
    pedirLista(lista, control.signal)
      .then((resultado) => {
        if (resultado.tipo === "desconocidas") {
          // Recetas que ya no existen (p. ej. un slug viejo en el localStorage):
          // se quitan y el cambio vuelve a lanzar este efecto.
          quitarDeLista(...resultado.slugs);
          return;
        }
        setEstado(resultado);
      })
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setEstado({ tipo: "error", mensaje: error instanceof Error ? error.message : "Error desconocido" });
      });
    return () => control.abort();
  }, [lista]);

  if (lista.length === 0) {
    return (
      <div className="mt-8 max-w-texto">
        <p className="text-lg">Tu lista está vacía.</p>
        <p className="mt-2 text-tinta-suave dark:text-hueso-suave">
          Entra en una receta, elige las raciones y pulsa «Añadir a mi lista».
        </p>
        <Link href="/recetas" className="mt-4 inline-block font-semibold underline underline-offset-2">
          Ir al recetario
        </Link>
      </div>
    );
  }

  if (estado.tipo === "cargando") return <p className="mt-8" role="status">Sumando ingredientes…</p>;

  if (estado.tipo === "error") {
    return (
      <p role="alert" className="mt-8">
        No he podido calcular la lista: {estado.mensaje}
      </p>
    );
  }

  const { recetas, lineas } = estado.datos;
  const alternar = (clave: string) =>
    setCompradas((previas) => {
      const nuevas = new Set(previas);
      if (nuevas.has(clave)) nuevas.delete(clave);
      else nuevas.add(clave);
      return nuevas;
    });

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <section aria-labelledby="titulo-mis-recetas">
        <h2 id="titulo-mis-recetas" className="font-display text-2xl font-semibold">
          Recetas ({recetas.length})
        </h2>
        <ul className="mt-4 grid gap-3">
          {recetas.map((r) => (
            <li key={r.slug} className="rounded-ficha border-2 border-tinta p-3 dark:border-noche-borde">
              <Link href={`/recetas/${r.slug}`} className="font-semibold underline-offset-2 hover:underline">
                {r.nombre}
              </Link>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <label className="flex items-center gap-2">
                  Raciones
                  <select
                    value={r.raciones}
                    onChange={(e) => ponerEnLista(r.slug, Number(e.target.value))}
                    className="min-h-11 rounded-ficha border-2 border-tinta bg-papel px-2 dark:border-noche-borde dark:bg-noche"
                  >
                    {Array.from({ length: Math.max(12, r.raciones) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => quitarDeLista(r.slug)}
                  className="min-h-11 rounded-ficha px-3 font-semibold text-tomate-600 hover:bg-papel-hondo dark:text-tomate-300 dark:hover:bg-noche-alta"
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={vaciarLista}
          className="mt-4 min-h-11 font-semibold underline underline-offset-2"
        >
          Vaciar la lista
        </button>
      </section>

      <section
        aria-labelledby="titulo-ingredientes-lista"
        className="papel-pautado self-start rounded-ficha border-2 border-tinta bg-papel p-6 shadow-ficha dark:border-noche-borde dark:bg-noche-alta dark:shadow-ficha-noche"
      >
        <h2 id="titulo-ingredientes-lista" className="font-display text-2xl font-semibold">
          A comprar ({lineas.length})
        </h2>
        <ul className="mt-3">
          {lineas.map((l) => {
            const clave = `${l.nombre}|${l.unidad}`;
            return (
              <li key={clave} className="py-1">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 has-checked:text-tinta-suave has-checked:line-through dark:has-checked:text-hueso-suave">
                  <input
                    type="checkbox"
                    checked={compradas.has(clave)}
                    onChange={() => alternar(clave)}
                    className="size-5 accent-tomate-600 dark:accent-tomate-300"
                  />
                  <span className="flex-1">
                    {l.nombre}
                    <span className="block text-sm text-tinta-suave dark:text-hueso-suave">
                      {l.recetas.join(" · ")}
                    </span>
                  </span>
                  <span className="text-right font-semibold">{formatearCantidad(l.cantidad, l.unidad)}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

async function pedirLista(
  lista: { slug: string; raciones: number }[],
  signal: AbortSignal,
): Promise<{ tipo: "listo"; datos: Respuesta } | { tipo: "desconocidas"; slugs: string[] }> {
  const res = await fetch("/api/lista-compra", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: lista }),
    signal,
  });
  const cuerpo = await res.json();
  if (res.ok) return { tipo: "listo", datos: cuerpo as Respuesta };
  if (res.status === 422 && Array.isArray(cuerpo?.detalles?.desconocidas)) {
    return { tipo: "desconocidas", slugs: cuerpo.detalles.desconocidas };
  }
  throw new Error(cuerpo?.error ?? `respuesta ${res.status}`);
}
