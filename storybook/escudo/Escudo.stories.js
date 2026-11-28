import { html } from "../marca.js";

/**
 * El **escudo** es la representación protocolaria, jurídica y solemne de la Universidad (Acuerdo 011 de 2015,
 * Manual de Imagen Institucional). Uso exclusivo en diplomas, actas de grado, invitaciones protocolarias, actos
 * administrativos, comunicaciones rectorales, convenios, sellos, publicaciones académicas oficiales, la página web
 * oficial y el cobranding con otras universidades o IES.
 *
 * Originales (AI, CDR, TIF, SVG, PNG) en la carpeta `UD LOGOS/` del repositorio; aquí se muestran los PNG.
 */
export default {
  title: "Escudo/Versiones",
  parameters: { layout: "padded", controls: { disable: true } },
};

const celda = (archivo, nombre, bg = "#fff", alto = 130) =>
  `<div class="ud-celda" style="background:${bg};${bg === "#fff" ? "border:1px solid #e2e2e2" : ""}">
    <img src="escudo/${archivo}" alt="${nombre}" style="max-height:${alto}px" />
    <small style="color:${bg === "#fff" ? "#000" : "#fff"}">${nombre}</small></div>`;

export const Versiones = {
  render: () => html(`<div class="ud-rejilla">
    ${celda("color.png", "Color")}
    ${celda("color-vertical.png", "Color vertical")}
    ${celda("color-horizontal.png", "Color horizontal", "#fff", 90)}
    ${celda("linea-vertical.png", "Línea vertical")}
    ${celda("linea-horizontal.png", "Línea horizontal", "#fff", 90)}
    ${celda("linea-negro.png", "Línea negro")}
    ${celda("invertido-vertical.png", "Invertido vertical", "#373435")}
    ${celda("invertido-horizontal.png", "Invertido horizontal", "#ED3237", 90)}
    ${celda("circular-color.png", "Circular color")}
    ${celda("circular-negro.png", "Circular negro")}
    ${celda("acreditacion-vertical.png", "Acreditación vertical")}
    ${celda("acreditacion-horizontal.png", "Acreditación horizontal", "#fff", 90)}
  </div>`),
};

/**
 * La **identidad complementaria** (el Sabio Caldas) es para eventos culturales, congresos, bienestar, material POP y
 * presentaciones divulgativas (Guía 2026, pp. 10-11). La versión de la guía, con la trama roja y negra, la entrega el
 * Grupo de Comunicaciones; aquí está el retrato del kit anterior.
 */
export const SabioCaldas = {
  name: "Sabio Caldas (identidad complementaria)",
  render: () => html(`<div class="ud-rejilla">${celda("sabio-caldas.png", "Sabio Caldas", "#fff", 220)}</div>`),
};
