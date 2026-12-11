// Layout anidado de /mundo y /mundo/[id]: la banda que avisa de dónde salen
// estas recetas. Es estático: se prerenderiza aunque lo de dentro no.
export default function LayoutMundo({ children }: LayoutProps<"/mundo">) {
  return (
    <>
      <div className="border-b-2 border-tinta bg-oliva-100 text-oliva-700 dark:border-noche-borde dark:bg-noche-alta dark:text-oliva-300">
        <p className="mx-auto max-w-pagina px-margen py-2 text-sm font-semibold">
          Recetas del mundo · vienen de TheMealDB (en inglés), el API de la misión 2
        </p>
      </div>
      <div className="mx-auto max-w-pagina px-margen py-seccion">{children}</div>
    </>
  );
}
