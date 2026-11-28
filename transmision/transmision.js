// Escenas de transmisión para OBS (fuente de navegador, 1920 × 1080). Una sola página, la escena va en la URL:
//
//   escena.html?escena=inicio&estilo=glitch&titulo=...&cuenta=5
//
// escena:  inicio · pausa · cierre (completas)  |  marco · credito · presentador · cintillo · pregunta (superpuestas)
// estilo:  serio · glitch · glitch-claro
// otros:   titulo, subtitulo, antetitulo, pie, nombre, cargo, color (crédito), mensajes (cintillo, separados por |),
//          cuenta (minutos) u hora (HH:MM), retrato, marca (marcacion | estandar), envivo (0 para ocultar)
//
// En vivo, control.html cambia el crédito, el cintillo, los títulos y la cuenta regresiva (BroadcastChannel y
// localStorage: en OBS funciona con control.html como dock de navegador). Cuando OBS muestra la fuente, las
// animaciones de entrada se repiten (evento obsSourceVisibleChanged).
//
// Reglas de la guía para transmisiones: la marca arriba a la izquierda todo el tiempo y sin efectos, márgenes de
// al menos 70 px, crédito con el nombre en un recuadro de color sobre el cargo en blanco, entrada progresiva y sin
// animación de salida.
import { crearSabio, RETRATOS } from "../identidad-complementaria/sabio-glitch.js";
import { iniciarFondo } from "../identidad-complementaria/fondo-glitch.js";

const q = new URLSearchParams(location.search);
const CANAL = "ud-transmision";
const MARCA = "../marca-digital/svg/";
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const escena = q.get("escena") || "inicio";
const COMPLETAS = ["inicio", "pausa", "cierre", "presentador"];

// Estado: valores por defecto, luego lo último que guardó control.html, luego la URL (la URL manda).
const POR_DEFECTO = {
  estilo: "glitch",
  antetitulo: "Transmisión",
  titulo: "Título del evento",
  subtitulo: "Universidad Distrital Francisco José de Caldas",
  pie: "MAESTRÍA EN CIENCIAS DE LA INFORMACIÓN Y LAS COMUNICACIONES",
  nombre: "Nombre Apellido",
  cargo: "Cargo o rol",
  color: "#E4032E",
  mensajes: "Bienvenidos a la transmisión|Síganos en las redes de la Universidad|www.udistrital.edu.co",
  pregunta: null,
  retrato: "espinosa",
  marca: "marcacion",
  envivo: "1",
  creditoVisible: true,
  cuentaHasta: 0,
};
let guardado = {};
try { guardado = JSON.parse(localStorage.getItem(CANAL) || "{}"); } catch (e) {}
const desdeUrl = Object.fromEntries([...q].filter(([k]) => k !== "escena"));
let e = { ...POR_DEFECTO, ...guardado, ...desdeUrl };
if (q.get("cuenta")) e.cuentaHasta = Date.now() + +q.get("cuenta") * 60000;
if (q.get("hora")) {
  const [h, m] = q.get("hora").split(":").map(Number);
  const d = new Date(); d.setHours(h, m || 0, 0, 0);
  e.cuentaHasta = d.getTime();
}

const glitch = () => e.estilo !== "serio";
const claro = () => e.estilo === "glitch-claro";
const $ = (s, r = document) => r.querySelector(s);
const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };

// ---------- texto que se decodifica (glitch) ----------
const RUIDO = "█▓▒░<>/\\_=+#*01";
function decodificar(el, dur = 700) {
  if (!el || reducido || !glitch()) return;
  const original = el.dataset.texto ?? el.textContent;
  el.dataset.texto = original;
  const umbral = [...original].map(() => Math.random() * 0.85);
  const t0 = performance.now();
  const paso = (ahora) => {
    const p = Math.max(0, Math.min(1, (ahora - t0) / dur));
    el.textContent = p >= 1 ? original : [...original].map((c, i) => (c === " " || p > umbral[i] ? c : RUIDO[(Math.random() * RUIDO.length) | 0])).join("");
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
function pulsos(raiz) {
  if (reducido || !glitch()) return;
  const t = [...raiz.querySelectorAll(".gt")];
  const latido = () => {
    const el = t[(Math.random() * t.length) | 0];
    if (el) { el.classList.remove("pulso"); void el.offsetWidth; el.classList.add("pulso"); setTimeout(() => el.classList.remove("pulso"), 450); }
    setTimeout(latido, 8000 + Math.random() * 6000); // espaciados: una transmisión se mira mucho rato
  };
  setTimeout(latido, 6000);
}

// ---------- montaje ----------
const raiz = html(`<div class="escena" data-estilo="${e.estilo}"></div>`);
document.body.append(raiz);
if (COMPLETAS.includes(escena)) raiz.classList.add("con-fondo");

function escalar() {
  raiz.style.transform = `scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`;
}
addEventListener("resize", escalar);
escalar();

const usoMarca = () => (claro() || (escena === "cierre" && !glitch()) ? "color" : COMPLETAS.includes(escena) ? "negativo" : "color");
const marca = (clase = "") => `<img class="marca ${clase}" src="${MARCA}${e.marca === "estandar" ? "udistrital" : "ud-ingenieria"}-${usoMarca()}.svg" alt="Universidad Distrital" />`;

let fondo = null, sabio = null;
function fondoGlitch(cajaMapa, lugares = true, zonasLimpias = []) {
  // En la escena la cámara está fija: los textos del mapa se agrandan para leerse a 1080p.
  if (!glitch()) return;
  const c = html(`<canvas id="fondo" aria-hidden="true"></canvas>`);
  c.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:0";
  raiz.prepend(c);
  // Cámara fija: una unidad del lienzo = un píxel de la escena de 1920 × 1080.
  // Fondo suave para que el texto se lea: puntos redondos, pocos bloques y menos opacidad (más en el claro).
  fondo = iniciarFondo(c, { x0: 0, x1: 1920, y0: 0, y1: 1080 }, {
    cajaMapa, lugares, escalaTexto: 1.7 * Math.min(innerWidth / 1920, innerHeight / 1080),
    // Bloques al 10-20 % y nada detrás de los títulos (zonasLimpias). La URL puede ajustar: &opacidad=0.2&bloques=0.1
    opacidad: +(q.get("opacidad") || (claro() ? 0.25 : 0.6)),
    opacidadBloques: +(q.get("bloques") || (claro() ? 0.12 : 0.18)),
    puntos: "circulo", bloques: claro() ? 5 : 8, zonasLimpias,
  });
  fondo.tema(!claro());
  const cam = () => fondo.camara({ x: 960, y: 540, z: Math.min(innerWidth / 1920, innerHeight / 1080), r: 0 });
  addEventListener("resize", cam);
  cam();
}
async function retratoSabio(retrato = e.retrato) {
  if (!glitch()) return;
  const c = html(`<canvas class="sabio" aria-hidden="true"></canvas>`);
  raiz.append(c);
  sabio = await crearSabio(c, {
    base: "../identidad-complementaria/retratos/",
    retrato: RETRATOS[retrato] || RETRATOS.espinosa,
    fondo: claro() ? "transparent" : "#000000",
    modo: "glitch", intensidad: 0.7, semilla: 1816,
  });
}

// Cuenta regresiva «mm:ss»
function cuenta(el, etq) {
  const tic = () => {
    const falta = Math.max(0, e.cuentaHasta - Date.now());
    if (!e.cuentaHasta) { el.parentElement.hidden = true; return; }
    el.parentElement.hidden = false;
    const s = Math.ceil(falta / 1000);
    el.textContent = falta > 0 ? `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : "00:00";
    if (falta <= 0) etq.textContent = "En un momento";
  };
  tic();
  setInterval(tic, 250);
}

function completa(tipo) {
  const textos = {
    inicio: { ante: e.antetitulo, titulo: e.titulo, etq: "Empezamos en" },
    pausa: { ante: "Pausa", titulo: e.tituloPausa || "Volvemos en un momento", etq: "Regresamos en" },
  }[tipo];
  raiz.append(html(`<div>${marca("grande")}</div>`).firstElementChild);
  if (glitch()) raiz.append(html(`<div class="meta"><i></i><span>${tipo === "inicio" ? "SINCRONIZANDO" : "EN PAUSA"}</span></div>`));
  const b = html(`<div class="bloque">
      <p class="antetitulo gt">${textos.ante}</p>
      <h1 class="titulo gt">${textos.titulo}</h1>
      <p class="subtitulo">${e.subtitulo}</p>
      <div class="regla"></div>
      <div><p class="cuenta-etq">${textos.etq}</p><p class="cuenta">--:--</p></div>
    </div>`);
  raiz.append(b);
  raiz.append(html(`<div class="pie">${e.pie}</div>`));
  cuenta($(".cuenta", b), $(".cuenta-etq", b));
  // Inicio: el retrato del Sabio. Pausa: el recorrido de Caldas en grande a la derecha.
  const titulos = [{ x0: 0, y0: 200, x1: 1180, y1: 840 }, { x0: 0, y0: 0, x1: 520, y1: 180 }];
  if (tipo === "pausa") fondoGlitch({ x0: 1100, y0: 220, x1: 1480, y1: 900 }, true, titulos);
  else { fondoGlitch(null, false, titulos); retratoSabio(e.retrato); }
  entrar = () => { decodificar($(".antetitulo", b)); decodificar($(".titulo", b), 900); decodificar($(".subtitulo", b), 700); sabio?.reiniciar(); };
  pulsos(b);
}

function cierre() {
  if (!glitch()) {
    raiz.append(html(`<div class="cierre-serio">
      <div><h1>Gracias</h1><p>${e.titulo}</p>
      <img class="logo" src="${MARCA}udistrital-color.svg" alt="U. Distrital" />
      <div class="lema-c">La universidad pública de Bogotá</div></div></div>`));
    return;
  }
  raiz.append(html(`<div>${marca("grande")}</div>`).firstElementChild);
  const b = html(`<div class="bloque" style="top:330px">
      <p class="antetitulo gt">Fin de la transmisión</p>
      <h1 class="titulo gt">Gracias</h1>
      <p class="subtitulo">${e.titulo}</p>
      <div class="regla"></div>
    </div>`);
  raiz.append(b);
  raiz.append(html(`<img src="${MARCA}udistrital-${claro() ? "color" : "negativo"}.svg" alt="U. Distrital" style="position:absolute;left:70px;bottom:120px;height:70px;z-index:5" />`));
  raiz.append(html(`<div class="lema">La universidad pública de Bogotá</div>`));
  fondoGlitch(null, false, [{ x0: 0, y0: 0, x1: 520, y1: 180 }, { x0: 0, y0: 260, x1: 1150, y1: 720 }, { x0: 0, y0: 860, x1: 720, y1: 1080 }]);
  retratoSabio("rodriguez");
  entrar = () => { decodificar($(".titulo", b), 1000); decodificar($(".antetitulo", b)); sabio?.reiniciar(); };
  pulsos(b);
}

function marcoEnVivo() {
  raiz.append(html(`<div>${marca()}</div>`).firstElementChild);
  if (e.envivo !== "0") raiz.append(html(`<div class="en-vivo"><i></i>EN VIVO</div>`));
  if (glitch()) raiz.classList.add("esquinas");
}

function credito() {
  const el = html(`<div class="credito">
      <span class="nombre"></span>
      <span class="cargo"></span>
    </div>`);
  raiz.append(el);
  const pintar = () => {
    $(".nombre", el).textContent = e.nombre;
    $(".cargo", el).textContent = e.cargo;
    el.style.setProperty("--color", e.color);
    el.style.setProperty("--color-texto", ["#FFDF05", "#ffdf05", "#FFFFFF", "#ffffff"].includes(e.color) ? "#000" : "#fff");
  };
  pintar();
  const mostrar = () => {
    pintar();
    el.classList.remove("visible");
    if (!e.creditoVisible) return; // salida sin animación
    void el.offsetWidth;
    el.classList.add("visible");
    if (glitch()) { delete $(".nombre", el).dataset.texto; decodificar($(".nombre", el), 600); }
  };
  entrar = mostrar;
  actualizar = mostrar;
}

function presentador() {
  // Huecos (en píxeles de 1920 × 1080): pantalla 16:9 a la derecha y cámara 16:9 a la izquierda.
  const P = { x: 500, y: 150, w: 1350, h: 760 }, C = { x: 70, y: 560, w: 380, h: 214 };
  const huecos = `M0 0H1920V1080H0Z M${P.x} ${P.y}h${P.w}v${P.h}H${P.x}Z M${C.x} ${C.y}h${C.w}v${C.h}H${C.x}Z`;
  raiz.style.clipPath = `path(evenodd, "${huecos}")`;
  raiz.append(html(`<div>${marca()}</div>`).firstElementChild);
  raiz.append(html(`<div class="hueco" style="left:${P.x}px;top:${P.y}px;width:${P.w}px;height:${P.h}px"><span>Pantalla</span></div>`));
  raiz.append(html(`<div class="hueco" style="left:${C.x}px;top:${C.y}px;width:${C.w}px;height:${C.h}px"><span>Cámara</span></div>`));
  const barra = html(`<div class="barra-presentador"><b class="gt">${e.titulo}</b><span>${e.nombre} · ${e.cargo}</span></div>`);
  raiz.append(barra);
  fondoGlitch(null, false, [{ x0: 0, y0: 0, x1: 520, y1: 180 }, { x0: 0, y0: 960, x1: 1920, y1: 1080 }]);
  entrar = () => decodificar($("b", barra), 800);
  pulsos(barra);
}

function cintillo() {
  const el = html(`<div class="cintillo"><b>${glitch() ? "● EN VIVO" : "EN VIVO"}</b><div class="carril"><div class="pista-c"></div></div></div>`);
  raiz.append(el);
  const pista = $(".pista-c", el);
  const pintar = () => {
    const ms = String(e.mensajes).split("|").map((x) => x.trim()).filter(Boolean);
    const copia = `<span class="copia">${ms.map((x) => `<span>${x}</span><span class="sep"></span>`).join("")}</span>`;
    // Dos copias idénticas: al terminar de pasar la primera, la segunda queda donde empezó y el ciclo no se nota.
    // Si el texto es corto, se repite hasta llenar el carril.
    pista.innerHTML = copia;
    const ancho = pista.firstElementChild.getBoundingClientRect().width / (raiz.getBoundingClientRect().width / 1920 || 1);
    const veces = Math.max(1, Math.ceil(1920 / Math.max(1, ancho)));
    pista.innerHTML = copia.repeat(veces * 2);
    // Desplazamiento exacto de media pista en píxeles y velocidad constante (unos 110 px por segundo).
    const mitad = ancho * veces;
    pista.style.setProperty("--desplazamiento", `-${mitad}px`);
    pista.style.setProperty("--dur", `${(mitad / 110).toFixed(1)}s`);
    pista.style.animation = "none"; void pista.offsetWidth; pista.style.animation = "";
  };
  document.fonts?.ready.then(pintar);
  pintar();
  actualizar = pintar;
}

// Pregunta del público: tarjeta en la parte inferior; el panel de control la cambia, la muestra y la quita.
// Entrada progresiva y salida sin animación, como los créditos.
function pregunta() {
  const el = html(`<div class="pregunta">
      <div class="pregunta-etq"><i></i>PREGUNTA DEL PÚBLICO</div>
      <p class="pregunta-texto"></p>
      <p class="pregunta-autor"></p>
    </div>`);
  raiz.append(el);
  const pintar = () => {
    const p = e.pregunta || { texto: q.get("texto") || "", autor: q.get("autor") || "", visible: !!q.get("texto") };
    $(".pregunta-texto", el).textContent = p.texto || "";
    $(".pregunta-texto", el).dataset.texto = p.texto || "";
    $(".pregunta-autor", el).textContent = p.autor ? `— ${p.autor}` : "";
    // El tamaño de la letra baja con preguntas largas para que siempre quepan en tres líneas o menos.
    const n = (p.texto || "").length;
    $(".pregunta-texto", el).style.fontSize = `${n > 180 ? 34 : n > 110 ? 40 : 48}px`;
    el.classList.remove("visible");
    if (!p.visible || !p.texto) return;
    void el.offsetWidth;
    el.classList.add("visible");
    decodificar($(".pregunta-texto", el), 700);
  };
  pintar();
  // Si la fuente se hace visible en OBS (atajo nativo u ojo), muestra la pregunta actual.
  entrar = () => { if (e.pregunta?.texto) e.pregunta = { ...e.pregunta, visible: true }; pintar(); };
  actualizar = pintar;
}

let entrar = () => {}, actualizar = () => {};
({ inicio: () => completa("inicio"), pausa: () => completa("pausa"), cierre, marco: marcoEnVivo, credito, presentador, cintillo, pregunta }[escena] || (() => completa("inicio")))();

// ---------- en vivo: control.html y OBS ----------
function recibir(nuevo) {
  const cambiaEstilo = nuevo.estilo && nuevo.estilo !== e.estilo;
  e = { ...e, ...nuevo };
  if (cambiaEstilo) return location.reload();
  for (const [sel, k] of [[".titulo", "titulo"], [".subtitulo", "subtitulo"], [".antetitulo", "antetitulo"], [".pie", "pie"]]) {
    const el = $(sel, raiz);
    if (el && nuevo[k] !== undefined && !(escena === "pausa" && k === "titulo") && !(escena === "cierre" && sel === ".titulo")) {
      el.textContent = nuevo[k];
      el.dataset.texto = nuevo[k];
      decodificar(el);
    }
  }
  actualizar();
}
try { new BroadcastChannel(CANAL).onmessage = (m) => recibir(m.data); } catch (err) {}
addEventListener("storage", (ev) => { if (ev.key === CANAL && ev.newValue) recibir(JSON.parse(ev.newValue)); });
// OBS: repetir la entrada cada vez que la fuente se vuelve visible.
addEventListener("obsSourceVisibleChanged", (ev) => { if (ev.detail?.visible) entrar(); });
addEventListener("obsSourceActiveChanged", (ev) => { if (ev.detail?.active) entrar(); });
document.fonts?.ready.then(() => setTimeout(entrar, 300));
