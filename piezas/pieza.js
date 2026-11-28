// Compositor de piezas digitales (redes, carteleras, banner) e intro de video, en un <canvas> exportable a PNG y
// a video WebM. Reúne la marca, el texto y el retrato del Sabio (identidad complementaria) en tres estilos:
//
//   serio         marca digital: fondo plano de la paleta, texto limpio, retrato quieto opcional
//   glitch        identidad complementaria: negro, retícula, retrato animado, títulos que se decodifican
//   glitch-claro  lo mismo en blanco, como la composición de la guía
//
//   import { crearPieza, FORMATOS } from "./pieza.js";
//   const pieza = await crearPieza(canvas, { formato: "post", estilo: "glitch", titulo: "...", ... });
//   pieza.configurar({ titulo: "Otro" });  pieza.reproducir();  pieza.png();  await pieza.grabar(6);
//
// La marca (marcación o logo) se dibuja al final, encima de los efectos, y nunca se anima ni se deforma.
import { crearSabio, RETRATOS } from "../identidad-complementaria/sabio-glitch.js";

const ROJO = "#E4032E";
const MARCA = new URL("../marca-digital/svg/", import.meta.url).href;
const RUIDO = "█▓▒░<>/\\_=+#*01";

export const FORMATOS = {
  post: { nombre: "Post Instagram y Facebook", w: 1080, h: 1350 },
  cuadrado: { nombre: "Post cuadrado", w: 1080, h: 1080 },
  historia: { nombre: "Historia de Instagram", w: 1080, h: 1920 },
  horizontal: { nombre: "Fondo de pantalla, cartelera o presentación", w: 1920, h: 1080 },
  banner: { nombre: "Banner del portal", w: 1700, h: 400 },
  intro: { nombre: "Intro de video (5 s)", w: 1920, h: 1080, video: 5 },
};

export const FONDOS_SERIOS = { Rojo: ROJO, Blanco: "#FFFFFF", Negro: "#000000", Morado: "#7F0087", Azul: "#1291C0" };

const POR_DEFECTO = {
  formato: "post",
  estilo: "glitch",
  fondo: ROJO,                // solo en serio
  kicker: "CHARLA",
  titulo: "Francisco José de Caldas y la medida de los Andes",
  detalle: "Jueves 4 de diciembre · 6:00 p. m. · Auditorio",
  pie: "MAESTRÍA EN CIENCIAS DE LA INFORMACIÓN Y LAS COMUNICACIONES",
  marca: "marcacion",         // "marcacion" (UD Facultad de Ingeniería) | "estandar" (U. Distrital)
  marcacion: "ud-ingenieria",
  retrato: "espinosa",        // clave de RETRATOS o "" para no poner retrato
  semilla: 1816,
};

// ---------- utilidades de texto ----------
function partirLineas(ctx, texto, ancho) {
  const lineas = [];
  let actual = "";
  for (const p of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (ctx.measureText(prueba).width > ancho && actual) { lineas.push(actual); actual = p; }
    else actual = prueba;
  }
  if (actual) lineas.push(actual);
  return lineas;
}
// Texto que se «decodifica»: cada carácter aparece en su umbral; antes, ruido.
function ruidoso(texto, p, semilla) {
  if (p >= 1) return texto;
  let s = semilla;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return [...texto].map((c) => (c === " " || p > r() * 0.85 ? c : RUIDO[(Math.random() * RUIDO.length) | 0])).join("");
}
const cargar = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export async function crearPieza(canvas, opciones = {}) {
  let o = { ...POR_DEFECTO, ...opciones };
  const ctx = canvas.getContext("2d");
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sabio = null, lienzoSabio = null, logo = null, t0 = performance.now(), raf = 0, clave = "";

  const glitch = () => o.estilo !== "serio";
  const claro = () => o.estilo === "glitch-claro" || (o.estilo === "serio" && o.fondo === "#FFFFFF");
  const fondo = () => (o.estilo === "glitch" ? "#0A0A0A" : o.estilo === "glitch-claro" ? "#FFFFFF" : o.fondo);
  const tinta = () => (claro() ? "#000000" : "#FFFFFF");

  // Caja del retrato según la orientación del formato.
  function cajaRetrato(W, H, m) {
    if (o.formato === "banner") return { x: W - m - H * 0.9, y: m * 0.5, w: H * 0.9, h: H - m };
    if (W > H) return { x: W * 0.56, y: m, w: W * 0.44 - m, h: H - 2 * m };
    // Vertical: arriba a la derecha, terminando antes del bloque del título.
    const alto = { historia: 0.5, post: 0.41, cuadrado: 0.37 }[o.formato] ?? 0.4;
    return { x: W * (o.formato === "cuadrado" ? 0.42 : 0.32), y: m * 1.9, w: W * (o.formato === "cuadrado" ? 0.58 : 0.68) - m, h: H * alto };
  }

  async function preparar() {
    const f = FORMATOS[o.formato];
    canvas.width = f.w; canvas.height = f.h;
    // Marca: negativo sobre fondos oscuros o de color, a color sobre blanco.
    const uso = claro() ? "color" : "negativo";
    logo = await cargar(`${MARCA}${o.marca === "estandar" ? "udistrital" : o.marcacion}-${uso}.svg`);
    // Retrato del Sabio en un canvas aparte que se compone en cada cuadro.
    const nueva = [o.formato, o.estilo, o.fondo, o.retrato, o.semilla].join("|");
    if (nueva !== clave) {
      clave = nueva;
      sabio?.destruir();
      sabio = null;
      if (o.retrato) {
        const m = margen(), c = cajaRetrato(f.w, f.h, m);
        lienzoSabio = document.createElement("canvas");
        lienzoSabio.width = Math.round(c.w); lienzoSabio.height = Math.round(c.h);
        const fondoSabio = o.estilo === "glitch" ? "#0A0A0A" : o.estilo === "glitch-claro" ? "transparent" : o.fondo === "#FFFFFF" ? "transparent" : o.fondo;
        sabio = await crearSabio(lienzoSabio, {
          retrato: RETRATOS[o.retrato] || RETRATOS.espinosa,
          modo: glitch() ? "glitch" : "guia",
          fondo: fondoSabio === "#0A0A0A" ? "#000000" : fondoSabio,
          celdas: o.formato === "banner" ? 6 : 8, bloques: o.formato === "banner" ? 6 : 12,
          semilla: o.semilla, hud: glitch(), datos: glitch() && o.formato !== "banner", intensidad: 0.65,
        });
      }
    }
  }

  const margen = () => Math.max(40, Math.round(70 * Math.min(canvas.width, canvas.height) / 1080));

  function cuadro(ahora) {
    const W = canvas.width, H = canvas.height, m = margen();
    const t = reducido ? 99 : Math.max(0, (ahora - t0) / 1000);
    const esIntro = o.formato === "intro";
    const horizontal = W > H;
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Fondo y retícula
    ctx.fillStyle = fondo(); ctx.fillRect(0, 0, W, H);
    if (glitch()) {
      const paso = Math.round(Math.min(W, H) / 10.8);
      ctx.strokeStyle = claro() ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= W; x += paso) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
      for (let y = 0; y <= H; y += paso) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
      ctx.stroke();
    }

    // Retrato
    if (sabio && lienzoSabio) {
      const c = cajaRetrato(W, H, m);
      ctx.drawImage(lienzoSabio, c.x, c.y, c.w, c.h);
    }

    // Medidas de la marca (en el banner va a la izquierda y el texto a su lado).
    const escala = Math.min(W, H) / 1080;
    const altoLogo = Math.round((o.formato === "banner" ? 102 : o.marca === "estandar" ? 62 : 70) * escala);
    const anchoLogo = logo ? altoLogo * (logo.naturalWidth / logo.naturalHeight) : 0;

    // Textos: en glitch se decodifican al empezar.
    const p = (desde, dura) => (glitch() ? Math.min(1, Math.max(0, (t - desde) / dura)) : 1);
    const textoX = o.formato === "banner" ? m + anchoLogo + m : m;
    const anchoTexto = o.formato === "banner" ? (o.retrato ? W - textoX - H * 0.9 - 2 * m : W - textoX - m)
      : horizontal ? (o.retrato ? W * 0.5 : W - 2 * m) : W - 2 * m;
    const tamTitulo = Math.round(({ banner: 120, historia: 104, post: 92, cuadrado: 80 }[o.formato] ?? 92) * escala);
    ctx.textBaseline = "alphabetic";
    ctx.font = `900 ${tamTitulo}px Montserrat, system-ui, sans-serif`;
    const lineas = partirLineas(ctx, o.titulo, anchoTexto).slice(0, o.formato === "banner" ? 2 : 4);
    const alto = lineas.length * tamTitulo * 1.02;
    let y = o.formato === "banner" ? H / 2 - alto / 2 + tamTitulo * 0.8
      : horizontal ? H / 2 - alto / 2 + tamTitulo * 0.35
      : H - m * 2.6 - alto - (o.detalle ? tamTitulo * 0.8 : 0);
    const kickerT = Math.round((o.formato === "banner" ? 44 : 30) * escala);
    if (o.kicker) {
      ctx.font = `700 ${kickerT}px Montserrat, system-ui, sans-serif`;
      ctx.fillStyle = o.estilo === "serio" && o.fondo === ROJO ? "#FFFFFF" : ROJO;
      ctx.fillText(ruidoso(o.kicker.toUpperCase(), p(0.2, 0.5), 3), textoX, y - tamTitulo * 0.95);
    }
    ctx.font = `900 ${tamTitulo}px Montserrat, system-ui, sans-serif`;
    ctx.fillStyle = tinta();
    lineas.forEach((l, i) => ctx.fillText(ruidoso(l, p(0.35 + i * 0.15, 0.8), 11 + i), textoX, y + i * tamTitulo * 1.02));
    const finTitulo = y + (lineas.length - 1) * tamTitulo * 1.02;
    if (o.detalle && o.formato !== "banner") {
      const td = Math.round(34 * escala);
      ctx.font = `600 ${td}px Montserrat, system-ui, sans-serif`;
      ctx.fillStyle = o.estilo === "serio" && o.fondo === ROJO ? "#FFFFFF" : ROJO;
      ctx.fillRect(textoX, finTitulo + td * 0.9, Math.round(110 * escala), Math.max(4, Math.round(6 * escala)));
      ctx.fillStyle = tinta();
      ctx.fillText(ruidoso(o.detalle, p(1.0, 0.6), 21), textoX, finTitulo + td * 2.4);
    }

    // Interferencia (solo glitch): franjas desplazadas al empezar y de vez en cuando.
    if (glitch() && !reducido) {
      const fase = t % 3.2;
      if (t < 1.4 || fase < 0.18) {
        const n = t < 1.4 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const yy = Math.random() * H, hh = H * (0.006 + Math.random() * 0.03), dx = (Math.random() - 0.5) * W * 0.05;
          ctx.drawImage(canvas, 0, yy, W, hh, dx, yy, W, hh);
          if (Math.random() < 0.4) { ctx.fillStyle = "rgba(228,3,46,0.35)"; ctx.fillRect(0, yy, W, Math.max(2, hh * 0.1)); }
        }
      }
    }

    // Pie (programa o unidades, en mayúsculas) y marca, encima de todo y sin efectos.
    if (o.pie && o.formato !== "banner") {
      const tp = Math.round(22 * escala);
      ctx.font = `600 ${tp}px Montserrat, system-ui, sans-serif`;
      ctx.fillStyle = claro() ? "#555555" : "rgba(255,255,255,0.8)";
      for (const [i, l] of partirLineas(ctx, o.pie, W - 2 * m).entries()) ctx.fillText(l, m, H - m + tp * 0.2 - (partirLineas(ctx, o.pie, W - 2 * m).length - 1 - i) * tp * 1.3);
    }
    // En la intro la marca entra a corte (aparece, sin animarse) después del título.
    if (logo && (!esIntro || t > 2.1 || reducido)) ctx.drawImage(logo, m, o.formato === "banner" ? (H - altoLogo) / 2 : m, anchoLogo, altoLogo);

    // Intro: cierra a negro (o blanco) en el último medio segundo.
    if (esIntro && !reducido) {
      const dur = FORMATOS.intro.video;
      const f = suave((t - (dur - 0.5)) / 0.5);
      if (f > 0) { ctx.globalAlpha = f; ctx.fillStyle = fondo(); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    }
    raf = requestAnimationFrame(cuadro);
  }

  await preparar();
  if (document.fonts?.ready) await document.fonts.ready;
  raf = requestAnimationFrame(cuadro);

  return {
    async configurar(nuevas) { o = { ...o, ...nuevas }; await preparar(); this.reproducir(); },
    /** Vuelve a empezar la animación (decodificación del texto y sincronización del retrato). */
    reproducir() { t0 = performance.now(); sabio?.reiniciar(); },
    png: () => canvas.toDataURL("image/png"),
    /** Graba `segundos` de la animación desde el principio y devuelve un Blob WebM. */
    grabar(segundos = FORMATOS[o.formato].video || 6) {
      const tipo = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x));
      const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 8e6 });
      const partes = [];
      rec.ondataavailable = (e) => partes.push(e.data);
      const listo = new Promise((ok) => (rec.onstop = () => ok(new Blob(partes, { type: "video/webm" }))));
      this.reproducir();
      rec.start();
      setTimeout(() => rec.stop(), segundos * 1000);
      return listo;
    },
    opciones: () => ({ ...o }),
    destruir() { cancelAnimationFrame(raf); sabio?.destruir(); },
  };
}
