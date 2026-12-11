import Link from "next/link";
import SelectorTema from "./SelectorTema";

const ENLACES = [
  { href: "/recetas", texto: "Recetas" },
  { href: "/mundo", texto: "Del mundo" },
  { href: "/lista", texto: "Mi lista" },
];

// Server Component: solo enlaces (el selector de tema es la única isla de cliente). La navegación no necesita estado, así que
// no hay 'use client' aquí (en la M5 el menú móvil era JS; aquí los enlaces
// caben en una fila que se parte con flex-wrap).
export default function Cabecera() {
  return (
    <header className="border-b-2 border-tinta bg-papel dark:border-noche-borde dark:bg-noche">
      <div className="mx-auto flex max-w-pagina flex-wrap items-center justify-between gap-x-6 gap-y-2 px-margen py-3">
        <Link href="/" className="font-display text-2xl font-semibold italic">
          La Despensa<span className="text-tomate-600 dark:text-tomate-300">.</span>
        </Link>
        <nav aria-label="Principal">
          <ul className="flex flex-wrap items-center gap-1">
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="inline-flex min-h-11 items-center rounded-ficha px-3 font-semibold hover:bg-papel-hondo dark:hover:bg-noche-alta"
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SelectorTema />
      </div>
    </header>
  );
}
