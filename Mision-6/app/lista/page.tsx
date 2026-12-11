import type { Metadata } from "next";
import ListaCompra from "@/components/ListaCompra";

export const metadata: Metadata = { title: "Mi lista de la compra" };

// La página es un Server Component (título y texto, prerenderizados); solo
// <ListaCompra /> se ejecuta en el navegador.
export default function PaginaLista() {
  return (
    <div className="mx-auto max-w-pagina px-margen py-seccion">
      <h1 className="font-display text-4xl font-semibold italic sm:text-5xl">Mi lista de la compra</h1>
      <p className="mt-4 max-w-texto text-lg text-tinta-suave dark:text-hueso-suave">
        Los ingredientes de todas tus recetas, sumados y ajustados a las raciones que elegiste.
      </p>
      <ListaCompra />
    </div>
  );
}
