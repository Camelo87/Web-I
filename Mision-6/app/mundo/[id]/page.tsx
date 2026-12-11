import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { esIdValido, ZONAS } from "@/lib/mealdb";
import { obtenerPlato } from "@/lib/mundo";

// Sin generateStaticParams: hay cientos de platos en TheMealDB y no tiene
// sentido construirlos todos. El id solo se conoce al llegar la petición, y
// app/mundo/loading.tsx hace de <Suspense> mientras tanto.

export async function generateMetadata({ params }: PageProps<"/mundo/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!esIdValido(id)) return { title: "Plato no encontrado" };
  const plato = await obtenerPlato(id).catch(() => null);
  return { title: plato?.nombre ?? "Plato no encontrado" };
}

export default async function PaginaPlato({ params }: PageProps<"/mundo/[id]">) {
  const { id } = await params;
  // Un id que no es un número no puede existir: 404 sin molestar al API.
  if (!esIdValido(id)) notFound();

  const plato = await obtenerPlato(id); // si TheMealDB falla → error.tsx
  if (!plato) notFound(); // TheMealDB contestó bien, pero sin ese plato

  const zona = Object.entries(ZONAS).find(([clave]) => clave === plato.zona)?.[1] ?? plato.zona;

  return (
    <article className="grid gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <div>
        <Image
          src={plato.foto}
          alt={plato.nombre}
          width={600}
          height={600}
          priority
          sizes="(min-width: 1024px) 24rem, 100vw"
          className="aspect-square w-full rounded-ficha border-2 border-tinta object-cover shadow-ficha dark:border-noche-borde dark:shadow-ficha-noche"
        />
        <section aria-labelledby="titulo-ingredientes-mundo" className="mt-8">
          <h2 id="titulo-ingredientes-mundo" className="font-display text-2xl font-semibold">
            Ingredientes
          </h2>
          <ul className="mt-3">
            {plato.ingredientes.map((ing, i) => (
              <li
                key={`${ing.nombre}-${i}`}
                className="flex justify-between gap-4 border-b border-papel-hondo py-1.5 dark:border-noche-borde"
              >
                <span>{ing.nombre}</span>
                <span className="text-right font-semibold">{ing.medida}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div>
        <p className="font-semibold tracking-wide text-tomate-600 uppercase dark:text-tomate-300">
          {zona} · {plato.categoria}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold italic sm:text-5xl" lang="en">
          {plato.nombre}
        </h1>
        <section aria-labelledby="titulo-preparacion" className="mt-8">
          <h2 id="titulo-preparacion" className="font-display text-2xl font-semibold">
            Preparación <span className="text-base font-normal">(en inglés)</span>
          </h2>
          <ol className="mt-4 grid list-decimal gap-3 pl-6" lang="en">
            {plato.instrucciones.map((paso, i) => (
              <li key={i}>{paso}</li>
            ))}
          </ol>
        </section>
        <div className="mt-8 flex flex-wrap gap-3">
          {plato.video && (
            <a
              href={plato.video}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center rounded-ficha bg-tomate-600 px-5 font-semibold text-papel hover:bg-tomate-700 dark:bg-tomate-400 dark:text-noche dark:hover:bg-tomate-300"
            >
              Ver el vídeo <span className="sr-only">(se abre en otra pestaña)</span>
            </a>
          )}
          <Link
            href={`/mundo?zona=${encodeURIComponent(plato.zona)}`}
            className="inline-flex min-h-11 items-center rounded-ficha border-2 border-tinta px-5 font-semibold dark:border-hueso"
          >
            Más platos de {zona}
          </Link>
        </div>
      </div>
    </article>
  );
}
