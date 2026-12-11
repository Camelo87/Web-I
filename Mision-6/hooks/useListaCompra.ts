"use client";

import { useSyncExternalStore } from "react";
import { leerLista, leerListaServidor, suscribirse } from "@/lib/listaLocal";

/** La lista guardada en localStorage, sincronizada entre componentes y pestañas. */
export function useListaCompra() {
  return useSyncExternalStore(suscribirse, leerLista, leerListaServidor);
}
