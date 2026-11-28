import { DIGITAL, html, marcacion } from "../marca.js";

const FORMATOS = {
  "Post Instagram y Facebook": [1080, 1350],
  "Historia de Instagram": [1080, 1920],
  "Fondo de pantalla, cartelera o presentación": [1920, 1080],
  "Banner del portal": [1700, 400],
  "Noticia del portal": [600, 400],
};
const COLORES = Object.fromEntries([...DIGITAL.principales, ...DIGITAL.secundarios].map((c) => [c.nombre, c.hex]).concat([["Blanco", "#FFFFFF"]]));
const OSCURO = (hex) => !["#FFFFFF", "#FFDF05"].includes(hex);

/**
 * Formatos digitales de la guía (pp. 31-34) con la marca puesta como en los ejemplos: arriba a la izquierda, con
 * márgenes de al menos 70 px. Es un boceto para medir, no un diseño terminado: las piezas reales llevan fotografía
 * propia de la comunidad universitaria.
 */
export default {
  title: "Aplicaciones/Formatos digitales",
  parameters: { layout: "padded" },
  argTypes: {
    formato: { control: "select", options: Object.keys(FORMATOS) },
    fondo: { control: "select", options: Object.keys(COLORES) },
    marca: { control: "inline-radio", options: ["U. Distrital", "Marcación de la facultad"] },
    titulo: { control: "text" },
    pie: { control: "text", description: "Programa o unidades que organizan, en mayúsculas" },
  },
  args: {
    formato: "Post Instagram y Facebook",
    fondo: "Rojo",
    marca: "U. Distrital",
    titulo: "Semana de la investigación",
    pie: "MAESTRÍA EN CIENCIAS DE LA INFORMACIÓN Y LAS COMUNICACIONES",
  },
  render: ({ formato, fondo, marca, titulo, pie }) => {
    const [w, h] = FORMATOS[formato];
    const bg = COLORES[fondo];
    const uso = OSCURO(bg) ? "negativo" : bg === "#FFDF05" ? "negro" : "color";
    const tinta = OSCURO(bg) ? "#fff" : "#000";
    const escala = Math.min(560 / w, 560 / h);
    const m = 70;
    const corto = Math.min(w, h);
    const pieza = html(`<div>
      <div class="ud-pieza-marco" style="width:${w * escala}px;height:${h * escala}px">
        <div class="ud-pieza" style="width:${w}px;height:${h}px;background:${bg};transform:scale(${escala})">
          <div class="logo" style="position:absolute;left:${m}px;top:${m}px"></div>
          <div style="position:absolute;left:${m}px;right:${m}px;top:50%;transform:translateY(-50%);color:${tinta};
                      font:800 ${corto * 0.09}px/1.05 Montserrat">${titulo}</div>
          <div style="position:absolute;left:${m}px;right:${m}px;bottom:${m * 0.7}px;color:${tinta};opacity:.9;
                      font:600 ${Math.max(18, corto * 0.022)}px Montserrat;letter-spacing:.04em">${pie}</div>
          <div style="position:absolute;inset:${m}px;outline:2px dashed ${tinta};opacity:.25"></div>
        </div>
      </div>
      <p class="ud-medida">${formato}: ${w} × ${h} px · margen de ${m} px (línea punteada) · uso ${uso}</p></div>`);
    const alto = corto * 0.075;
    const logo = marca === "U. Distrital"
      ? html(`<img src="marca/svg/udistrital-${uso}.svg" style="height:${alto}px;display:block" />`)
      : marcacion({ generica: "Facultad de", nombre: "Ingeniería", uso, alto }).el;
    pieza.querySelector(".logo").append(logo);
    return pieza;
  },
};

export const Post = {};
export const Historia = { args: { formato: "Historia de Instagram", fondo: "Morado" } };
export const Presentacion = { name: "Presentación 16:9", args: { formato: "Fondo de pantalla, cartelera o presentación", fondo: "Blanco", marca: "Marcación de la facultad" } };
export const Banner = { args: { formato: "Banner del portal", fondo: "Negro", titulo: "¡Inscripciones abiertas!" } };

/**
 * **Imágenes de perfil** (p. 35): solo la versión abreviada, en blanco o negro sobre un fondo plano o degradado de
 * la paleta, con contraste suficiente.
 */
export const Avatares = {
  name: "Imágenes de perfil",
  parameters: { controls: { disable: true } },
  render: () => {
    const fondos = [
      ["#E4032E", "negativo"], ["#000", "negativo"], ["#7F0087", "negativo"], ["#1291C0", "negativo"],
      ["linear-gradient(135deg,#E4032E,#FFDF05)", "negativo"], ["linear-gradient(135deg,#7F0087,#E4032E)", "negativo"],
      ["#FFDF05", "negro"],
    ];
    return html(`<div style="display:flex;gap:22px;flex-wrap:wrap">${fondos.map(([bg, u]) =>
      `<div style="width:120px;height:120px;border-radius:50%;background:${bg};display:grid;place-items:center">
         <img src="marca/svg/ud-${u}.svg" style="width:74px" /></div>`).join("")}</div>`);
  },
};

/**
 * **Cobranding** (pp. 27-30). Con un aliado: horizontal, U. Distrital primero y sin líneas divisorias, solo el área de
 * seguridad. Con dos o más: U. Distrital arriba a la izquierda y los demás abajo. Con otras universidades o IES se usa
 * el **escudo**, no la marca U. Distrital.
 */
export const Cobranding = {
  parameters: { controls: { disable: true } },
  render: () => {
    const aliado = (n) => `<div style="height:44px;padding:0 16px;border:2px solid #bbb;border-radius:4px;display:grid;place-items:center;font:700 14px Montserrat;color:#888">ALIADO ${n}</div>`;
    return html(`<div style="display:grid;gap:28px">
      <div><div style="display:flex;align-items:center;gap:44px;padding:28px;background:#fff;border:1px solid #e2e2e2;border-radius:8px;width:fit-content">
        <img src="marca/svg/udistrital-color.svg" style="height:44px" />${aliado(1)}</div>
        <p class="ud-medida">U. Distrital + un logo externo: separación = área de seguridad (X)</p></div>
      <div><div style="padding:28px;background:#fff;border:1px solid #e2e2e2;border-radius:8px;width:460px;height:240px;position:relative;box-sizing:border-box">
        <img src="marca/svg/udistrital-color.svg" style="height:40px" />
        <div style="position:absolute;left:28px;right:28px;bottom:24px;display:flex;justify-content:space-between">${aliado(1)}${aliado(2)}${aliado(3)}</div></div>
        <p class="ud-medida">U. Distrital + dos o más: la marca arriba a la izquierda, los aliados abajo</p></div>
    </div>`);
  },
};
