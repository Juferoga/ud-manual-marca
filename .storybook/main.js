/** Storybook del manual de marca UD. Historias y documentación en ../storybook/. */
import remarkGfm from "remark-gfm";

export default {
  framework: { name: "@storybook/html-vite", options: {} },
  stories: ["../storybook/**/*.mdx", "../storybook/**/*.stories.js"],
  addons: [
    {
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } }, // tablas en MDX
    },
  ],
  staticDirs: [
    { from: "../storybook/.generado", to: "/" },
    { from: "../storybook/ejemplos", to: "/ejemplos" },
    { from: "../identidad-complementaria", to: "/identidad-complementaria" },
    { from: "../marca-digital", to: "/marca-digital" },
    { from: "../piezas", to: "/piezas" },
    { from: "../transmision", to: "/transmision" },
    { from: "../hipsometro", to: "/hipsometro" },
  ],
  core: { disableTelemetry: true },
};
