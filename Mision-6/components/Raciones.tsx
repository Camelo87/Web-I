"use client";

// 'use client': aquí hay estado (cuántas raciones) y eventos (los botones).
// La página de la receta sigue siendo un Server Component: me pasa los
// ingredientes ya cargados como props (datos serializables), y solo esta
// caja se hidrata en el navegador.

import { useState } from "react";
import { useListaCompra } from "@/hooks/useListaCompra";
import { escalarIngredientes, formatearCantidad } from "@/lib/cantidades";
import { ponerEnLista } from "@/lib/listaLocal";
import type { Ingrediente } from "@/lib/tipos";

const MINIMO = 1;
const MAXIMO = 50; // el mismo límite que valida POST /api/lista-compra

type Props = {
  slug: string;
  racionesBase: number;
  ingredientes: Ingrediente[];
};

export default function Raciones({ slug, racionesBase, ingredientes }: Props) {
  const [raciones, setRaciones] = useState(racionesBase);
  const lista = useListaCompra();
  const enLista = lista.find((p) => p.slug === slug);
  const escalados = escalarIngredientes(ingredientes, racionesBase, raciones);

  return (
    <>
      <div className="mt-4 flex items-center gap-3" role="group" aria-label="Raciones">
        <BotonRacion
          etiqueta="Quitar una ración"
          onClick={() => setRaciones((r) => r - 1)}
          disabled={raciones <= MINIMO}
        >
          −
        </BotonRacion>
        <output aria-live="polite" className="min-w-28 text-center font-semibold">
          {raciones} {raciones === 1 ? "ración" : "raciones"}
        </output>
        <BotonRacion
          etiqueta="Añadir una ración"
          onClick={() => setRaciones((r) => r + 1)}
          disabled={raciones >= MAXIMO}
        >
          +
        </BotonRacion>
      </div>

      <ul className="mt-4">
        {escalados.map((ing) => (
          <li key={ing.nombre} className="flex justify-between gap-4 py-1">
            <span>{ing.nombre}</span>
            <span className="text-right font-semibold">{formatearCantidad(ing.cantidad, ing.unidad)}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => ponerEnLista(slug, raciones)}
        disabled={enLista?.raciones === raciones}
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-ficha bg-tomate-600 px-5 font-semibold text-papel hover:bg-tomate-700 disabled:cursor-default disabled:bg-oliva-700 dark:bg-tomate-400 dark:text-noche dark:hover:bg-tomate-300 dark:disabled:bg-oliva-300"
      >
        {!enLista
          ? "Añadir a mi lista"
          : enLista.raciones === raciones
            ? `✓ En tu lista (${raciones} ${raciones === 1 ? "ración" : "raciones"})`
            : `Cambiar a ${raciones} en mi lista`}
      </button>
    </>
  );
}

function BotonRacion({
  etiqueta,
  ...props
}: { etiqueta: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      className="grid size-11 place-items-center rounded-full border-2 border-tinta text-xl font-bold hover:bg-papel-hondo disabled:opacity-40 dark:border-hueso dark:hover:bg-noche"
      {...props}
    />
  );
}
