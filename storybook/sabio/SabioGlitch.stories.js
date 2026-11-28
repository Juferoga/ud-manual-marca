import { crearSabio, RETRATOS } from "../../identidad-complementaria/sabio-glitch.js";
import { abrirMicrofono, microfonoAbierto } from "../../identidad-complementaria/microfono.js";
import { html } from "../marca.js";

// Ícono propio de voz (marca-digital/iconos/voz.svg); las ondas se encienden mientras escucha.
const VOZ = '<svg class="icono-voz" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5 11.5a7 7 0 0 0 14 0"/><path d="M12 18.5V21.5M8.5 21.5h7"/><path class="onda" d="M1.5 9v5M22.5 9v5"/></svg>';

// Storybook empaqueta el módulo: los retratos se sirven aparte en identidad-complementaria/retratos/.
const BASE = "identidad-complementaria/retratos/";
const FONDOS = { Transparente: "transparent", Blanco: "#FFFFFF", Negro: "#000000", Rojo: "#E4032E" };
let actual = null;

/**
 * **Identidad complementaria animada.** El recurso del Sabio Caldas de la Guía de imagen digital 2026 (pp. 10-11):
 * retrato en semitono con cuadros rojos y negros sobre una retícula, ahora en canvas y con movimiento.
 *
 * - **glitch**: sincronización celda por celda, después ráfagas de interferencia (cortes desplazados, eco rojo,
 *   bloques que saltan) y datos de Caldas que se escriben solos. Pase el puntero por el retrato.
 * - **sutil**: sincroniza y los bloques derivan despacio, sin ráfagas. Para fondos de presentación.
 * - **guia**: la composición quieta, como en la guía.
 *
 * Con **Reaccionar a la voz** el retrato sube la interferencia con el volumen y los picos de voz disparan ráfagas
 * (el audio no se graba ni sale del navegador).
 *
 * Retratos antiguos en dominio público (créditos en `identidad-complementaria/retratos/CREDITOS.md`). Es un
 * **recurso gráfico**, no la marca: el logo U. Distrital y el escudo nunca se animan. Úselo en eventos, presentaciones
 * divulgativas, bienestar y campañas, como indica la guía.
 *
 * ```js
 * import { crearSabio, RETRATOS } from "https://juferoga.github.io/ud-manual-marca/identidad-complementaria/sabio-glitch.js";
 * const sabio = await crearSabio(document.querySelector("canvas"), { retrato: RETRATOS.espinosa, modo: "glitch" });
 * ```
 */
export default {
  title: "Identidad complementaria/Sabio glitch",
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  argTypes: {
    retrato: { control: "select", options: Object.keys(RETRATOS), description: Object.entries(RETRATOS).map(([k, r]) => `${k}: ${r.titulo}`).join(" · ") },
    modo: { control: "inline-radio", options: ["glitch", "sutil", "guia"] },
    intensidad: { control: { type: "range", min: 0, max: 1, step: 0.05 } },
    celdas: { control: { type: "range", min: 5, max: 16, step: 1 }, description: "Columnas de la retícula" },
    bloques: { control: { type: "range", min: 0, max: 30, step: 1 } },
    fondo: { control: "select", options: Object.keys(FONDOS) },
    formato: { control: "inline-radio", options: ["4:5", "1:1", "9:16", "16:9"] },
    datos: { control: "boolean" },
    hud: { control: "boolean" },
    semilla: { control: "number" },
  },
  args: { retrato: "espinosa", modo: "glitch", intensidad: 0.6, celdas: 9, bloques: 14, fondo: "Transparente", formato: "4:5", datos: true, hud: true, semilla: 1816 },
  render: (a) => {
    actual?.destruir();
    const [rw, rh] = a.formato.split(":").map(Number);
    const ancho = rw >= rh ? 640 : 420;
    const el = html(`<div style="display:grid;gap:12px;justify-items:center">
      <canvas class="sabio" style="width:${ancho}px;aspect-ratio:${rw}/${rh};display:block;border-radius:6px;
        background:${a.fondo === "Transparente" ? "repeating-conic-gradient(#f1f1f1 0 25%, #fff 0 50%) 0 0/20px 20px" : FONDOS[a.fondo]}"></canvas>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <button class="ud-copiar" data-a="recomponer">Recomponer</button>
        <button class="ud-copiar" data-a="reiniciar">Repetir sincronización</button>
        <button class="ud-copiar" data-a="png">Descargar PNG</button>
        <button class="ud-copiar" data-a="video">Grabar video (6 s)</button>
        <button class="ud-copiar boton-voz-sb" data-a="voz">${VOZ}<span>Reaccionar a la voz</span></button>
      </div></div>`);
    const canvas = el.querySelector("canvas");
    const listo = crearSabio(canvas, {
      retrato: RETRATOS[a.retrato], base: BASE, modo: a.modo, intensidad: a.intensidad, celdas: a.celdas,
      bloques: a.bloques, fondo: FONDOS[a.fondo], datos: a.datos, hud: a.hud, semilla: a.semilla,
    }).then((s) => (actual = s));
    el.addEventListener("click", async (e) => {
      const boton = e.target.closest("[data-a]");
      const accion = boton?.dataset.a;
      if (!accion) return;
      const s = await listo;
      if (accion === "voz") {
        const mic = microfonoAbierto();
        if (mic) { mic.cerrar(); s.configurar({ audio: null }); boton.classList.remove("activa"); boton.querySelector("span").textContent = "Reaccionar a la voz"; }
        else { s.configurar({ audio: await abrirMicrofono() }); boton.classList.add("activa"); boton.querySelector("span").textContent = "Escuchando… (clic para parar)"; }
      }
      if (accion === "recomponer") s.recomponer();
      if (accion === "reiniciar") s.reiniciar();
      if (accion === "png") Object.assign(document.createElement("a"), { href: s.png(), download: `sabio-${a.retrato}.png` }).click();
      if (accion === "video") {
        const b = boton;
        const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
        const partes = [];
        rec.ondataavailable = (ev) => partes.push(ev.data);
        rec.onstop = () => {
          Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(partes, { type: "video/webm" })), download: `sabio-${a.retrato}.webm` }).click();
          b.textContent = "Grabar video (6 s)";
        };
        s.reiniciar();
        rec.start();
        b.textContent = "Grabando…";
        setTimeout(() => rec.stop(), 6000);
      }
    });
    return el;
  },
};

export const Glitch = {};
export const Grabado1884 = { name: "Grabado de 1884", args: { retrato: "grabado1884", semilla: 7 } };
export const SobreNegro = { name: "Sobre negro", args: { retrato: "rodriguez", fondo: "Negro", intensidad: 0.8 } };
export const SobreRojo = { name: "Sobre rojo", args: { retrato: "sabio", fondo: "Rojo", semilla: 42 } };
export const Sutil = { args: { modo: "sutil", datos: false, hud: false } };
export const ComoLaGuia = { name: "Como la guía (quieto)", args: { modo: "guia", hud: false, datos: false } };
export const Urdaneta = { name: "Caldas marcha al suplicio (Urdaneta, 1880)", args: { retrato: "urdaneta", formato: "16:9", celdas: 14, bloques: 20, intensidad: 0.85 } };
export const Historia = { name: "Historia de Instagram 9:16", args: { formato: "9:16", celdas: 7, retrato: "grabado1884", fondo: "Blanco" } };
