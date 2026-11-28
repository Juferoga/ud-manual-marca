import "../storybook/ud.css";

/** @type { import('@storybook/html-vite').Preview } */
export default {
  parameters: {
    layout: "centered",
    controls: { expanded: true },
    backgrounds: { disable: true },
    options: {
      storySort: {
        order: ["Inicio", "Cuál usar", "Marca U. Distrital", "Escudo", "Identidad complementaria", "Fundamentos", "Aplicaciones", "Audiovisual", "Transmisión", "Plantillas"],
      },
    },
  },
};
