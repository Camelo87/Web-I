import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";
import { SCRIPT_TEMA } from "@/lib/tema";
import "./globals.css";

// next/font las descarga al compilar y las sirve desde el propio dominio:
// sin peticiones a Google desde el navegador y sin salto de fuente.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "La Despensa", template: "%s · La Despensa" },
  description: "Recetas de casa y del mundo, con raciones a tu medida y lista de la compra.",
};

// Layout raíz: Server Component. Todo lo que hay aquí (cabecera, pie) se
// renderiza en el servidor y se comparte entre todas las páginas.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: el script del <head> añade clases a <html>
    // antes de que React hidrate, y esa diferencia es a propósito.
    <html lang="es" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* Antes de pintar: tema guardado sin destello (ver lib/tema.ts) */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-papel font-sans text-tinta antialiased dark:bg-noche dark:text-hueso">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-ficha focus:bg-tinta focus:px-4 focus:py-2 focus:text-papel"
        >
          Saltar al contenido
        </a>
        <Cabecera />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Pie />
      </body>
    </html>
  );
}
