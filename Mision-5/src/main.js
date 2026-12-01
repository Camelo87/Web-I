// Punto de entrada: Vite procesa estos imports y Tailwind genera solo las
// clases que aparecen en index.html y en src/.
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource-variable/manrope";
import "./estilos.css";

import { iniciarMenu } from "./menu.js";
import { iniciarTema } from "./tema.js";
import { iniciarAparicion } from "./aparecer.js";

iniciarMenu();
iniciarTema();
iniciarAparicion();
