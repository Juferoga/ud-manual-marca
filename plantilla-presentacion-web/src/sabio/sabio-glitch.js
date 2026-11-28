// Sabio glitch: la identidad complementaria del Sabio Caldas (Guía de imagen digital 2026, pp. 10-11) en canvas.
//
// Retrato en semitono negro sobre una retícula, con cuadros rojos y negros, marcos de línea, celdas caladas y
// bloques desplazados. En modo "glitch" la imagen se «sincroniza» celda por celda y luego tiene ráfagas de
// interferencia: cortes horizontales desplazados, eco rojo, bloques que saltan de celda y datos de Caldas que se
// escriben solos. Solo usa la paleta digital (rojo #E4032E, negro y blanco).
//
//   import { crearSabio, RETRATOS } from "./sabio-glitch.js";
//   const sabio = await crearSabio(canvas, { retrato: RETRATOS.espinosa, modo: "glitch" });
//   sabio.configurar({ intensidad: 0.8 });  sabio.recomponer();  sabio.png();  sabio.destruir();
//
// Es un recurso gráfico, no la marca: el logo U. Distrital y el escudo nunca se animan ni se les aplican efectos.
// Con prefers-reduced-motion se dibuja la composición final, quieta.
//
// Voz: con { audio: await abrirMicrofono() } (microfono.js) la intensidad sube con el volumen y los picos de voz
// disparan ráfagas.

import { DATOS } from "./caldas.js";

const ROJO = "#E4032E";
const BASE = new URL("./retratos/", import.meta.url).href;

// Encuadre de cada retrato (archivo dentro de retratos/) (fracciones de la imagen): centro y alto del recorte, y la línea de los ojos.
export const RETRATOS = {
  espinosa: { archivo: "caldas-espinosa-1836.jpg", cx: 0.48, cy: 0.33, alto: 0.72, ojos: 0.225, titulo: "José María Espinosa, c. 1836" },
  grabado1884: { archivo: "caldas-grabado-1884.jpg", cx: 0.5, cy: 0.33, alto: 0.66, ojos: 0.21, titulo: "Grabado, 1884" },
  rodriguez: { archivo: "caldas-grabado-rodriguez.jpg", cx: 0.5, cy: 0.43, alto: 0.62, ojos: 0.31, titulo: "Grabado de Rodríguez, 1881-1887" },
  sabio: { archivo: "sabio-caldas.jpg", cx: 0.54, cy: 0.3, alto: 0.56, ojos: 0.165, titulo: "El Sabio Caldas" },
  urdaneta: { archivo: "caldas-marcha-al-suplicio-urdaneta-1880.jpg", cx: 0.44, cy: 0.33, alto: 0.3, ojos: 0.25, papel: 0.9, titulo: "Alberto Urdaneta, Caldas marcha al suplicio, 1880" },
  // Escenas de su vida (carpeta escenas/, ver escenas/CREDITOS.md). «ojos» marca dónde va el marco rojo.
  observatorio: { archivo: "../escenas/observatorio-1886.jpg", cx: 0.55, cy: 0.42, alto: 0.78, ojos: 0.3, papel: 0.72, titulo: "Observatorio Astronómico de Bogotá, 1886 (Julio Racines)" },
  mutisia: { archivo: "../escenas/mutisia-clematis-rizo.jpg", cx: 0.52, cy: 0.57, alto: 0.42, ojos: 0.5, titulo: "Mutisia clematis, Salvador Rizo, Real Expedición Botánica" },
  quararibea: { archivo: "../escenas/quararibea-turbinata.jpg", cx: 0.55, cy: 0.42, alto: 0.78, ojos: 0.28, titulo: "Quararibea turbinata, Real Expedición Botánica" },
  virreinato: { archivo: "../escenas/virreinato-santafe-1810.jpg", cx: 0.42, cy: 0.5, alto: 0.55, ojos: 0.42, papel: 0.75, titulo: "Virreinato de Santafé en 1810 (Codazzi, 1890)" },
};

/** Claves de las escenas (lo que no es un retrato de Caldas). */
export const ESCENAS = ["observatorio", "mutisia", "quararibea", "virreinato"];


const POR_DEFECTO = {
  modo: "glitch",        // "glitch" | "sutil" | "guia" (quieto, como la guía)
  intensidad: 0.6,       // 0-1: frecuencia y fuerza de las ráfagas
  celdas: 9,             // columnas de la retícula
  punto: 0,              // separación de la trama en px (0 = automática)
  fondo: "transparent",  // "transparent" | "#FFFFFF" | "#000000" | ROJO
  bloques: 14,           // cuántos bloques de color
  datos: true,           // textos con datos de Caldas
  hud: true,             // esquinas y barra de sincronización
  semilla: 1816,
  base: BASE,            // carpeta de los retratos (cambiarla si el módulo se empaqueta con Vite u otro bundler)
  audio: null,           // fuente de nivel { nivel(): 0-1 }, por ejemplo abrirMicrofono() de microfono.js
};

// ------------------------------------------------------------------ utilidades
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const cargar = (src) => new Promise((ok, mal) => {
  const im = new Image();
  im.crossOrigin = "anonymous";
  im.onload = () => ok(im);
  im.onerror = mal;
  im.src = src;
});
const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const suave = (t) => t * t * (3 - 2 * t);

// Semitono: puntos en una rejilla girada 45°, de radio proporcional a lo oscuro, como la trama de la guía.
function semitono(img, r, W, H, punto, tinta) {
  let srcH = img.height * r.alto, srcW = srcH * (W / H);
  if (srcW > img.width) { srcW = img.width; srcH = srcW * (H / W); } // formatos anchos: se usa todo el ancho
  const sx = Math.max(0, Math.min(img.width - srcW, img.width * r.cx - srcW / 2));
  const sy = Math.max(0, Math.min(img.height - srcH, img.height * r.cy - srcH / 2));
  const k = 2; // muestreo a la mitad para rapidez
  const m = lienzo(Math.ceil(W / k), Math.ceil(H / k));
  const mx = m.getContext("2d", { willReadFrequently: true });
  mx.filter = "grayscale(1) contrast(1.35) brightness(1.08)";
  mx.drawImage(img, sx, sy, srcW, srcH, 0, 0, m.width, m.height);
  const px = mx.getImageData(0, 0, m.width, m.height).data;
  // Autoniveles: el 4 % más oscuro queda negro y el papel (percentil 62) queda blanco, así la trama solo
  // aparece en la figura, como en la guía, y no sobre el fondo amarillento de los grabados.
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 4) hist[px[i]]++;
  const pct = (p) => { let n = 0, meta = (px.length / 4) * p; for (let v = 0; v < 256; v++) if ((n += hist[v]) >= meta) return v; return 255; };
  const neg = pct(0.04), papel = Math.max(neg + 30, pct(r.papel ?? 0.62));
  const nivel = (v) => Math.min(1, Math.max(0, (v - neg) / (papel - neg))) ** 0.85;
  // Sobre fondos oscuros el retrato va en positivo (puntos blancos donde hay luz). Para que el papel del grabado no se
  // llene de puntos, se marca como fondo todo lo claro conectado con los bordes (relleno por inundación).
  const positivo = tinta !== "#000000";
  let fondoPapel = null;
  if (positivo) {
    const n = m.width * m.height;
    fondoPapel = new Uint8Array(n);
    const pila = [];
    const claro = (j) => nivel(px[j * 4]) > 0.8;
    for (let x = 0; x < m.width; x++) pila.push(x, (m.height - 1) * m.width + x);
    for (let y = 0; y < m.height; y++) pila.push(y * m.width, y * m.width + m.width - 1);
    while (pila.length) {
      const j = pila.pop();
      if (fondoPapel[j] || !claro(j)) continue;
      fondoPapel[j] = 1;
      const x = j % m.width;
      if (x > 0) pila.push(j - 1);
      if (x < m.width - 1) pila.push(j + 1);
      if (j >= m.width) pila.push(j - m.width);
      if (j < n - m.width) pila.push(j + m.width);
    }
  }
  const lum = (x, y) => {
    const j = Math.min(m.height - 1, Math.max(0, (y / k) | 0)) * m.width + Math.min(m.width - 1, Math.max(0, (x / k) | 0));
    if (positivo) return fondoPapel[j] ? 1 : 1 - nivel(px[j * 4]); // en positivo «oscuro» = luz
    return nivel(px[j * 4]);
  };
  const out = lienzo(W, H), cx = out.getContext("2d");
  cx.fillStyle = tinta;
  const c = Math.SQRT1_2;
  for (let v = -W; v < W + H; v += punto) {
    for (let u = -H; u < W + H; u += punto) {
      const x = (u - v) * c + W / 2, y = (u + v) * c - H / 2;
      if (x < -punto || y < -punto || x > W + punto || y > H + punto) continue;
      // Puntos más grandes donde hay más tinta (sombra sobre claro, luz sobre oscuro).
      const d = 1 - lum(x, y);
      if (d < 0.1) continue;
      cx.beginPath();
      cx.arc(x, y, Math.min(punto * 0.62, Math.sqrt(d) * punto * 0.6), 0, Math.PI * 2);
      cx.fill();
    }
  }
  return { capa: out, ojos: (img.height * r.ojos - sy) / srcH };
}

// Composición: bloques en la retícula alrededor del rostro, sin tapar los ojos, más el marco rojo de los ojos.
function componer(rnd, cols, filas, ojosFila, n) {
  const bloques = [];
  const ojos = { tipo: "marco-rojo", c: Math.round(cols * 0.32), f: ojosFila, w: Math.max(3, Math.round(cols * 0.38)), h: 1 };
  bloques.push(ojos);
  const tapa = (b) => b.f <= ojos.f && b.f + b.h > ojos.f && b.c < ojos.c + ojos.w && b.c + b.w > ojos.c;
  const tipos = ["rojo", "rojo", "rojo", "negro", "negro", "calado", "calado", "desplazado", "desplazado", "marco-negro", "marco-rojo", "barra"];
  let intentos = 0;
  while (bloques.length < n + 1 && intentos++ < 400) {
    const tipo = tipos[(rnd() * tipos.length) | 0];
    const b = { tipo, w: 1 + ((rnd() * 2) | 0), h: 1 + ((rnd() * 2) | 0) };
    if (tipo === "barra") Object.assign(b, rnd() < 0.5 ? { w: 1, h: 3 + ((rnd() * 2) | 0) } : { w: 3, h: 1 });
    if (tipo === "calado" || tipo === "desplazado") b.w = 1;
    // Sesgo hacia los bordes del rostro: más bloques a los lados que en el centro.
    const lado = rnd() < 0.5 ? rnd() * 0.32 : 0.68 + rnd() * 0.32;
    b.c = Math.max(0, Math.min(cols - b.w, Math.round((rnd() < 0.7 ? lado : rnd()) * cols - b.w / 2)));
    b.f = Math.max(0, Math.min(filas - b.h, (rnd() * filas) | 0));
    if (tapa(b)) continue;
    if (bloques.some((o) => o.c === b.c && o.f === b.f)) continue;
    b.dx = ((rnd() * 3) | 0) - 1; b.dy = ((rnd() * 3) | 0) - 1; // origen del recorte desplazado
    b.punto = rnd() < 0.15; // punto rojo dentro de un bloque negro, como en la guía
    bloques.push(b);
  }
  return bloques;
}

// ------------------------------------------------------------------ motor
export async function crearSabio(canvas, opciones = {}) {
  let o = { ...POR_DEFECTO, ...opciones };
  const ctx = canvas.getContext("2d");
  const quieto = () => o.modo === "guia" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let retrato = o.retrato || RETRATOS.espinosa;
  const fuente = (r) => r.src || o.base + r.archivo;
  let img = await cargar(fuente(retrato));
  // Sin tamaño en CSS, el canvas crecería en cada ajuste: se fija al tamaño de sus atributos.
  if (!canvas.style.width && !canvas.getAttribute("class")) {
    canvas.style.width = canvas.width + "px";
    canvas.style.height = canvas.height + "px";
  }
  let W, H, celda, cols, filas, trama, eco, bloques, rnd, orden, ojosFila, raf = 0, t0 = performance.now();
  let rafaga = { hasta: 0, cortes: [], eco: 0 }, proxima = 0, dato = { texto: "", desde: 0, x: 0, y: 0 };
  let puntero = null, pico = 0;

  function preparar() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // Tamaño de diseño (clientWidth no cambia con el zoom de la cámara de la presentación).
    W = Math.round((canvas.clientWidth || canvas.width) * dpr);
    H = Math.round((canvas.clientHeight || canvas.height) * dpr);
    canvas.width = W; canvas.height = H;
    cols = o.celdas;
    celda = W / cols;
    filas = Math.ceil(H / celda);
    const punto = o.punto ? o.punto * dpr : Math.max(3, Math.round(W / 150));
    const tinta = o.fondo === "#000000" || o.fondo === ROJO ? "#FFFFFF" : "#000000";
    const st = semitono(img, retrato, W, H, punto, tinta);
    trama = st.capa;
    // Eco rojo de la trama para las ráfagas.
    eco = lienzo(W, H);
    const ex = eco.getContext("2d");
    ex.drawImage(trama, 0, 0);
    ex.globalCompositeOperation = "source-in";
    ex.fillStyle = ROJO; ex.fillRect(0, 0, W, H);
    ojosFila = Math.max(0, Math.min(filas - 1, Math.floor(st.ojos * H / celda)));
    recomponer();
  }

  function recomponer() {
    rnd = azar(o.semilla);
    bloques = componer(rnd, cols, filas, ojosFila, o.bloques);
    // Orden en que las celdas «se sincronizan» al empezar.
    orden = Array.from({ length: cols * filas }, (_, i) => i).sort(() => rnd() - 0.5);
    t0 = performance.now();
  }

  function fondo() {
    ctx.clearRect(0, 0, W, H);
    if (o.fondo !== "transparent") { ctx.fillStyle = o.fondo; ctx.fillRect(0, 0, W, H); }
  }

  function bloque(b, aparicion = 1) {
    const x = b.c * celda, y = b.f * celda, w = b.w * celda, h = b.h * celda;
    if (aparicion <= 0) return;
    const s = suave(Math.min(1, aparicion));
    const cw = w * s, ch = h * s;
    const linea = Math.max(1, W / 700);
    const tinta = o.fondo === "#000000" ? "#FFFFFF" : "#000000";
    switch (b.tipo) {
      case "rojo": ctx.fillStyle = o.fondo === ROJO ? "#FFFFFF" : ROJO; ctx.fillRect(x, y, cw, ch); break;
      case "negro": case "barra":
        ctx.fillStyle = b.tipo === "barra" && b.w === 1 && o.fondo !== ROJO ? ROJO : tinta === "#FFFFFF" ? "#FFFFFF" : "#1D1D1B";
        ctx.fillRect(x, y, cw, ch);
        if (b.punto && s === 1) { ctx.fillStyle = ROJO; ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.3, celda * 0.08, 0, 7); ctx.fill(); }
        break;
      case "calado":
        if (o.fondo === "transparent") ctx.clearRect(x, y, cw, ch);
        else { ctx.fillStyle = o.fondo; ctx.fillRect(x, y, cw, ch); }
        break;
      case "desplazado": {
        const ox = x + b.dx * celda * 0.5, oy = y + b.dy * celda * 0.5;
        if (o.fondo === "transparent") ctx.clearRect(x, y, cw, ch); else { ctx.fillStyle = o.fondo; ctx.fillRect(x, y, cw, ch); }
        ctx.drawImage(trama, ox, oy, cw, ch, x, y, cw, ch);
        break;
      }
      case "marco-rojo": case "marco-negro":
        ctx.strokeStyle = b.tipo === "marco-rojo" && o.fondo !== ROJO ? ROJO : o.fondo === ROJO ? "#FFFFFF" : tinta;
        ctx.lineWidth = linea;
        ctx.strokeRect(x + linea / 2, y + linea / 2, cw - linea, ch - linea);
        break;
    }
  }

  function hud(t, sync) {
    if (!o.hud) return;
    const m = celda * 0.25, l = celda * 0.45, lw = Math.max(1, W / 500);
    const tinta = o.fondo === "#000000" || o.fondo === ROJO ? "#FFFFFF" : "#000000";
    ctx.strokeStyle = tinta; ctx.lineWidth = lw; ctx.globalAlpha = 0.85;
    for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (sync < 1) {
      const bw = W * 0.4, bx = (W - bw) / 2, by = H - m - celda * 0.2;
      ctx.fillStyle = tinta; ctx.globalAlpha = 0.25; ctx.fillRect(bx, by, bw, lw * 2); ctx.globalAlpha = 1;
      ctx.fillStyle = ROJO; ctx.fillRect(bx, by, bw * sync, lw * 2);
      ctx.font = `600 ${Math.round(celda * 0.16)}px Montserrat, system-ui, sans-serif`;
      ctx.fillStyle = tinta; ctx.textAlign = "center";
      ctx.fillText(`SINCRONIZANDO · ${Math.round(sync * 100)} %`, W / 2, by - celda * 0.12);
      ctx.textAlign = "left";
    }
  }

  function escribirDato(t) {
    if (!o.datos || !dato.texto) return;
    const n = Math.min(dato.texto.length, Math.floor((t - dato.desde) / 28));
    if (t - dato.desde > 4200) { dato.texto = ""; return; }
    const tam = Math.round(celda * 0.15);
    ctx.font = `600 ${tam}px Montserrat, system-ui, sans-serif`;
    const txt = dato.texto.slice(0, n) + (n < dato.texto.length && ((t / 120) | 0) % 2 ? "▌" : "");
    const ancho = ctx.measureText(dato.texto).width;
    const x = Math.min(dato.x, W - ancho - celda * 0.3);
    ctx.fillStyle = ROJO; ctx.fillRect(x - tam * 0.4, dato.y - tam * 1.05, tam * 0.25, tam * 1.3);
    ctx.fillStyle = o.fondo === "#000000" || o.fondo === ROJO ? "#FFFFFF" : "#000000";
    ctx.fillText(txt, x, dato.y);
  }

  function cuadro(ahora, manual = false) {
    const t = Math.max(0, ahora - t0); // el reloj de rAF puede ir un poco detrás de performance.now()
    const fija = quieto();
    const dur = 1700; // sincronización inicial
    const sync = fija ? 1 : Math.min(1, t / dur);
    fondo();

    // Trama: celdas que aparecen en desorden durante la sincronización.
    if (sync >= 1) ctx.drawImage(trama, 0, 0);
    else {
      const visibles = Math.floor(orden.length * suave(sync));
      for (let i = 0; i < visibles; i++) {
        const c = orden[i] % cols, f = (orden[i] / cols) | 0;
        ctx.drawImage(trama, c * celda, f * celda, celda, celda, c * celda, f * celda, celda, celda);
      }
      // Línea de barrido
      const y = (t / dur) * H;
      ctx.fillStyle = ROJO; ctx.globalAlpha = 0.85; ctx.fillRect(0, y, W, Math.max(2, H / 300)); ctx.globalAlpha = 1;
    }

    // Voz: un pico adelanta la próxima ráfaga y el volumen sube la intensidad.
    const voz = o.audio && !fija ? o.audio.nivel() : 0;
    if (voz > 0.45 && ahora - pico > 220) { proxima = ahora; pico = ahora; }
    const intensidad = Math.min(1, o.intensidad + voz * 0.8);

    // Ráfagas de interferencia
    if (!fija && (o.modo === "glitch" || voz > 0.45) && sync >= 1) {
      if (ahora > proxima) {
        const fuerza = 0.4 + intensidad;
        rafaga = {
          hasta: ahora + 120 + rnd() * 320 * fuerza,
          eco: (4 + rnd() * 10) * fuerza * (W / 800),
          cortes: Array.from({ length: 2 + ((rnd() * 6 * fuerza) | 0) }, () => ({
            y: rnd() * H, h: H * (0.01 + rnd() * 0.06), dx: (rnd() - 0.5) * W * 0.12 * fuerza,
          })),
        };
        // Algunos bloques saltan de celda.
        for (const b of bloques.slice(1)) if (rnd() < 0.18 * fuerza) {
          b.c = Math.max(0, Math.min(cols - b.w, b.c + ((rnd() * 3) | 0) - 1));
          b.f = Math.max(0, Math.min(filas - b.h, b.f + ((rnd() * 3) | 0) - 1));
        }
        if (o.datos && rnd() < 0.6) {
          const f = 1 + ((rnd() * (filas - 2)) | 0);
          dato = { texto: DATOS[(rnd() * DATOS.length) | 0], desde: ahora, x: celda * (0.3 + ((rnd() * cols * 0.5) | 0)), y: f * celda + celda * 0.55 };
        }
        proxima = ahora + (2600 - 1900 * intensidad) * (0.6 + rnd());
      }
      if (ahora < rafaga.hasta) {
        // Eco rojo desfasado y la trama encima: solo asoma el borde, como una aberración cromática.
        ctx.drawImage(eco, rafaga.eco, -rafaga.eco * 0.3);
        ctx.drawImage(trama, 0, 0);
        for (const c of rafaga.cortes) {
          ctx.clearRect(0, c.y, W, c.h);
          if (o.fondo !== "transparent") { ctx.fillStyle = o.fondo; ctx.fillRect(0, c.y, W, c.h); }
          ctx.drawImage(trama, 0, c.y, W, c.h, c.dx, c.y, W, c.h);
        }
      }
    }

    // Bloques: entran escalonados al terminar la sincronización. En modo sutil derivan despacio.
    bloques.forEach((b, i) => {
      const ap = fija ? 1 : (t - dur * 0.75 - i * 60) / 260;
      if (o.modo === "sutil" && !fija && ap >= 1 && i > 0) {
        const fase = Math.sin(ahora / 2400 + i * 1.7);
        if (Math.abs(fase) > 0.995 && rnd() < 0.02) b.f = Math.max(0, Math.min(filas - b.h, b.f + (fase > 0 ? 1 : -1)));
      }
      bloque(b, ap);
    });

    // El puntero perturba las celdas cercanas.
    if (puntero && !fija && o.modo !== "guia") {
      const c = Math.floor(puntero.x / celda), f = Math.floor(puntero.y / celda);
      const dx = ((ahora / 60) | 0) % 3 - 1;
      ctx.drawImage(trama, c * celda + dx * celda * 0.3, f * celda, celda, celda, c * celda, f * celda, celda, celda);
      ctx.strokeStyle = ROJO; ctx.lineWidth = Math.max(1, W / 600);
      ctx.strokeRect(c * celda, f * celda, celda, celda);
    }

    escribirDato(ahora);
    hud(t, sync);
    if (!fija && !manual) raf = requestAnimationFrame((n) => cuadro(n));
  }

  const alMover = (e) => {
    const r = canvas.getBoundingClientRect();
    puntero = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const alSalir = () => (puntero = null);
  canvas.addEventListener("pointermove", alMover);
  canvas.addEventListener("pointerleave", alSalir);
  const ro = new ResizeObserver(() => { preparar(); reiniciar(); });

  function reiniciar() {
    cancelAnimationFrame(raf);
    t0 = performance.now();
    raf = requestAnimationFrame((n) => cuadro(n));
  }

  if (document.fonts?.ready) await document.fonts.ready;
  preparar();
  ro.observe(canvas);
  reiniciar();

  return {
    /** Cambia opciones; las que afectan la trama la recalculan. */
    async configurar(nuevas) {
      const cambiaRetrato = nuevas.retrato && nuevas.retrato !== retrato;
      o = { ...o, ...nuevas };
      // La voz y la intensidad se aplican en caliente, sin volver a calcular la trama ni sincronizar.
      if (Object.keys(nuevas).every((k) => k === "audio" || k === "intensidad")) return;
      if (cambiaRetrato) { retrato = nuevas.retrato; img = await cargar(fuente(retrato)); }
      preparar();
      reiniciar();
    },
    /** Nueva composición de bloques (otra semilla) y vuelve a sincronizar. */
    recomponer(semilla = (Math.random() * 1e9) | 0) { o.semilla = semilla; recomponer(); reiniciar(); },
    /** Repite la sincronización inicial. */
    reiniciar,
    /** Detiene la animación y dibuja el instante `ms` desde el inicio (para pruebas o exportar cuadros). */
    dibujar(ms) { cancelAnimationFrame(raf); t0 = 0; proxima = Math.min(proxima, ms); cuadro(ms, true); },
    /** PNG del cuadro actual (data URL). */
    png: () => canvas.toDataURL("image/png"),
    destruir() { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("pointermove", alMover); canvas.removeEventListener("pointerleave", alSalir); },
  };
}
