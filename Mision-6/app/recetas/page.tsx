import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import TarjetaReceta from "@/components/TarjetaReceta";
import { esquemaFiltro } from "@/lib/esquemas";
import { obtenerRecetas } from "@/lib/recetas";
import { CATEGORIAS, type Categoria } from "@/lib/tipos";

export const metadata: Metadata = { title: "Recetas" };

// La cabecera de la página es estática; el listado depende de ?categoria=,
// que solo se conoce al llegar la petición. Con Cache Components (activado
// en next.config.ts) eso tiene que ir dentro de un <Suspense>: Next
// prerenderiza el título y el fallback, y el listado llega en streaming.
export default function PaginaRecetas({ searchParams }: PageProps<"/recetas">) {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold italic sm:text-5xl">Recetas</h1>
      <Suspense fallback={<p className="mt-8">Abriendo el recetario…</p>}>
        <ListadoFiltrado searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ListadoFiltrado({ searchParams }: { searchParams: PageProps<"/recetas">["searchParams"] }) {
  const { categoria } = await searchParams;
  const filtro = esquemaFiltro.safeParse({ categoria: typeof categoria === "string" ? categoria : undefined });
  const activa = filtro.success ? filtro.data.categoria : undefined;
  const recetas = filtro.success ? await obtenerRecetas(filtro.data) : [];

  return (
    <>
      <nav aria-label="Categorías" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Pestana href="/recetas" activa={!activa}>
              Todas
            </Pestana>
          </li>
          {(Object.keys(CATEGORIAS) as Categoria[]).map((c) => (
            <li key={c}>
              <Pestana href={`/recetas?categoria=${c}`} activa={activa === c}>
                {CATEGORIAS[c]}
              </Pestana>
            </li>
          ))}
        </ul>
      </nav>

      {!filtro.success ? (
        <p role="alert" className="mt-8">
          Esa categoría no existe. <Link href="/recetas" className="underline">Ver todas las recetas</Link>.
        </p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recetas.map((receta) => (
            <li key={receta.slug}>
              <TarjetaReceta receta={receta} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Pestana({ href, activa, children }: { href: string; activa: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activa ? "page" : undefined}
      className="inline-flex min-h-11 items-center rounded-full border-2 border-tinta px-4 font-semibold aria-[current=page]:bg-tinta aria-[current=page]:text-papel dark:border-noche-borde dark:aria-[current=page]:border-hueso dark:aria-[current=page]:bg-hueso dark:aria-[current=page]:text-noche"
    >
      {children}
    </Link>
  );
}
