import { VERSIONES, html, svg } from "../marca.js";

/**
 * **Área de seguridad** (p. 14): la altura de la marca (X) queda libre de cualquier elemento en sus cuatro lados.
 * **Tamaño mínimo**: 120 px de ancho la versión estándar y 50 px la abreviada.
 */
export default {
  title: "Marca U. Distrital/Área de seguridad y tamaño mínimo",
  argTypes: {
    version: { control: "select", options: Object.keys(VERSIONES) },
    alto: { control: { type: "range", min: 20, max: 160, step: 2 }, description: "Altura X de la marca en px" },
  },
  args: { version: "U. Distrital (estándar)", alto: 80 },
  render: ({ version, alto }) => {
    const v = VERSIONES[version];
    const ancho = alto * v.proporcion;
    const x = alto;
    return html(`<div style="text-align:center">
      <div class="ud-seguridad" style="padding:${x}px">
        <img src="${svg(v.archivo, "color")}" style="height:${alto}px" alt="${version}" />
        <span class="x" style="left:${x / 2 - 4}px;top:50%">X</span>
        <span class="x" style="right:${x / 2 - 4}px;top:50%">X</span>
        <span class="x" style="top:${x / 2 - 8}px;left:50%">X</span>
        <span class="x" style="bottom:${x / 2 - 8}px;left:50%">X</span>
      </div>
      <p class="ud-pie">Marca de ${Math.round(ancho)} × ${alto} px · caja total con el área de seguridad:
        ${Math.round(ancho + 2 * x)} × ${3 * alto} px</p>
      <p class="ud-aviso ${ancho < v.minimo ? "" : "ud-ok"}">${ancho < v.minimo
        ? `Muy pequeña: esta versión pide al menos ${Math.ceil(v.minimo)} px de ancho.`
        : `Tamaño válido (mínimo ${Math.ceil(v.minimo)} px de ancho).`}</p>
    </div>`);
  },
};

export const Estandar = { name: "Estándar" };
export const Abreviada = { args: { version: "UD (abreviada)", alto: 60 } };
export const BajoElMinimo = { name: "Bajo el mínimo", args: { alto: 24 } };
