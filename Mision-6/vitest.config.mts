import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      // `server-only` lanza un error fuera de un Server Component. En los
      // tests importo la capa de datos desde Node, así que lo cambio por un
      // módulo vacío (solo en Vitest; en el build sigue protegiendo).
      "server-only": fileURLToPath(new URL("./tests/vacio.ts", import.meta.url)),
    },
  },
  test: {
    // Por defecto Node (lógica y Route Handlers). Los tests de componentes
    // piden jsdom con un comentario al principio del archivo.
    environment: "node",
    setupFiles: ["./tests/preparar.ts"],
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next"],
  },
});
