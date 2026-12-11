"use client";

// 'use client': hay que reaccionar a cada tecla. Llama a mi propio Route
// Handler GET /api/recetas?q=… desde el navegador.
// Las recetas destacadas de la portada, en cambio, las pinta el servidor.

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import type { ResumenReceta } from "@/lib/tipos";

type Resultado =
  | { q: string; tipo: "ok"; recetas: ResumenReceta[] }
  | { q: string; tipo: "error"; mensaje: string };

const ESPERA_MS = 250;

export default function Buscador() {
  const id = useId();
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const q = texto.trim();

  useEffect(() => {
    if (!q) return;
    const control = new AbortController();
    // Espero a que deje de escribir: «tortilla» son 8 teclas, no 8 peticiones.
    const temporizador = setTimeout(async () => {
      try {
        const res = await fetch(`/api/recetas?q=${encodeURIComponent(q)}`, { signal: control.signal });
        const cuerpo = await res.json();
        if (!res.ok) throw new Error(cuerpo.error ?? `Error ${res.status}`);
        setResultado({ q, tipo: "ok", recetas: cuerpo.recetas });
      } catch (error) {
        if (control.signal.aborted) return; // la búsqueda cambió: no es un error
        setResultado({ q, tipo: "error", mensaje: error instanceof Error ? error.message : "Error desconocido" });
      }
    }, ESPERA_MS);
    return () => {
      clearTimeout(temporizador);
      control.abort();
    };
  }, [q]);

  // El estado de «buscando» se deduce: hay texto y el último resultado es de
  // otra búsqueda. Así no hace falta un setState extra dentro del efecto.
  const buscando = q !== "" && resultado?.q !== q;

  return (
    <search className="rounded-ficha border-2 border-tinta bg-papel p-5 shadow-ficha dark:border-noche-borde dark:bg-noche-alta dark:shadow-ficha-noche">
      <label htmlFor={id} className="font-display text-xl font-semibold">
        ¿Qué tienes en la nevera?
      </label>
      <input
        id={id}
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="huevos, tomate, lentejas…"
        maxLength={50}
        autoComplete="off"
        className="mt-3 min-h-11 w-full rounded-ficha border-2 border-tinta bg-papel px-3 placeholder:text-tinta-suave dark:border-noche-borde dark:bg-noche dark:placeholder:text-hueso-suave"
      />
      <div aria-live="polite" className="mt-3 min-h-6">
        {!q ? null : buscando ? (
          <p className="text-tinta-suave dark:text-hueso-suave">Buscando…</p>
        ) : resultado?.tipo === "error" ? (
          <p role="alert">No he podido buscar: {resultado.mensaje}</p>
        ) : resultado?.recetas.length === 0 ? (
          <p>Nada con «{q}». Prueba con otro ingrediente.</p>
        ) : (
          <ul className="grid gap-1">
            {resultado?.recetas.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/recetas/${r.slug}`}
                  className="flex min-h-11 items-center gap-2 rounded-ficha px-2 font-semibold hover:bg-papel-hondo dark:hover:bg-noche"
                >
                  <span aria-hidden="true">{r.emoji}</span> {r.nombre}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </search>
  );
}
