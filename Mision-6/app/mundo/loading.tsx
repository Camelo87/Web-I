// Mientras el servidor espera a TheMealDB, Next enseña esto (es un
// <Suspense> automático alrededor de page.tsx y de /mundo/[id]).
export default function CargandoMundo() {
  return (
    <div role="status" aria-label="Cargando recetas del mundo">
      <div className="h-12 w-2/3 max-w-md animate-pulse rounded-ficha bg-papel-hondo dark:bg-noche-alta" />
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="aspect-square animate-pulse rounded-ficha bg-papel-hondo dark:bg-noche-alta" />
        ))}
      </ul>
    </div>
  );
}
