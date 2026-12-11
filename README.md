# Web-I

Prácticas y misiones de la asignatura **Web Development I** (U-tad, 3.º).

## Índice

| Carpeta | Qué es | Tipo |
| --- | --- | --- |
| [Mision-1](Mision-1/) | **Caza la Mano**: whack-a-mole de 3 × 3 con póker en HTML, CSS y JavaScript puro. Atrapas cartas de una baraja real para formar manos, con tabla de premios, rachas, récord y modo noche secreto. [Ver README](Mision-1/README.md) | Misión M1 · El Despertar del DOM (entrega) |
| [Mision-2](Mision-2/) | **La Despensa**: buscador de recetas con la API TheMealDB, hecho con Vite y módulos ES (`fetch` + `async/await`, estados de carga y error, filtros por categoría y caché en `localStorage`). [Ver README](Mision-2/README.md) | Misión M2 · Async Odyssey (entrega) |
| [Mision-3](Mision-3/) | **La Despensa en React**: la M2 reconstruida con React 19 y Vite (componentes, estado derivado, efectos con limpieza) y una lista de la compra persistente con el hook `useLocalStorage`. [Ver README](Mision-3/README.md) | Misión M3 · Reactor Core (entrega) |
| [Mision-4](Mision-4/) | **La Despensa: publica tu receta**: formulario con React Hook Form y Zod (ingredientes dinámicos, refinamientos y errores accesibles) y listado con TanStack Query sobre un API local con json-server; valida también las respuestas del API. [Ver README](Mision-4/README.md) | Misión M4 · Full Contact Forms (entrega) |
| [Mision-5](Mision-5/) | **La Despensa · landing**: la página de presentación de la app, maquetada con Tailwind CSS v4 (configuración CSS-first con `@theme`, mobile-first, Flexbox y Grid, modo oscuro con botón y animación de entrada registrada en `@theme`). [Ver README](Mision-5/README.md) | Misión M5 · Pixel Perfect (entrega) |
| [Mision-6](Mision-6/) | **La Despensa · Boss Final**: el recetario como app Next.js 16 con App Router. Server Components, rutas dinámicas (`/recetas/[slug]`, `/mundo/[id]`), API propio con Route Handlers (búsqueda y lista de la compra), fetch a TheMealDB en el servidor con caché, `error.tsx`/`not-found`, tema de tres estados y 54 tests con Vitest y React Testing Library. [Ver README](Mision-6/README.md) | Misión M6 · Boss Final: Next.js (entrega) |
| [Tema1/Oraculo](Tema1/Oraculo/) | El oráculo de los números: adivinar un número del 1 al 100 en 7 intentos. | Ejercicio de clase del Tema 1 |

## Cómo abrir los proyectos

La Misión 1 y el Oráculo son HTML, CSS y JavaScript sin dependencias: basta
con abrir el `index.html` en el navegador (o con Live Server).

Las Misiones 2 y 3 usan Vite: `cd Mision-2` (o `Mision-3`), `npm install` y `npm run dev`.
La Misión 4 también: su `npm run dev` arranca a la vez el API (json-server) y la web.
La Misión 5 igual: `cd Mision-5`, `npm install` y `npm run dev`.
La Misión 6 es Next.js: `cd Mision-6`, `npm install`, `npm run dev` (y `npm test` para los tests).
