// La lista de la compra vive en el localStorage del navegador (como la de la
// M3): no hay usuarios ni base de datos, y así sobrevive a recargar la página.
// Solo se guarda qué recetas y cuántas raciones; los ingredientes los calcula
// el servidor en POST /api/lista-compra.

export type Pedido = { slug: string; raciones: number };

const CLAVE = "la-despensa:lista";
const EVENTO = "la-despensa:lista-cambiada";
const VACIA: Pedido[] = [];

// useSyncExternalStore necesita que getSnapshot devuelva LA MISMA referencia
// mientras no cambie nada; si no, entra en un bucle de renders. Por eso se
// guarda la última lectura junto al texto del que salió.
let ultimoTexto: string | null = null;
let ultimaLista: Pedido[] = VACIA;

function esPedido(x: unknown): x is Pedido {
  return (
    typeof x === "object" &&
    x !== null &&
    typeof (x as Pedido).slug === "string" &&
    Number.isInteger((x as Pedido).raciones) &&
    (x as Pedido).raciones >= 1
  );
}

export function leerLista(): Pedido[] {
  const texto = localStorage.getItem(CLAVE);
  if (texto === ultimoTexto) return ultimaLista;
  ultimoTexto = texto;
  try {
    const datos: unknown = texto ? JSON.parse(texto) : [];
    // Si alguien ha tocado el localStorage a mano, se descarta lo que no encaja.
    ultimaLista = Array.isArray(datos) ? datos.filter(esPedido) : VACIA;
  } catch {
    ultimaLista = VACIA;
  }
  return ultimaLista;
}

export function leerListaServidor(): Pedido[] {
  return VACIA; // en el servidor no hay localStorage: la lista empieza vacía
}

function escribir(lista: Pedido[]) {
  localStorage.setItem(CLAVE, JSON.stringify(lista));
  window.dispatchEvent(new Event(EVENTO));
}

export function suscribirse(avisar: () => void): () => void {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar); // cambios desde otra pestaña
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Añade la receta o, si ya estaba, cambia sus raciones. */
export function ponerEnLista(slug: string, raciones: number) {
  const lista = leerLista();
  const resto = lista.filter((p) => p.slug !== slug);
  escribir([...resto, { slug, raciones }]);
}

export function quitarDeLista(...slugs: string[]) {
  escribir(leerLista().filter((p) => !slugs.includes(p.slug)));
}

export function vaciarLista() {
  escribir([]);
}
