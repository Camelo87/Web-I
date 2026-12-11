# La Despensa · Boss Final (M6, Next.js 16)

El recetario de las misiones 2 a 5, ahora como aplicación **Next.js 16 con App Router**. Junta todo lo
anterior: las recetas de la casa (M3 y M4), las recetas del mundo de **TheMealDB** (M2), la validación
con **Zod** (M4) y el sistema de diseño de **Tailwind v4** (M5). Lo nuevo es lo que pide la misión:
Server Components, rutas dinámicas, un API propio con Route Handlers y data fetching en el servidor.

Qué se puede hacer:
- **Buscar por lo que tienes en la nevera** («huevo», «tomate»…): busca en nombres e ingredientes, sin
  importar tildes.
- **Ver una receta y cambiar las raciones**: las cantidades se recalculan y se redondean a algo medible
  (5 g, ¼ de cebolla, nunca 0).
- **Hacer la lista de la compra**: añades recetas con sus raciones y el servidor suma los ingredientes
  repetidos (220 ml de aceite entre la tortilla y el salmorejo, por ejemplo).
- **Recetas del mundo**: platos de 7 cocinas pedidos a TheMealDB desde el servidor y guardados en caché.
- **Tema claro, oscuro o del sistema**, que sin JavaScript sigue al sistema.

**Producción (Vercel):** _pendiente de desplegar_

## Cómo arrancarlo
```
cd Mision-6
npm install
npm run dev        # http://localhost:3000
npm test           # 54 tests con Vitest y React Testing Library
npm run build      # build de producción (.next/ está en el .gitignore)
npm run lint
```
Necesita Node 20.9 o superior. No hace falta ninguna variable de entorno. `MEALDB_URL` es opcional:
sirve para apuntar a otro servidor de TheMealDB (yo lo usé para probar los errores con uno falso).

## Rutas
| Ruta | Archivo | Tipo | Qué hace |
| --- | --- | --- | --- |
| `/` | `app/page.tsx` | estática | Portada: hero, buscador (cliente) y 3 recetas destacadas (servidor) |
| `/recetas` | `app/recetas/page.tsx` | estática + streaming | Recetario con filtro `?categoria=`. El listado va en `<Suspense>` porque depende de la URL |
| `/recetas/[slug]` | `app/recetas/[slug]/page.tsx` | **ruta dinámica**, prerenderizada | Detalle con `generateStaticParams` (las 9 recetas salen como HTML en el build), `generateMetadata` y `notFound()` |
| `/mundo` | `app/mundo/page.tsx` | streaming | Platos de TheMealDB por cocina (`?zona=Italian`) |
| `/mundo/[id]` | `app/mundo/[id]/page.tsx` | **ruta dinámica**, bajo demanda | Plato de TheMealDB. Sin `generateStaticParams`: hay cientos de platos |
| `/lista` | `app/lista/page.tsx` | estática | Lista de la compra (el componente de la lista es de cliente) |
| `GET /api/recetas` | `app/api/recetas/route.ts` | Route Handler | Busca y filtra: `?q=&categoria=` |
| `GET /api/recetas/[slug]` | `app/api/recetas/[slug]/route.ts` | Route Handler | Una receta completa |
| `POST /api/lista-compra` | `app/api/lista-compra/route.ts` | Route Handler | Calcula la lista de la compra |

**Layouts anidados:** `app/layout.tsx` (cabecera, pie, fuentes, tema) envuelve a todos.
`app/recetas/layout.tsx` añade la banda «El recetario de la casa» a `/recetas` y `/recetas/[slug]`, y
`app/mundo/layout.tsx` la banda de TheMealDB a `/mundo` y `/mundo/[id]`. Al ir del listado al detalle,
el layout de la sección no se vuelve a renderizar.

**Errores y vacíos:**
| Archivo | Cuándo sale |
| --- | --- |
| `app/recetas/[slug]/not-found.tsx` | `notFound()` con un slug que no existe |
| `app/mundo/[id]/not-found.tsx` | id que no es un número (sin llamar al API) o que TheMealDB no conoce (`meals: null`) |
| `app/mundo/error.tsx` | TheMealDB caído, sin red o con un JSON raro. Tiene «Reintentar» (`retry()`) y el resto de la app sigue funcionando |
| `app/mundo/loading.tsx` | Esqueleto mientras el servidor espera a TheMealDB |
| `app/not-found.tsx` y `app/error.tsx` | Lo que no recogen los de cada sección |

## El API propio (Route Handlers)
Todos los errores tienen la misma forma: `{ "error": "mensaje", "detalles": { … } }`.

| Petición | Respuestas |
| --- | --- |
| `GET /api/recetas?q=tomate&categoria=entrante` | **200** `{ total, recetas }` (sin ingredientes ni pasos; una búsqueda sin resultados es 200 con lista vacía, no un error) · **400** si la categoría no existe o `q` pasa de 50 caracteres |
| `GET /api/recetas/gazpacho-andaluz` | **200** la receta entera · **404** si no existe |
| `POST /api/lista-compra` con `{ "items": [{ "slug": "tortilla-de-patatas", "raciones": 2 }] }` | **200** `{ recetas, lineas }` · **400** JSON roto · **415** sin `Content-Type: application/json` · **422** no cumple el esquema Zod (con el campo exacto: `items.0.raciones`), lista vacía, receta repetida o slugs que no existen (`detalles.desconocidas`) |
| Cualquier otro método (`DELETE /api/recetas`, `GET /api/lista-compra`…) | **405**: Next lo devuelve solo porque no exporto ese método |

¿Por qué la lista de la compra es POST si no guarda nada? Porque el pedido va en el cuerpo (puede ser
largo y tiene estructura) y no tiene sentido cachearlo por URL. Lo que el usuario guarda (qué recetas y
cuántas raciones) vive en su `localStorage`, como la lista de la M3.

**Quién lo consume:** el buscador de la portada (`components/Buscador.tsx`) llama a `GET /api/recetas`
mientras escribes, y la lista (`components/ListaCompra.tsx`) llama a `POST /api/lista-compra` cada vez que
cambia. Las dos cancelan la petición anterior con `AbortController` y el buscador espera 250 ms a que
dejes de escribir.

## Frontera servidor / cliente
Todo es Server Component salvo lo que necesita estado, eventos o APIs del navegador:

| Archivo con `'use client'` | Por qué |
| --- | --- |
| `components/Buscador.tsx` | Reacciona a cada tecla y hace `fetch` desde el navegador |
| `components/Raciones.tsx` | Estado (las raciones) y botones. La página de la receta sigue siendo de servidor y le pasa los ingredientes como props |
| `components/ListaCompra.tsx` y `hooks/useListaCompra.ts` | Leen `localStorage`, que solo existe en el navegador (`useSyncExternalStore`) |
| `components/SelectorTema.tsx` | Guarda la elección y cambia la clase de `<html>` |
| `app/error.tsx`, `app/mundo/error.tsx` | Next lo exige: un error boundary es un componente de cliente, y «Reintentar» necesita `onClick` |

Lo que se queda en el servidor:
- **Las páginas no llaman a mi propio API.** Leen la capa de datos (`lib/recetas.ts`) directamente.
  Hacer `fetch('/api/recetas')` desde un Server Component sería una petición HTTP del servidor a sí mismo,
  y en el build ni siquiera hay servidor. El API es para el código que corre en el navegador.
- `lib/recetas.ts` y `lib/mundo.ts` empiezan con `import "server-only"`: si algún Client Component los
  importa, el build falla. Así los datos y las llamadas a TheMealDB no acaban en el JavaScript del
  navegador.
- La lógica compartida (`lib/cantidades.ts`, `lib/tipos.ts`) no importa nada de servidor: la usan tanto
  el escalador (cliente) como el Route Handler de la lista (servidor).
- La cabecera es de servidor: los tres enlaces caben en una fila que se parte con `flex-wrap`, así que no
  hace falta el menú con JS de la M5.

## Data fetching y caché
`create-next-app` en Next 16 activa **Cache Components** (`cacheComponents: true` en `next.config.ts`),
y lo he dejado así:
- Lo que no depende de la petición se prerenderiza: la portada, el detalle de cada receta y el título
  de cada sección.
- Lo que depende de la URL (`searchParams`, o el `params` de `/mundo/[id]`) va dentro de `<Suspense>` o
  de un `loading.tsx`. Next manda primero el HTML estático y el resto llega en streaming.
- TheMealDB se pide en el servidor con `'use cache'` y `cacheLife('hours')` (`lib/mundo.ts`): una
  entrada por zona y por id. Si la petición falla, no se guarda en caché y salta `error.tsx`.
- Las respuestas de TheMealDB se validan con Zod (`lib/mealdb.ts`). Si cambian de forma, sale el error
  controlado en vez de un `undefined` en pantalla.

## Diseño (lo que mejoré respecto a la M5)
El sistema de diseño de la M5 está en `app/globals.css` (`@theme`, sin `tailwind.config.js`), con los
cambios que me pidieron en la corrección:
- **Sin valores sueltos**: la sombra oscura usa el token `--color-sombra-noche` en vez de `#000`, y la
  pauta de `papel-pautado` cambia de color en oscuro con su propia variable.
- **Sin márgenes negativos** en ningún sitio.
- **Sin scroll horizontal**: `overflow-x: clip` en el `body` como seguro, y comprobado a 360, 768 y
  1280 px en todas las páginas.
- **Tema de tres estados** (claro / oscuro / sistema) con un `@custom-variant dark` que mira la clase
  **o**, si no hay clase, `prefers-color-scheme`. **Sin JavaScript la página sigue al sistema**; en la M5
  se quedaba siempre en claro. El selector solo se enseña si hay JS (`in-[.con-js]:flex`), así nadie ve
  botones que no hacen nada. Un script de una línea en el `<head>` pone la clase guardada antes de pintar
  (sin destello).
- Fuentes Fraunces y Manrope con `next/font`: se descargan al compilar y se sirven desde el propio dominio.
- Accesibilidad: «Saltar al contenido», `aria-current` en las pestañas, `aria-pressed` en el tema,
  `aria-live` en el buscador y las raciones, objetivos de 44 px y `motion-safe:` en las animaciones.

## Tests (★ U7)
`npm test` ejecuta **54 tests** en 7 archivos (Vitest 5, React Testing Library y jsdom solo donde hace falta):

| Archivo | Qué comprueba | Qué fallo cazaría |
| --- | --- | --- |
| `lib/cantidades.test.ts` | Escalado y redondeo, mínimo de ¼ y de 1 g, «al gusto», raciones 0 / negativas / decimales, formato (`1 ½`, `1,25 l`, `1 diente`), suma por nombre sin tildes y sin mezclar unidades | Que un ingrediente desaparezca al bajar raciones, «1 dientes», sumar ml con cucharadas |
| `lib/recetas.test.ts` | Búsqueda sin tildes, por ingrediente, categoría + texto | Que «azucar» no encuentre «azúcar» |
| `lib/mealdb.test.ts` | Huecos `""`/`" "`/`null` de TheMealDB, «STEP 1» en las instrucciones, `meals: null`, 503 → error | Ingredientes vacíos en pantalla, un 503 tratado como «sin platos» |
| `app/api/recetas/route.test.ts` | 200 / 400 / 404, búsqueda vacía = sin filtro, el listado no trae ingredientes | Códigos de estado cambiados |
| `app/api/lista-compra/route.test.ts` | 200 con la suma real, 400, 415, 422 con el campo exacto, repetidas y desconocidas | Aceptar raciones 0, sumar mal |
| `components/Raciones.test.tsx` | El usuario pulsa + y ve 1 kg y 7 ½, no baja de 1 ración, guarda en la lista y ofrece actualizarla | Cantidades sin recalcular, poder pedir 0 raciones |
| `components/Buscador.test.tsx` | Una sola petición al escribir una palabra, lista vacía, error del API visible | Una petición por tecla, quedarse «Buscando…» para siempre |

Los tests miran lo que ve el usuario o lo que devuelve el API (texto, roles, códigos de estado), no
cómo está hecho por dentro. Los Route Handlers se prueban llamándolos con un `Request` de verdad. Para
comprobar que los tests sirven, rompí el código a propósito (quitar el mínimo de ¼, quitar el
`clearTimeout` del buscador, no normalizar los nombres al sumar, devolver 400 en vez de 415, quitar el
tope de raciones) y en cada caso falla el test que tiene que fallar.

## Estructura
```
app/            rutas: páginas, layouts, loading, error, not-found y api/
components/     Cabecera, Pie, TarjetaReceta (servidor) · Buscador, Raciones, ListaCompra, SelectorTema (cliente)
hooks/          useListaCompra (useSyncExternalStore sobre localStorage)
lib/            datos.ts (las recetas) · recetas.ts y mundo.ts (server-only) · cantidades.ts (lógica pura)
                esquemas.ts (Zod) · mealdb.ts (cliente de TheMealDB) · listaLocal.ts · tema.ts · respuestas.ts
tests/          preparación de Vitest
```

## Uso de IA
**Modo: con agente de código.** Toda la aplicación, los tests y este README los escribió **Claude Code
(Claude Opus 5.5)** trabajando en el repositorio, con un commit por fase. Mi papel fue darle las
instrucciones, poner las condiciones y revisar lo que hacía.

**Instrucciones que le di.** El prompt real fue «ponte a fuego con la mision 6 de web», con el enunciado
en PDF y la corrección completa de la M5 (92/100) pegada en el mismo mensaje. Con eso, lo que le pedí fue:
- aplicar los «Para subir de nivel» de la M5 (tokens sin valores sueltos, nada de márgenes negativos, sin
  scroll horizontal y un tema que funcione sin JS);
- ir a por los extras: tests con Vitest y React Testing Library, y despliegue en Vercel;
- commits por fases para que se vea la evolución, y la sección de supervisión con sus errores de verdad.

Seguir con La Despensa (para que el Boss Final junte todas las misiones) lo propuso el agente y me pareció
bien.

**Cómo lo supervisé.** Cada fase con código tenía que pasar `npm run build`, `eslint` y `tsc` antes del commit. Las
pantallas se probaron con Playwright a 360, 768 y 1280 px, en claro y en oscuro, y también sin
JavaScript. Los códigos de estado del API se comprobaron con `curl` uno a uno. Los errores de TheMealDB
se probaron con un servidor falso (`MEALDB_URL`) que devuelve 503, 500 y `meals: null`.

**Dónde se equivocó y cómo se detectó:**
1. **Un fallo que se evitó: Next 16 no es el Next que conocía.** `create-next-app` trae ahora Cache
   Components y un `AGENTS.md` que avisa de que la API ha cambiado. Antes de escribir las rutas, el agente
   leyó la documentación que viene en `node_modules/next/dist/docs` y ahí vio que `error.tsx` recibe `retry` (no `reset`),
   `params` y `searchParams` son promesas, y lo que depende de la URL tiene que ir en `<Suspense>`.
2. **Tipos que no existían todavía.** Usó `RouteContext<"/api/recetas/[slug]">` y `tsc` falló: esos tipos
   los genera Next (`next typegen`). Lo detectó `tsc`.
3. **Una clase de Tailwind inventada** (`group-[]:relative`) en la tarjeta, que no hacía nada. Salió al
   repasar el diff de la fase 4 y se cambió por `relative`.
4. **«1 dientes».** La lista de la compra decía «Ajo 1 dientes». Se vio en la salida de la prueba con
   Playwright de la fase 5 y `formatearCantidad` pasa ahora la unidad a singular.
5. **Un lint que llegó tarde.** En `app/mundo/error.tsx` puso un `<a>` en vez de `<Link>`. ESLint lo marcó,
   pero el script de commit no paraba si fallaba el lint y el error se coló en el commit de la fase 6.
   Se arregló en la fase 7 y desde entonces el lint y `tsc` van **antes** de cada commit.
6. **Un test que no comprobaba nada.** El test del mínimo de ¼ usaba «1 diente de 6 a 1 ración», que
   redondea a ¼ con o sin mínimo. Se vio al romper el código a propósito: quitar el `Math.max` no hacía
   fallar ningún test. Ahora el caso es «1 diente de 10 a 1» (daría 0) y hay otro para los gramos.
7. **Un 404 que es un 200.** Con Cache Components, `/recetas/no-existe` enseña el not-found, pero con
   estado 200: el HTML estático ya se ha enviado cuando se llama a `notFound()`. El agente esperaba un 404
   y lo detectó con `curl`. Según la documentación es así a propósito (Next añade
   `<meta name="robots" content="noindex">`) y `dynamicParams = false` no existe con Cache Components.
   Lo dejé así y lo explico en la autopsia. El API sí devuelve un 404 de verdad.

**Qué escribí a mano:** nada del código. Lo que decidí yo fue lo que le pedí arriba y subirlo
directamente a `main`, como en la M4 y la M5.

## Autopsia
**1. Dejar Cache Components activado.** Es lo que trae Next 16 por defecto y da cosas buenas: las 9
recetas salen como HTML en el build, la portada es estática y TheMealDB se cachea con `'use cache'`. El
precio es que todo lo que lee la URL tiene que ir en `<Suspense>`, y que un `notFound()` dentro de una
ruta que ya empezó a enviar HTML responde **200** (con `noindex`) en vez de 404. Descarté
`cacheComponents: false` con `dynamicParams = false`, que da un 404 limpio para los slugs que no existen,
porque me obligaba a volver al modelo de caché antiguo (`revalidate`, `dynamic = 'force-static'`) solo por
el código de estado de una página de error. Para un cliente que necesita el código exacto está el API, que
sí devuelve 404.

**2. Dos caminos a los mismos datos: la función y el API.** Las páginas llaman a `obtenerRecetas()`
directamente y el navegador usa `GET /api/recetas`. Descarté que los Server Components hicieran
`fetch('/api/recetas')` para tener un solo camino: sería una petición HTTP del servidor a sí mismo,
necesita la URL absoluta del despliegue y en el build no hay servidor al que llamar. Lo discutible: si
mañana cambio cómo se filtra, tengo que acordarme de que hay dos entradas. Para que no se separen, el
Route Handler no tiene lógica propia: valida con Zod y llama a la misma `obtenerRecetas()`.
