// Menú de navegación en móvil.
// El botón hamburguesa muestra u oculta #menu-movil y mantiene aria-expanded
// al día: los lectores de pantalla saben si está abierto, y el icono cambia
// solo con CSS (group-aria-expanded: en el HTML), sin tocar clases desde JS.

const ANCHO_ESCRITORIO = "(min-width: 48rem)"; // el mismo corte que md:

export function iniciarMenu() {
  const boton = document.querySelector("#boton-menu");
  const menu = document.querySelector("#menu-movil");
  if (!boton || !menu) return;

  const abrir = () => {
    menu.hidden = false;
    boton.setAttribute("aria-expanded", "true");
    boton.setAttribute("aria-label", "Cerrar menú");
  };

  const cerrar = () => {
    menu.hidden = true;
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-label", "Abrir menú");
  };

  boton.addEventListener("click", () => {
    const abierto = boton.getAttribute("aria-expanded") === "true";
    if (abierto) cerrar();
    else abrir();
  });

  // Al elegir un enlace se cierra (delegación: un solo listener en el menú)
  menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) cerrar();
  });

  // Escape cierra y devuelve el foco al botón
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !menu.hidden) {
      cerrar();
      boton.focus();
    }
  });

  // Si se agranda la ventana con el menú abierto, se cierra: en md: ya se ve
  // la navegación normal y no queremos dos menús a la vez.
  window.matchMedia(ANCHO_ESCRITORIO).addEventListener("change", (consulta) => {
    if (consulta.matches) cerrar();
  });
}
