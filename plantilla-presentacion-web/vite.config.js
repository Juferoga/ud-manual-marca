import { defineConfig } from "vite";
import { resolve } from "node:path";

// Base relativa: la compilación funciona en cualquier ruta (por ejemplo GitHub Pages en /<repositorio>/).
// Tres páginas: la presentación (index.html), la misma en estilo glitch (glitch.html) y el guion (guion.html).
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        guion: resolve(import.meta.dirname, "guion.html"),
        glitch: resolve(import.meta.dirname, "glitch.html"),
      },
    },
  },
});
