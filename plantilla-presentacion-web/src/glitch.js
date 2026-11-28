// Estilo glitch de la presentación (glitch.html): la identidad complementaria del Sabio Caldas llevada a toda la
// presentación. Se carga después de main.js y solo escucha sus eventos:
//
//   presentacion:marco  { el, anterior, indice, total }   la cámara llega a un marco
//   presentacion:paso   { el, n, nuevos }                 se revela un paso
//
// Efectos: el contenido entra con cortes desplazados y eco rojo, los textos se «decodifican» desde caracteres de
// ruido, los títulos tienen pulsos de interferencia de vez en cuando, cada marco muestra su estado de
// sincronización y los <canvas class="sabio"> dibujan el retrato animado (sabio-glitch.js).
//
// La marca no entra en nada de esto: la marcación de la facultad y el logo U. Distrital van en capas aparte
// (::before del marco y la barra superior) y nunca se animan ni se les aplica efecto. Con prefers-reduced-motion
// no hay animaciones: los textos aparecen completos y los retratos quedan quietos.
import "./glitch.css";
import { crearSabio, RETRATOS } from "./sabio/sabio-glitch.js";
import { abrirMicrofono } from "./sabio/microfono.js";

const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const RUIDO = "█▓▒░<>/\\_=+#*01";
const originales = new WeakMap();
const enCurso = new WeakMap();

// ---------- decodificar: el texto aparece desde ruido, conservando las etiquetas internas ----------
function nodosDeTexto(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? 1 : 2) });
  const out = [];
  while (w.nextNode()) out.push(w.currentNode);
  return out;
}

export function decodificar(el, dur = 650) {
  if (reducido || !el) return;
  cancelAnimationFrame(enCurso.get(el));
  const nodos = nodosDeTexto(el);
  for (const n of nodos) if (!originales.has(n)) originales.set(n, n.nodeValue);
  const umbrales = nodos.map((n) => [...originales.get(n)].map(() => Math.random() * 0.85));
  const t0 = performance.now();
  const paso = (ahora) => {
    const p = Math.max(0, Math.min(1, (ahora - t0) / dur));
    nodos.forEach((n, i) => {
      const o = originales.get(n);
      n.nodeValue = p >= 1 ? o : [...o].map((c, j) => (c === " " || p > umbrales[i][j] ? c : RUIDO[(Math.random() * RUIDO.length) | 0])).join("");
    });
    if (p < 1) enCurso.set(el, requestAnimationFrame(paso));
  };
  enCurso.set(el, requestAnimationFrame(paso));
}

// ---------- títulos con pulso de interferencia (capas ::before/::after con data-texto) ----------
const TITULOS = "h1, h2, .cap-num";
for (const t of document.querySelectorAll(`.frame ${TITULOS}`)) {
  t.classList.add("gt");
  t.dataset.texto = t.textContent.replace(/\s+/g, " ").trim();
}
function pulso(el) {
  if (reducido || !el) return;
  el.classList.remove("glitch-pulso");
  void el.offsetWidth;
  el.classList.add("glitch-pulso");
  setTimeout(() => el.classList.remove("glitch-pulso"), 420);
}

// ---------- estado de sincronización de cada marco ----------
const marcos = [...document.querySelectorAll(".frame")];
marcos.forEach((m, i) => {
  const meta = document.createElement("span");
  meta.className = "glitch-meta";
  meta.setAttribute("aria-hidden", "true");
  meta.innerHTML = `<i></i><b>MARCO ${String(i + 1).padStart(2, "0")}/${String(marcos.length).padStart(2, "0")}</b> <span>SINC 000 %</span>`;
  m.appendChild(meta);
});
function sincronizar(marco) {
  const s = marco.querySelector(".glitch-meta span");
  if (!s) return;
  if (reducido) { s.textContent = "SINC 100 %"; return; }
  const t0 = performance.now();
  const f = (ahora) => {
    const p = Math.max(0, Math.min(1, (ahora - t0) / 1100)); // el reloj de rAF puede ir un poco detrás de performance.now()
    s.textContent = `SINC ${String(Math.round(p * 100)).padStart(3, "0")} %`;
    if (p < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

// ---------- retratos del Sabio (los marcos con data-modulo="sabio" ya los maneja src/modulos.js) ----------
// El fondo sigue al tema: trama blanca sobre negro en oscuro, trama negra sobre el marco blanco en claro.
const oscuro = () => document.documentElement.dataset.theme !== "light";
const fondoSabio = (c) => c.dataset.fondo || (oscuro() ? "#000000" : "transparent");
const sabios = new Map();
for (const c of document.querySelectorAll("canvas.sabio")) {
  if (c.closest('[data-modulo="sabio"]')) continue;
  sabios.set(c, crearSabio(c, {
    base: "img/sabio/",
    retrato: RETRATOS[c.dataset.retrato] || RETRATOS.espinosa,
    modo: c.dataset.modo || "glitch",
    intensidad: +(c.dataset.intensidad || 0.6),
    celdas: +(c.dataset.celdas || 9),
    bloques: +(c.dataset.bloques || 14),
    fondo: fondoSabio(c),
    datos: c.dataset.datos !== "no",
    hud: c.dataset.hud !== "no",
    semilla: +(c.dataset.semilla || 1816),
  }).then((s) => (s.dibujar(4000), s)));
}
const sabiosDe = (marco) => [...sabios.entries()].filter(([c]) => marco?.contains(c)).map(([, p]) => p);

// Cambio de tema (botón ◐ o tecla T): se redibujan todos los retratos; el del marco activo vuelve a sincronizar.
new MutationObserver(async () => {
  const todos = [
    ...[...sabios.entries()].map(([c, p]) => [c, p]),
    ...[...document.querySelectorAll('[data-modulo="sabio"]')].filter((m) => m._sabio).map((m) => [m.querySelector("canvas.sabio"), m._sabio]),
  ];
  for (const [c, p] of todos) {
    const s = await p;
    await s.configurar({ fondo: fondoSabio(c) });
    if (!c.closest(".frame")?.classList.contains("activo")) s.dibujar(4000);
  }
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

// ---------- eventos del motor ----------
const decodificables = (raiz) => raiz.querySelectorAll("h1, h2, h3, .kicker, .lead, .cap-num, .etq, .n, .autores span, .programa, .anio, .docente, .cifras span, .parada-agenda b, .linea-cap-etq");

document.addEventListener("presentacion:marco", async ({ detail: { el, anterior } }) => {
  for (const p of sabiosDe(anterior)) (await p).dibujar(4000);
  sincronizar(el);
  if (!reducido) {
    el.classList.remove("glitch-entra");
    void el.offsetWidth;
    el.classList.add("glitch-entra");
    setTimeout(() => el.classList.remove("glitch-entra"), 700);
    setTimeout(() => decodificables(el).forEach((t, i) => setTimeout(() => decodificar(t), i * 45)), 380);
  }
  for (const p of sabiosDe(el)) (await p).reiniciar();
});

document.addEventListener("presentacion:paso", ({ detail: { nuevos } }) => {
  for (const n of nuevos) {
    if (n.textContent.length < 160) decodificar(n, 500);
    else decodificables(n).forEach((t) => decodificar(t, 500));
    pulsoBloque(n);
  }
});

// Un destello rojo en el borde del bloque que aparece.
function pulsoBloque(el) {
  if (reducido) return;
  el.classList.remove("glitch-bloque");
  void el.offsetWidth;
  el.classList.add("glitch-bloque");
  setTimeout(() => el.classList.remove("glitch-bloque"), 500);
}

// Pulsos esporádicos en el título del marco activo.
if (!reducido) {
  const latido = () => {
    const activo = document.querySelector(".frame.activo");
    if (activo && !document.body.classList.contains("en-vuelo")) pulso(activo.querySelector(".gt"));
    setTimeout(latido, 3500 + Math.random() * 4500);
  };
  setTimeout(latido, 3000);
}

// ---------- voz: botón «voz» (ícono propio) o tecla M ----------
// Con el micrófono abierto, los retratos y el fondo suben la interferencia con el volumen y los picos de voz
// disparan ráfagas. El audio no se graba ni sale del navegador.
const botonVoz = document.querySelector('[data-accion="voz"]');
let mic = null;
async function alternarVoz() {
  const retratos = [
    ...sabios.values(),
    ...[...document.querySelectorAll('[data-modulo="sabio"]')].map((m) => m._sabio).filter(Boolean),
  ];
  if (mic) {
    mic.cerrar();
    mic = null;
  } else {
    try {
      mic = await abrirMicrofono();
    } catch (e) {
      botonVoz?.setAttribute("title", "Sin permiso para el micrófono");
      return;
    }
  }
  for (const p of retratos) (await p).configurar({ audio: mic });
  window.presentacion?.fondo?.audio?.(mic);
  botonVoz?.classList.toggle("activa", !!mic);
  if (mic) {
    const medir = () => {
      if (!mic) return botonVoz?.style.removeProperty("--nivel");
      botonVoz?.style.setProperty("--nivel", mic.nivel().toFixed(3));
      requestAnimationFrame(medir);
    };
    medir();
  }
}
botonVoz?.addEventListener("click", alternarVoz);
document.addEventListener("keydown", (e) => {
  if ((e.key === "m" || e.key === "M") && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.matches("input, textarea, select")) alternarVoz();
});
