export default function Pie() {
  return (
    <footer className="border-t-2 border-tinta bg-papel-hondo dark:border-noche-borde dark:bg-noche-alta">
      <div className="mx-auto flex max-w-pagina flex-col gap-2 px-margen py-6 text-sm text-tinta-suave md:flex-row md:justify-between dark:text-hueso-suave">
        <p>La Despensa · Boss Final de Web I (U-tad) · Alejandro Camelo</p>
        <p>
          Recetas del mundo:{" "}
          <a href="https://www.themealdb.com" className="underline underline-offset-2">
            TheMealDB
          </a>
        </p>
      </div>
    </footer>
  );
}
