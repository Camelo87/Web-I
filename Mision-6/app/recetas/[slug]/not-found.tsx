import Link from "next/link";

// Se muestra cuando la página llama a notFound() (slug que no existe).
// Va dentro de app/recetas/layout.tsx, así que conserva la banda del recetario.
export default function RecetaNoEncontrada() {
  return (
    <div className="max-w-texto">
      <p className="font-display text-6xl" aria-hidden="true">
        🥄
      </p>
      <h1 className="mt-4 font-display text-4xl font-semibold italic">Esa receta no está en la despensa</h1>
      <p className="mt-4 text-lg text-tinta-suave dark:text-hueso-suave">
        Puede que el enlace esté mal escrito o que la receta se haya ido de vacaciones.
      </p>
      <Link
        href="/recetas"
        className="mt-6 inline-flex min-h-11 items-center rounded-ficha bg-tomate-600 px-5 font-semibold text-papel hover:bg-tomate-700 dark:bg-tomate-400 dark:text-noche dark:hover:bg-tomate-300"
      >
        Ver todas las recetas
      </Link>
    </div>
  );
}
