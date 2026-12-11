import Link from "next/link";
import Buscador from "@/components/Buscador";
import TarjetaReceta from "@/components/TarjetaReceta";
import { obtenerRecetas } from "@/lib/recetas";

// Portada: Server Component. Las destacadas se leen directamente de la capa
// de datos en el servidor y llegan como HTML (sin JS). Solo el buscador es
// de cliente.
export default async function Inicio() {
  const recetas = await obtenerRecetas();
  const destacadas = recetas.slice(0, 3);

  return (
    <>
      <section className="mx-auto grid max-w-pagina items-center gap-10 px-margen py-seccion md:grid-cols-2">
        <div className="motion-safe:animate-entrada">
          <p className="font-semibold tracking-wide text-tomate-600 uppercase dark:text-tomate-300">
            Recetario de barrio · {recetas.length} recetas de la casa
          </p>
          <h1 className="mt-3 font-display text-5xl leading-none font-semibold italic sm:text-6xl">
            Abre la nevera, la receta la ponemos nosotros.
          </h1>
          <p className="mt-5 max-w-texto text-lg text-tinta-suave dark:text-hueso-suave">
            Busca por lo que tengas a mano, ajusta las raciones y llévate la lista de la compra ya sumada.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/recetas"
              className="inline-flex min-h-11 items-center rounded-ficha bg-tomate-600 px-5 font-semibold text-papel hover:bg-tomate-700 dark:bg-tomate-400 dark:text-noche dark:hover:bg-tomate-300"
            >
              Ver el recetario
            </Link>
            <Link
              href="/mundo"
              className="inline-flex min-h-11 items-center rounded-ficha border-2 border-tinta px-5 font-semibold dark:border-hueso"
            >
              Cocinas del mundo
            </Link>
          </div>
        </div>
        <Buscador />
      </section>

      <section aria-labelledby="titulo-destacadas" className="bg-papel-hondo py-seccion dark:bg-noche-alta/40">
        <div className="mx-auto max-w-pagina px-margen">
          <h2 id="titulo-destacadas" className="font-display text-3xl font-semibold italic sm:text-4xl">
            Para empezar
          </h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {destacadas.map((receta) => (
              <li key={receta.slug}>
                <TarjetaReceta receta={receta} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
