// Modo oscuro con botón.
// - Sin elección guardada, la página sigue al sistema (prefers-color-scheme)
//   y cambia sola si el sistema cambia.
// - Al pulsar el botón, la elección se guarda en localStorage y manda sobre
//   el sistema.
// - La clase .dark en <html> es lo que activa todas las variantes dark: (ver
//   @custom-variant en estilos.css). El primer valor lo pone un script en línea
//   del <head> de index.html, antes de pintar, para que no haya un destello claro.

const CLAVE = "despensa-tema"; // "claro" | "oscuro"
const sistemaOscuro = window.matchMedia("(prefers-color-scheme: dark)");

function leerEleccion() {
  try {
    return localStorage.getItem(CLAVE);
  } catch {
    return null; // modo privado o almacenamiento bloqueado: seguimos al sistema
  }
}

function guardarEleccion(valor) {
  try {
    localStorage.setItem(CLAVE, valor);
  } catch {
    // Si no se puede guardar, el cambio vale solo para esta visita
  }
}

function aplicarTema(oscuro, boton) {
  document.documentElement.classList.toggle("dark", oscuro);
  // aria-pressed: el lector de pantalla anuncia «Modo oscuro, activado/desactivado»
  boton.setAttribute("aria-pressed", String(oscuro));
}

export function iniciarTema() {
  const boton = document.querySelector("#boton-tema");
  if (!boton) return;

  // Deja el botón en el estado que ya decidió el script del <head>
  aplicarTema(document.documentElement.classList.contains("dark"), boton);

  boton.addEventListener("click", () => {
    const oscuro = !document.documentElement.classList.contains("dark");
    aplicarTema(oscuro, boton);
    guardarEleccion(oscuro ? "oscuro" : "claro");
  });

  // Si el usuario no ha elegido, seguimos los cambios del sistema en vivo
  sistemaOscuro.addEventListener("change", (consulta) => {
    if (!leerEleccion()) aplicarTema(consulta.matches, boton);
  });
}
