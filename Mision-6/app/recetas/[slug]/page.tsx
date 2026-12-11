import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DatosReceta } from "@/components/TarjetaReceta";
import { formatearCantidad } from "@/lib/cantidades";
import { obtenerReceta, obtenerSlugs } from "@/lib/recetas";
import { CATEGORIAS } from "@/lib/tipos";

// Las recetas que existen al compilar se prerenderizan como HTML estático.
// Un slug que no está en la lista se intenta renderizar al pedirlo y, si no
// existe, notFound() muestra app/recetas/[slug]/not-found.tsx.
export async function generateStaticParams() {
  return (await obtenerSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/recetas/[slug]">): Promise<Metadata> {
  const receta = await obtenerReceta((await params).slug);
  return receta ? { title: receta.nombre, description: receta.resumen } : { title: "Receta no encontrada" };
}

export default async function PaginaReceta({ params }: PageProps<"/recetas/[slug]">) {
  const { slug } = await params;
  const receta = await obtenerReceta(slug);
  if (!receta) notFound();

  return (
    <article className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <header className="lg:col-span-2">
        <p className="font-semibold tracking-wide text-tomate-600 uppercase dark:text-tomate-300">
          {CATEGORIAS[receta.categoria]} · de {receta.autor}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold italic sm:text-5xl">
          <span aria-hidden="true">{receta.emoji} </span>
          {receta.nombre}
        </h1>
        <p className="mt-4 max-w-texto text-lg text-tinta-suave dark:text-hueso-suave">{receta.resumen}</p>
        <DatosReceta receta={receta} className="mt-4 text-base" />
      </header>

      <section aria-labelledby="titulo-pasos" className="lg:row-start-2">
        <h2 id="titulo-pasos" className="font-display text-2xl font-semibold">
          Paso a paso
        </h2>
        <ol className="mt-4 grid gap-4">
          {receta.pasos.map((paso, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3">
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-full bg-tinta font-display text-lg font-semibold text-papel dark:bg-hueso dark:text-noche"
              >
                {i + 1}
              </span>
              <p className="pt-1.5">{paso}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="titulo-ingredientes"
        className="papel-pautado self-start rounded-ficha border-2 border-tinta bg-papel p-6 shadow-ficha lg:row-start-2 dark:border-noche-borde dark:bg-noche-alta dark:shadow-ficha-noche"
      >
        <h2 id="titulo-ingredientes" className="font-display text-2xl font-semibold">
          Ingredientes
        </h2>
        <ul className="mt-3">
          {receta.ingredientes.map((ing) => (
            <li key={ing.nombre} className="flex justify-between gap-4 py-1">
              <span>{ing.nombre}</span>
              <span className="font-semibold">{formatearCantidad(ing.cantidad, ing.unidad)}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
