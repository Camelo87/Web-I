import Link from "next/link";

// Layout anidado: envuelve /recetas y /recetas/[slug]. Se renderiza una vez
// y se mantiene al navegar entre el listado y el detalle (no se vuelve a
// pintar), así que la banda de arriba no «parpadea».
export default function LayoutRecetas({ children }: LayoutProps<"/recetas">) {
  return (
    <>
      <div className="border-b-2 border-tinta bg-azafran-400 text-tinta dark:border-noche-borde dark:bg-tomate-700 dark:text-hueso">
        <p className="mx-auto max-w-pagina px-margen py-2 text-sm font-semibold">
          <Link href="/recetas" className="underline-offset-2 hover:underline">
            El recetario de la casa
          </Link>{" "}
          · recetas probadas por la gente de La Despensa
        </p>
      </div>
      <div className="mx-auto max-w-pagina px-margen py-seccion">{children}</div>
    </>
  );
}
