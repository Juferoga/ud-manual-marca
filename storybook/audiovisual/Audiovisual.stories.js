import { DIGITAL, html } from "../marca.js";

const COLORES = Object.fromEntries([...DIGITAL.principales, ...DIGITAL.secundarios].map((c) => [c.nombre, c.hex]));
const FORMATO = { Horizontal: [1920, 1080], Vertical: [1080, 1920] };

/**
 * **Créditos y subtítulos** (Guía 2026, pp. 45-49), a escala sobre un cuadro de 1920 × 1080 o 1080 × 1920:
 *
 * - Márgenes de al menos **70 px** (línea punteada).
 * - Créditos en el **tercio inferior**. El recuadro del nombre va arriba, ligeramente superpuesto al del cargo, en
 *   un color de la paleta con texto blanco o negro; el del cargo siempre blanco con texto negro. Entran con
 *   **aparición progresiva** y no tienen animación de salida.
 * - Subtítulos **blancos con borde negro**, abajo, sin animación. Tipografía de al menos 8 pt.
 * - La marca, en transmisiones y videos protocolarios, arriba a la izquierda durante todo el video.
 */
export default {
  title: "Audiovisual/Créditos y subtítulos",
  parameters: { layout: "padded" },
  argTypes: {
    formato: { control: "inline-radio", options: Object.keys(FORMATO) },
    nombre: { control: "text" },
    cargo: { control: "text" },
    color: { control: "select", options: Object.keys(COLORES) },
    subtitulo: { control: "text" },
    marca: { control: "boolean", description: "Marca arriba a la izquierda (transmisiones y videos protocolarios)" },
  },
  args: {
    formato: "Horizontal",
    nombre: "Nombre Apellido",
    cargo: "Cargo o rol",
    color: "Rojo",
    subtitulo: "",
    marca: true,
  },
  render: ({ formato, nombre, cargo, color, subtitulo, marca }) => {
    const [w, h] = FORMATO[formato];
    const escala = Math.min(820 / w, 620 / h);
    const bg = COLORES[color];
    const tinta = ["#FFDF05"].includes(bg) ? "#000" : "#fff";
    const m = 70;
    const base = Math.min(w, h);
    return html(`<div>
      <div style="width:${w * escala}px;height:${h * escala}px;overflow:hidden;border-radius:4px">
        <div class="ud-video" style="width:${w}px;height:${h}px;transform:scale(${escala});transform-origin:0 0;
             background:linear-gradient(160deg,#5b5b5b,#262626)">
          ${marca ? `<img src="marca/svg/udistrital-color.svg" style="position:absolute;left:${m}px;top:${m}px;height:${base * 0.06}px" />` : ""}
          <div style="position:absolute;inset:${m}px;outline:3px dashed rgba(255,255,255,.35)"></div>
          <div style="position:absolute;left:0;right:0;top:${(h * 2) / 3}px;border-top:3px solid rgba(228,3,46,.8)"></div>
          <span style="position:absolute;right:${m}px;top:${(h * 2) / 3 - 40}px;color:#E4032E;font:700 30px Montserrat">1/3</span>
          ${nombre || cargo ? `<div class="ud-credito animado" style="left:${m}px;top:${(h * 2) / 3 + 30}px;font-size:${base * 0.035}px">
            <span class="nombre" style="background:${bg};color:${tinta}">${nombre}</span>
            <span class="cargo">${cargo}</span>
          </div>` : ""}
          ${subtitulo ? `<div class="ud-subtitulo" style="bottom:${m}px;padding:0 ${m}px;font-size:${base * 0.04}px">${subtitulo}</div>` : ""}
        </div>
      </div>
      <p class="ud-medida">${w} × ${h} px · margen 70 px · línea roja: tercio inferior</p></div>`);
  },
};

export const CreditoHorizontal = { name: "Crédito horizontal" };
export const CreditoVertical = { name: "Crédito vertical", args: { formato: "Vertical", color: "Morado" } };
export const Subtitulos = {
  name: "Subtítulos",
  args: { subtitulo: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt", nombre: "", cargo: "" },
};
