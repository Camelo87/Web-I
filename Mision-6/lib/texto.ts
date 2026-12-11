/** "Jamón Serrano " → "jamon serrano": minúsculas, sin tildes y sin espacios sobrantes. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
