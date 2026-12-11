import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup(); // desmonta lo que haya pintado RTL
  vi.unstubAllGlobals(); // devuelve el fetch de verdad si un test lo cambió
  vi.restoreAllMocks();
  if (typeof localStorage !== "undefined") localStorage.clear();
});
