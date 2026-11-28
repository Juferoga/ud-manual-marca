import { html } from "../marca.js";

/**
 * La marca va siempre **completa y con sus proporciones originales**. No se permite desintegrarla, usarla
 * parcialmente, difuminarla, sombrearla, texturizarla, tramarla, animarla, ponerla en perspectiva ni ensancharla o
 * alargarla. Tampoco cambiar sus colores ni ponerla sin contraste suficiente.
 */
export default {
  title: "Marca U. Distrital/Usos prohibidos",
  parameters: { layout: "padded", controls: { disable: true } },
};

const CASOS = [
  ["Ensanchada", "transform:scaleX(1.45)"],
  ["Alargada", "transform:scaleY(1.6)"],
  ["En perspectiva", "transform:perspective(300px) rotateY(35deg)"],
  ["Rotada", "transform:rotate(-12deg)"],
  ["Con sombra", "filter:drop-shadow(6px 6px 3px rgba(0,0,0,.55))"],
  ["Difuminada", "filter:blur(2.5px)"],
  ["Otro color", "filter:hue-rotate(140deg)"],
  ["Uso parcial", "clip-path:inset(0 45% 0 0)"],
  ["Con trama", "-webkit-mask:repeating-linear-gradient(90deg,#000 0 3px,transparent 3px 6px);mask:repeating-linear-gradient(90deg,#000 0 3px,transparent 3px 6px)"],
  ["Transparente", "opacity:.35"],
];

export const Prohibiciones = {
  render: () => html(`<div class="ud-rejilla">
    ${CASOS.map(([n, css]) => `<div class="ud-celda ud-prohibido" style="background:#fff;border:1px solid #e2e2e2">
        <img src="marca/svg/udistrital-color.svg" style="height:48px;${css}" alt="${n}" /><small>${n}</small></div>`).join("")}
    <div class="ud-celda ud-prohibido" style="background:#ffdf05"><img src="marca/svg/udistrital-negativo.svg" style="height:48px" alt="Sin contraste" /><small>Sin contraste</small></div>
    <div class="ud-celda ud-prohibido" style="background:url('marca/png/udistrital-color-480px.png') center/60px repeat;"><img src="marca/svg/udistrital-color.svg" style="height:48px" alt="Fondo recargado" /><small>Fondo recargado</small></div>
  </div>`),
};

export const Correcto = {
  render: () => html(`<div class="ud-rejilla">
    <div class="ud-celda" style="background:#fff;border:1px solid #e2e2e2"><img src="marca/svg/udistrital-color.svg" style="height:48px" /><small>Color sobre blanco</small></div>
    <div class="ud-celda" style="background:#e4032e"><img src="marca/svg/udistrital-negativo.svg" style="height:48px" /><small style="color:#fff">Negativo sobre rojo</small></div>
    <div class="ud-celda" style="background:#ffdf05"><img src="marca/svg/udistrital-negro.svg" style="height:48px" /><small>Negro sobre amarillo</small></div>
  </div>`),
};
