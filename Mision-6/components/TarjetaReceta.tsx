import Link from "next/link";
import { CATEGORIAS, DIFICULTADES, type ResumenReceta } from "@/lib/tipos";

// Server Component: no tiene estado ni eventos. Recibe la receta ya cargada.
export default function TarjetaReceta({ receta }: { receta: ResumenReceta }) {
  return (
    <article className="relative flex h-full flex-col rounded-ficha border-2 border-tinta bg-papel p-5 shadow-ficha transition-transform motion-safe:hover:-translate-y-1 dark:border-noche-borde dark:bg-noche-alta dark:shadow-ficha-noche">
      <p className="text-sm font-semibold tracking-wide text-tomate-600 uppercase dark:text-tomate-300">
        {CATEGORIAS[receta.categoria]}
      </p>
      <h3 className="mt-1 font-display text-2xl font-semibold">
        {/* El enlace cubre toda la tarjeta con un pseudo-elemento, sin anidar
            un <a> alrededor de un <article>. */}
        <Link href={`/recetas/${receta.slug}`} className="after:absolute after:inset-0">
          <span aria-hidden="true">{receta.emoji} </span>
          {receta.nombre}
        </Link>
      </h3>
      <p className="mt-2 text-tinta-suave dark:text-hueso-suave">{receta.resumen}</p>
      <DatosReceta receta={receta} className="mt-auto pt-4" />
    </article>
  );
}

export function DatosReceta({ receta, className = "" }: { receta: ResumenReceta; className?: string }) {
  return (
    <dl className={`flex flex-wrap gap-x-4 gap-y-1 text-sm ${className}`}>
      <div className="flex gap-1">
        <dt className="sr-only">Tiempo</dt>
        <dd>⏱ {receta.minutos} min</dd>
      </div>
      <div className="flex gap-1">
        <dt className="sr-only">Raciones</dt>
        <dd>🍽 {receta.raciones} raciones</dd>
      </div>
      <div className="flex gap-1">
        <dt className="sr-only">Dificultad</dt>
        <dd>{DIFICULTADES[receta.dificultad]}</dd>
      </div>
      {receta.vegetariana && (
        <div className="flex gap-1">
          <dt className="sr-only">Dieta</dt>
          <dd className="rounded-full bg-oliva-100 px-2 font-semibold text-oliva-700 dark:bg-transparent dark:text-oliva-300">
            🌱 Vegetariana
          </dd>
        </div>
      )}
    </dl>
  );
}
