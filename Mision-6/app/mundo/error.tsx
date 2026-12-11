"use client";

// error.tsx tiene que ser Client Component: es un Error Boundary de React y
// el botón «Reintentar» necesita un onClick. Recoge cualquier error de
// /mundo y /mundo/[id] (TheMealDB caído, sin red, JSON inesperado) sin
// tumbar el resto de la app: la cabecera y el layout siguen ahí.

import { useEffect } from "react";

export default function ErrorMundo({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="max-w-texto">
      <p className="font-display text-6xl" aria-hidden="true">
        🌍
      </p>
      <h1 className="mt-4 font-display text-4xl font-semibold italic">El mundo no contesta</h1>
      <p className="mt-4 text-lg text-tinta-suave dark:text-hueso-suave">
        No he podido traer las recetas de TheMealDB. Puede que el servicio esté caído o que no haya conexión. Las
        recetas de la casa siguen funcionando.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-11 items-center rounded-ficha bg-tomate-600 px-5 font-semibold text-papel hover:bg-tomate-700 dark:bg-tomate-400 dark:text-noche dark:hover:bg-tomate-300"
        >
          Reintentar
        </button>
        {/* <a> y no <Link>: dentro de un error boundary es más seguro recargar del todo */}
        <a
          href="/recetas"
          className="inline-flex min-h-11 items-center rounded-ficha border-2 border-tinta px-5 font-semibold dark:border-hueso"
        >
          Ir a las recetas de la casa
        </a>
      </div>
    </div>
  );
}
