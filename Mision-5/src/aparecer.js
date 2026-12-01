// ★ Bonus: animación de entrada al hacer scroll.
// La animación es la utilidad animate-entrada, registrada en @theme
// (--animate-entrada + @keyframes entrada en estilos.css). Este módulo solo
// decide CUÁNDO se aplica: cuando cada elemento [data-aparecer] entra en
// pantalla. El escalonado lo dan las clases retraso-* del HTML.
//
// Mejora progresiva: sin JS, o con «reducir movimiento» activado en el sistema,
// no se oculta nada y la página se ve entera desde el principio.

export function iniciarAparicion() {
  const elementos = document.querySelectorAll("[data-aparecer]");
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducirMovimiento || !("IntersectionObserver" in window)) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.remove("opacity-0");
        entrada.target.classList.add("animate-entrada");
        observador.unobserve(entrada.target); // solo la primera vez
      }
    },
    // Se dispara cuando el elemento ya asoma un 10 % por encima del borde inferior
    { rootMargin: "0px 0px -10% 0px" },
  );

  for (const elemento of elementos) {
    elemento.classList.add("opacity-0");
    observador.observe(elemento);
  }
}
