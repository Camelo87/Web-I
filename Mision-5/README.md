# La Despensa 🍳 (Pixel Perfect)

La landing page de **La Despensa**, el recetario de las misiones 2, 3 y 4: una página para presentar la
app («abre la nevera, la receta la ponemos nosotros»), maquetada solo con **Tailwind CSS v4**.
Mobile-first, con modo oscuro, un sistema de diseño propio en `@theme` y animación de entrada.

## Cómo arrancarlo
```
cd Mision-5
npm install
npm run dev       # http://localhost:5173
npm run build     # genera dist/ (está en el .gitignore)
npm run preview   # sirve lo construido
```
Tailwind se instala con npm (`tailwindcss` + `@tailwindcss/vite`) y se engancha en `vite.config.js`.
**No hay `tailwind.config.js`**: toda la configuración está en `src/estilos.css`.

## Qué tiene la página
| Sección | Cómo está hecha |
| --- | --- |
| Cabecera fija | `flex` con `justify-between`; navegación visible desde `md:`; en móvil, botón hamburguesa con `aria-expanded` |
| Hero | `grid` de 1 columna en móvil y 2 desde `md:`. La ficha de receta, la ficha de fondo y el sello están **apilados en la misma celda del grid** (`col-start-1 row-start-1`), sin `position: absolute` |
| Tira de categorías | `flex flex-wrap`: una lista que fluye en las filas que hagan falta |
| Cómo funciona | `<ol>` en `grid` de 3 columnas iguales desde `md:` |
| Recetas de la semana | `grid` de 1 → 2 (`sm:`) → 4 (`xl:`) columnas; cada tarjeta es `flex flex-col` con `mt-auto` para que los datos queden alineados abajo |
| Funciones (bento) | `grid` con una tarjeta que ocupa 2 columnas y 2 filas (`md:col-span-2 lg:row-span-2`): aquí `flex` no llega |
| Preguntas | `<details>` nativos (teclado sin JS) y `group-open:rotate-45` para el «+» |
| Llamada final y pie | `flex` que apila en móvil y pone en fila desde `md:` |

## Sistema de diseño (`src/estilos.css`)
- `@import "tailwindcss";` y un `@theme` con los tokens. Cada token crea utilidades **y** una variable CSS:
  - **Color**: `papel`, `papel-hondo`, `tinta`, `tinta-suave`, `tomate-300/400/600/700`, `azafran-300/400`,
    `oliva-100/300/700` y, para el modo oscuro, `noche`, `noche-alta`, `noche-borde`, `hueso`, `hueso-suave`.
    Paleta de mercado (papel de estraza, tinta, tomate) en vez de la gris por defecto.
  - **Tipografía**: `font-display` (Fraunces, serifa de recetario) y `font-sans` (Manrope), instaladas por npm.
  - **Espaciado**: `py-seccion` y `px-margen` con `clamp()`: todas las secciones respiran igual y crecen con la
    pantalla sin repetir `md:py-… lg:py-…` en cada una. Para lo pequeño, la escala normal de Tailwind.
  - **Medidas**: `max-w-pagina` (76rem) y `max-w-texto` (38rem, para que los párrafos no se estiren).
  - **Forma**: `rounded-ficha` y `shadow-ficha` / `shadow-ficha-noche`, una sombra dura sin desenfoque, como
    una ficha de cartulina. Es lo que da personalidad a toda la página.
  - **Movimiento**: `ease-cajon`, `animate-entrada` y `animate-sello` (★ bonus).
- `@custom-variant dark (&:where(.dark, .dark *));` para que `dark:` dependa de una clase y haya botón.
- Dos utilidades propias con `@utility`: `retraso-*` (funcional: `retraso-150` → `animation-delay: 150ms`) y
  `papel-pautado` (la pauta de cuaderno de la ficha).
- Un único `:focus-visible` en `@layer base` para toda la página (tomate sobre papel, 5:1).

### Breakpoints
Mobile-first: las clases sin prefijo son las del móvil (360 px) y los prefijos solo **añaden** cambios.
Uso los de Tailwind porque caen donde los necesito: `sm:` (640) para las recetas a 2 columnas, `md:` (768)
para partir el hero y la navegación, `lg:` (1024) para el bento de 4 columnas y las preguntas a dos columnas,
y `xl:` (1280) para las 4 recetas en fila.

### Contraste (WCAG AA)
Calculé el contraste de cada pareja de texto y fondo que uso: tinta/papel 15,5:1, tinta-suave/papel 7,3:1,
tomate-600/papel 5:1, papel/tomate-600 5:1, oliva-700/oliva-100 6:1, tinta/azafrán 8,9:1; en oscuro
hueso/noche 16:1, hueso-suave/noche-alta 8,9:1, tomate-300/noche 7,9:1, hueso/tomate-700 6,5:1. El tomate
600 sobre `papel-hondo` da 4,4:1, así que en esas secciones el tomate solo va en texto grande o sobre
tarjetas de `papel`. La etiqueta «Vegetariana» lleva icono y texto, no solo color.

## Decisiones
- **Modo oscuro**: sin elección guardada, la página sigue al sistema (`prefers-color-scheme`) y cambia en vivo
  si cambia el sistema; al pulsar el botón, la elección se guarda en `localStorage` y manda. Un script mínimo
  en el `<head>` pone la clase `.dark` **antes de pintar** para que no haya destello claro; el resto está en
  `src/tema.js`. El botón usa `aria-pressed` con la etiqueta fija «Modo oscuro».
- **El oscuro no es el claro invertido**: fondo marrón casi negro (`noche`), tarjetas un punto más claras
  (`noche-alta`), la sombra dura pasa a negro, los acentos suben a tomate 300/400 y la banda de categorías
  cambia de tinta a tomate 700.
- **Estado en el HTML, no en clases desde JS**: el icono del menú cambia con `group-aria-expanded:` y el del
  tema con `dark:hidden` / `dark:block`. El JS solo toca `aria-expanded`, `hidden` y la clase `.dark`.
- **Menú móvil**: se cierra al elegir enlace, con Escape (devolviendo el foco al botón) y al pasar a `md:`.
- **Accesibilidad** (lo que me marcaron en la M4): enlace «Saltar al contenido», `aria-labelledby` en cada
  sección, botones de icono con `aria-label`, decorados con `aria-hidden`, objetivos táctiles de 44 px
  (`size-11`, `min-h-11`) y `motion-safe:` en todas las animaciones.

### ★ Bonus: animación de entrada
`--animate-entrada: entrada 0.7s var(--ease-cajon) both;` con sus `@keyframes entrada` **dentro de `@theme`**,
así Tailwind crea la utilidad `animate-entrada` (y solo emite los keyframes si se usa). En el hero se aplica
al cargar con `motion-safe:animate-entrada` y se escalona con `motion-safe:retraso-100…400`; el sello cae
con `animate-sello`. Más abajo, `src/aparecer.js` usa un `IntersectionObserver` para poner `animate-entrada`
a cada `[data-aparecer]` cuando entra en pantalla. Sin JS o con «reducir movimiento» no se oculta nada.

## Estructura
| Fichero | Qué hace |
| --- | --- |
| `index.html` | El marcado con las utilidades de Tailwind |
| `src/estilos.css` | `@import "tailwindcss"`, `@custom-variant dark`, `@theme` con los tokens y keyframes, `@utility` y la base |
| `src/main.js` | Importa fuentes y estilos y arranca los tres módulos |
| `src/tema.js` | Botón de modo oscuro: sistema, elección guardada y `aria-pressed` |
| `src/menu.js` | Menú móvil: `aria-expanded`, Escape y cierre al cambiar a escritorio |
| `src/aparecer.js` | Bonus: animación de entrada al hacer scroll |
| `vite.config.js` | Plugin `@tailwindcss/vite` |

## Uso de IA
Usé Claude Code (Claude Opus 5.5) para construir la página, con un commit por fase, y para redactar este
README.

Prompts reales:
- "Vamos con la mision 5 de programacion web te paso todo y la corrección de la misión 4", junto con el
  enunciado en PDF y el feedback de la M4 (97/100). De ahí salió aplicar las lecciones de accesibilidad.
- Cuando me preguntó si subirlo a `main` o a una rama con PR, elegí "Sí, a main directamente", como en la M4.

Qué decidí yo: seguir con La Despensa y subirlo directamente a `main`. El resto lo propuso la IA.

Cómo se verificó:
- `npm run build` sin errores ni avisos.
- Capturas con Playwright a 360, 768 y 1280 px en claro y en oscuro: sin scroll horizontal y sin errores en
  la consola. A 360 px el sello tapaba el título de la ficha (se le dio `pr-16` al título y se achicó el
  sello) y a 768 px las cifras del hero se juntaban (`text-4xl` pasó de `sm:` a `lg:`).
- Modo oscuro: con el sistema en claro y en oscuro, el botón cambia el tema, guarda la elección y la
  mantiene al recargar; `aria-pressed` cambia con él.
- Menú: abre, cierra con Escape y el foco vuelve al botón.
- Animación: los `[data-aparecer]` se animan al entrar en pantalla y con «reducir movimiento» no se oculta
  ni se anima nada.
- Contraste: calculado con la fórmula de WCAG para cada pareja (ver arriba).

## Autopsia
**1. Modo oscuro con clase `.dark` y botón, en vez de solo `prefers-color-scheme`.** Por defecto, en
Tailwind v4 `dark:` sigue la preferencia del sistema sin una línea de JS. Lo cambié con `@custom-variant`
para poder poner un botón, porque mucha gente tiene el sistema en claro y quiere la web en oscuro (o al
revés). Lo discutible: ahora depende de JS, y he tenido que poner un script en línea en el `<head>` que
repite parte de la lógica de `tema.js` (si no, la página se pinta en claro y luego salta a oscuro). Sin JS
la página se queda siempre en claro, aunque el sistema esté en oscuro. Descarté también un selector de tres
estados (claro, oscuro, sistema): es más correcto, pero para una landing el botón basta y, mientras no
pulses, ya sigue al sistema.

**2. Repetir las clases en el HTML en vez de crear componentes con `@apply`.** Las cuatro tarjetas de
receta y las cuatro preguntas llevan las mismas clases copiadas. En la teoría se recomienda extraer
componentes, pero aquí no hay React: es HTML plano. Descarté `@apply` (por ejemplo, una clase `.tarjeta`)
porque volvería a esconder los estilos en el CSS, que es lo que Tailwind evita, y la unidad lo desaconseja
salvo con moderación. Lo discutible: si cambio el estilo de la tarjeta tengo que tocarlo en cuatro sitios.
Si la página creciera, generaría las tarjetas desde un array en JS o la pasaría a componentes de React.
