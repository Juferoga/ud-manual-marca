import { FONDOS, VERSIONES, html, svg } from "../marca.js";

/**
 * La marca gráfica U. Distrital (Guía de imagen digital 2026, pp. 8-15). Se elige la **versión** y el **fondo**;
 * el uso (color, negativo o negro) se ajusta solo al fondo, como pide la guía, salvo que se fuerce con «uso».
 * Los archivos están en `marca-digital/svg`, `pdf` y `png`.
 */
export default {
  title: "Marca U. Distrital/Versiones",
  tags: ["autodocs"],
  argTypes: {
    version: { control: "select", options: Object.keys(VERSIONES) },
    fondo: { control: "select", options: Object.keys(FONDOS) },
    uso: { control: "inline-radio", options: ["automático", "color", "negativo", "negro"] },
    ancho: { control: { type: "range", min: 40, max: 900, step: 10 }, description: "Ancho en px" },
  },
  args: { version: "U. Distrital (estándar)", fondo: "Blanco", uso: "automático", ancho: 420 },
  render: ({ version, fondo, uso, ancho }) => {
    const v = VERSIONES[version];
    const f = FONDOS[fondo];
    const u = uso === "automático" ? f.uso : uso;
    const bajo = ancho < v.minimo;
    const el = html(`<div>
      <div class="ud-escena" style="background:${f.bg}">
        <img src="${svg(v.archivo, u)}" alt="${version}" style="width:${ancho}px" />
      </div>
      <p class="ud-pie">${version} · uso ${u} · ${ancho} px de ancho · archivo <code>${v.archivo}-${u}.svg</code></p>
      ${bajo ? `<p class="ud-aviso">Por debajo del tamaño mínimo: ${Math.ceil(v.minimo)} px de ancho para esta versión.</p>` : ""}
    </div>`);
    return el;
  },
};

export const Estandar = { name: "Estándar" };
export const Abreviada = { args: { version: "UD (abreviada)", ancho: 200 } };
export const Marcacion = { name: "Marcación de la facultad", args: { version: "UD Facultad de Ingeniería (marcación)", ancho: 460 } };
export const NegativoSobreRojo = { name: "Negativo sobre rojo", args: { fondo: "Rojo" } };
export const SobreDegradado = { name: "Sobre degradado", args: { fondo: "Degradado rojo-morado", version: "UD (abreviada)", ancho: 200 } };
export const DemasiadoPequena = { name: "Demasiado pequeña", args: { ancho: 90 } };

/** Las tres versiones en sus tres usos, cada una sobre el fondo que le corresponde. */
export const Todas = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => {
    const usos = [["color", "#FFFFFF"], ["negativo", "#000000"], ["negro", "#F2F2F2"]];
    const celdas = Object.entries(VERSIONES).flatMap(([nombre, v]) =>
      usos.map(([u, bg]) => `<div class="ud-celda" style="background:${bg};${bg === "#FFFFFF" ? "border:1px solid #e2e2e2" : ""}">
        <img src="${svg(v.archivo, u)}" alt="${nombre} ${u}" style="height:${v.archivo === "ud" ? 70 : 50}px" />
        <small style="color:${u === "negativo" ? "#fff" : "#000"}">${v.archivo}-${u}</small></div>`));
    return html(`<div class="ud-rejilla">${celdas.join("")}</div>`);
  },
};
