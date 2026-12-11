"use client";

// Error boundary general: recoge lo que no recogen los error.tsx de cada
// sección. Va dentro del layout raíz, así que la cabecera sigue visible.

import { useEffect } from "react";

export default function ErrorGeneral({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-pagina px-margen py-seccion">
      <h1 className="font-display text-4xl font-semibold italic">Se nos ha quemado algo</h1>
      <p className="mt-4 max-w-texto text-lg text-tinta-suave dark:text-hueso-suave">
        Ha fallado algo al preparar esta página. Puedes intentarlo otra vez.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 inline-flex min-h-11 items-center rounded-ficha bg-tomate-600 px-5 font-semibold text-papel hover:bg-tomate-700 dark:bg-tomate-400 dark:text-noche dark:hover:bg-tomate-300"
      >
        Reintentar
      </button>
    </div>
  );
}
