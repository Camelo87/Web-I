import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// Tailwind v4 se engancha a Vite con su plugin: no hay tailwind.config.js,
// toda la configuración vive en src/estilos.css (@import + @theme).
export default defineConfig({
  plugins: [tailwindcss()],
});
