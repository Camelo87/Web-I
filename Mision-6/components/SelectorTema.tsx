"use client";

// 'use client': guarda la elección en localStorage y cambia la clase de
// <html>. Sin JS este selector no se ve (necesita .con-js) y la página sigue
// al sistema gracias al CSS: nadie se queda con un botón que no hace nada.

import { useSyncExternalStore } from "react";
import { CLAVE_TEMA, claseDeTema, TEMAS, type Tema } from "@/lib/tema";

const EVENTO = "la-despensa:tema-cambiado";

function leerTema(): Tema {
  const guardado = localStorage.getItem(CLAVE_TEMA);
  return guardado === "claro" || guardado === "oscuro" ? guardado : "sistema";
}

function suscribirse(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

function elegir(tema: Tema) {
  if (tema === "sistema") localStorage.removeItem(CLAVE_TEMA);
  else localStorage.setItem(CLAVE_TEMA, tema);
  const html = document.documentElement;
  html.classList.remove("tema-claro", "tema-oscuro");
  const clase = claseDeTema(tema);
  if (clase) html.classList.add(clase);
  window.dispatchEvent(new Event(EVENTO));
}

export default function SelectorTema() {
  const actual = useSyncExternalStore(suscribirse, leerTema, () => "sistema" as Tema);

  return (
    <div
      role="group"
      aria-label="Tema"
      className="hidden rounded-full border-2 border-tinta p-0.5 in-[.con-js]:flex dark:border-noche-borde"
    >
      {(Object.keys(TEMAS) as Tema[]).map((tema) => (
        <button
          key={tema}
          type="button"
          aria-pressed={actual === tema}
          onClick={() => elegir(tema)}
          className="min-h-10 rounded-full px-3 text-sm font-semibold aria-pressed:bg-tinta aria-pressed:text-papel dark:aria-pressed:bg-hueso dark:aria-pressed:text-noche"
        >
          {TEMAS[tema]}
        </button>
      ))}
    </div>
  );
}
