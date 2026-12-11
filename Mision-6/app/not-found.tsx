import Link from "next/link";

// 404 de toda la app: cualquier URL que no casa con ninguna ruta.
export default function NoEncontrada() {
  return (
    <div className="mx-auto max-w-pagina px-margen py-seccion">
      <p className="font-display text-6xl" aria-hidden="true">
        🍽
      </p>
      <h1 className="mt-4 font-display text-4xl font-semibold italic">Aquí no hay nada en el plato</h1>
      <p className="mt-4 max-w-texto text-lg text-tinta-suave dark:text-hueso-suave">
        Esta página no existe. Vuelve a la portada y busca por lo que tengas en la nevera.
      </p>
      <Link href="/" className="mt-6 inline-block font-semibold underline underline-offset-2">
        Volver a la portada
      </Link>
    </div>
  );
}
