import Link from "next/link";

export default function PlatoNoEncontrado() {
  return (
    <div className="max-w-texto">
      <p className="font-display text-6xl" aria-hidden="true">
        🧭
      </p>
      <h1 className="mt-4 font-display text-4xl font-semibold italic">Ese plato no está en el mapa</h1>
      <p className="mt-4 text-lg text-tinta-suave dark:text-hueso-suave">
        TheMealDB no tiene ningún plato con ese número.
      </p>
      <Link href="/mundo" className="mt-6 inline-block font-semibold underline underline-offset-2">
        Volver a las cocinas del mundo
      </Link>
    </div>
  );
}
