import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { esZona, ZONAS, type Zona } from "@/lib/mealdb";
import { obtenerPlatosDeZona } from "@/lib/mundo";

export const metadata: Metadata = { title: "Recetas del mundo" };

export default function PaginaMundo({ searchParams }: PageProps<"/mundo">) {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold italic sm:text-5xl">Recetas del mundo</h1>
      <p className="mt-4 max-w-texto text-lg text-tinta-suave dark:text-hueso-suave">
        Elige una cocina. Los platos se piden a TheMealDB desde el servidor y se guardan en caché unas horas.
      </p>
      {/* ?zona= solo se conoce al llegar la petición: va en streaming. */}
      <Suspense fallback={<p className="mt-8">Buscando platos…</p>}>
        <PlatosDeZona searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PlatosDeZona({ searchParams }: { searchParams: PageProps<"/mundo">["searchParams"] }) {
  const { zona: pedida } = await searchParams;
  const zona: Zona | null = pedida === undefined ? "Spanish" : esZona(pedida) ? pedida : null;
  // Si TheMealDB falla, obtenerPlatosDeZona lanza y se ve app/mundo/error.tsx.
  const platos = zona ? await obtenerPlatosDeZona(zona) : [];

  return (
    <>
      <nav aria-label="Cocinas" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {(Object.keys(ZONAS) as Zona[]).map((z) => (
            <li key={z}>
              <Link
                href={`/mundo?zona=${z}`}
                aria-current={z === zona ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border-2 border-tinta px-4 font-semibold aria-[current=page]:bg-tinta aria-[current=page]:text-papel dark:border-noche-borde dark:aria-[current=page]:border-hueso dark:aria-[current=page]:bg-hueso dark:aria-[current=page]:text-noche"
              >
                {ZONAS[z]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {!zona ? (
        <p role="alert" className="mt-8">
          No conozco esa cocina. Elige una de la lista.
        </p>
      ) : platos.length === 0 ? (
        <p className="mt-8">TheMealDB no tiene platos de {ZONAS[zona]} ahora mismo.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {platos.map((plato, i) => (
            <li key={plato.id}>
              <Link
                href={`/mundo/${plato.id}`}
                className="group block h-full overflow-hidden rounded-ficha border-2 border-tinta bg-papel shadow-ficha dark:border-noche-borde dark:bg-noche-alta dark:shadow-ficha-noche"
              >
                <Image
                  src={plato.foto}
                  alt=""
                  width={400}
                  height={400}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  // Las 4 primeras se ven sin hacer scroll: que no esperen.
                  loading={i < 4 ? "eager" : "lazy"}
                  className="aspect-square w-full object-cover transition-transform motion-safe:group-hover:scale-105"
                />
                <p className="p-4 font-display text-xl font-semibold">{plato.nombre}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
