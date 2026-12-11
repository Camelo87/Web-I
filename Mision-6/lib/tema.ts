// Tres estados de tema (lo que me sugirieron en la M5): claro, oscuro o
// «sistema» (sin clase, manda prefers-color-scheme en el CSS).

export const TEMAS = { claro: "Claro", oscuro: "Oscuro", sistema: "Sistema" } as const;
export type Tema = keyof typeof TEMAS;

export const CLAVE_TEMA = "la-despensa:tema";

/** Clase que lleva <html> para cada tema. "sistema" no lleva ninguna. */
export function claseDeTema(tema: Tema): string | null {
  return tema === "claro" ? "tema-claro" : tema === "oscuro" ? "tema-oscuro" : null;
}

/**
 * Script en línea para el <head>: se ejecuta antes de pintar, pone la clase
 * del tema guardado (sin destello) y marca <html class="con-js"> para que el
 * selector solo se enseñe si hay JavaScript.
 * Repite claseDeTema a mano porque va como texto, no como módulo.
 */
export const SCRIPT_TEMA = `(function(){var h=document.documentElement;h.classList.add("con-js");try{var t=localStorage.getItem(${JSON.stringify(
  CLAVE_TEMA,
)});if(t==="claro")h.classList.add("tema-claro");else if(t==="oscuro")h.classList.add("tema-oscuro");}catch(e){}})();`;
