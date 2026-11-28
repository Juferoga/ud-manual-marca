// Módulos de marco: comportamiento propio de un marco (gráficos animados, escenas, demos).
// Un marco lo pide con data-modulo="nombre" y main.js llama, si existen:
//
//   montar(el)        una sola vez al arrancar (preparar el SVG, crear un canvas...)
//   entrar(el, paso)  cuando la cámara llega al marco
//   paso(el, n)       en cada paso del marco (n = 0, 1, 2...)
//   salir(el)         cuando la cámara se va a otro marco
//   pasos             pasos extra que aporta el módulo: un número o una función (el) => número
//
// Los gráficos y escenas 3D de un proyecto real van aquí o en archivos aparte que se registran en este objeto
// (en el proyecto de origen: src/graficos.js y src/tres.js). Ejemplo mínimo: barras que crecen al entrar y se
// resaltan una por paso.
import gsap from "gsap";
import { crearSabio, RETRATOS } from "./sabio/sabio-glitch.js";
import { crearHipsometro } from "./sabio/hipsometro.js";

const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

const barras = {
  // Guarda la altura final de cada barra: al entrar crecen desde la base (atributos y/height, sin transformar el SVG).
  montar(el) {
    for (const r of el.querySelectorAll(".barra rect")) {
      r.dataset.y = r.getAttribute("y");
      r.dataset.h = r.getAttribute("height");
    }
  },
  entrar(el, paso) {
    const rs = [...el.querySelectorAll(".barra rect")];
    for (const r of rs) {
      const base = +r.dataset.y + +r.dataset.h;
      gsap.fromTo(r, { attr: { y: base, height: 0 } }, { attr: { y: +r.dataset.y, height: +r.dataset.h }, duration: reducido ? 0 : 0.9, ease: "power3.out", delay: reducido ? 0 : 0.5 + rs.indexOf(r) * 0.08, overwrite: true });
    }
    this.paso(el, paso);
  },
  // Paso n > 0: resalta la barra n (data-orden="n"); en el paso 0 todas quedan en su color.
  paso(el, n) {
    for (const g of el.querySelectorAll(".barra")) g.classList.toggle("apagada", n > 0 && +g.dataset.orden !== n);
  },
  salir() {},
};

// Identidad complementaria animada (copia de ../identidad-complementaria/sabio-glitch.js; los retratos están en
// public/img/sabio/). El marco lleva <canvas class="sabio" data-retrato="espinosa" data-modo="glitch">. Al entrar
// se sincroniza; al salir queda quieto en su composición final para no gastar CPU fuera de cámara.
const sabio = {
  montar(el) {
    const c = el.querySelector("canvas.sabio");
    if (!c) return;
    el._sabio = crearSabio(c, {
      base: "img/sabio/",
      retrato: RETRATOS[c.dataset.retrato] || RETRATOS.espinosa,
      modo: c.dataset.modo || "glitch",
      intensidad: +(c.dataset.intensidad || 0.6),
      celdas: +(c.dataset.celdas || 9),
      // En el estilo glitch con tema oscuro los marcos son negros: el retrato va sobre negro (trama blanca).
      // glitch.js lo redibuja si cambia el tema.
      fondo: c.dataset.fondo || (document.documentElement.dataset.estilo === "glitch" && document.documentElement.dataset.theme !== "light" ? "#000000" : "transparent"),
    }).then((s) => (s.dibujar(4000), s));
  },
  async entrar(el) { (await el._sabio)?.reiniciar(); },
  paso() {},
  async salir(el) { (await el._sabio)?.dibujar(4000); },
};

// Hipsómetro de Caldas (copia de ../identidad-complementaria/hipsometro.js): el marco lleva
// <canvas class="hipsometro" data-estilo="glitch"> y, al llegar, el marcador recorre Popayán, Quito y Santafé; cada
// paso del marco lo lleva al lugar de data-lugares (separados por comas). Se puede arrastrar.
const hipsometro = {
  montar(el) {
    const c = el.querySelector("canvas.hipsometro");
    if (!c) return;
    const estilo = c.dataset.estilo || (document.documentElement.dataset.estilo === "glitch" ? (document.documentElement.dataset.theme === "light" ? "glitch-claro" : "glitch") : "glitch-claro");
    el._hips = crearHipsometro(c, { estilo });
    el._lugares = (c.dataset.lugares || "").split(",").map((s) => s.trim()).filter(Boolean);
  },
  pasos: (el) => (el.querySelector("canvas.hipsometro")?.dataset.lugares || "").split(",").filter((s) => s.trim()).length,
  entrar(el, paso) { this.paso(el, paso); },
  paso(el, n) { el._hips?.ir(el._lugares[n - 1] || "santafe"); },
  salir() {},
};

export const modulos = { barras, sabio, hipsometro };
