// Hipsómetro de Caldas: el agua hierve a menos temperatura cuanto más alto, y midiendo esa temperatura se calcula
// la altitud. Visualización interactiva en <canvas> con la marca (semitono, retícula, rojo #E4032E):
// a la izquierda un perfil esquemático de los Andes con un marcador que se arrastra; a la derecha una olla con
// burbujas, un termómetro y la lectura de altitud, presión y temperatura de ebullición.
//
//   import { crearHipsometro } from "./hipsometro.js";
//   const h = crearHipsometro(canvas, { estilo: "glitch", recorrido: true });
//   h.ir("santafe");  h.ir(3200);  h.recorrido(false);  h.destruir();
//
// Física: presión con la fórmula barométrica estándar, P = 101,325 · (1 − 2,25577·10⁻⁵ · h)^5,25588 kPa, y
// temperatura de ebullición del agua con la ecuación de Antoine (A = 8,07131, B = 1730,63, C = 233,426; mmHg, °C).
// En Santafé (2 640 m) da 91,2 °C.

const ROJO = "#E4032E";

export function presion(h) {
  return 101.325 * Math.pow(1 - 2.25577e-5 * h, 5.25588); // kPa
}
export function ebullicion(h) {
  const mmHg = presion(h) * 7.50062;
  return 1730.63 / (8.07131 - Math.log10(mmHg)) - 233.426; // °C
}

// Perfil esquemático (no es un mapa): x de 0 a 1 y altitud en metros, con los lugares de Caldas.
const PUNTOS = [
  [0, 0], [0.08, 120], [0.17, 900], [0.25, 1737], [0.33, 3300], [0.39, 4600], [0.45, 2640], [0.53, 3900],
  [0.6, 2850], [0.67, 4100], [0.75, 6263], [0.83, 3800], [0.92, 1500], [1, 300],
];
// dx, dy: dónde va la etiqueta respecto al punto (en unidades de escala), para que no se pisen.
export const LUGARES_H = [
  { id: "mar", nombre: "Nivel del mar", x: 0, h: 0, dx: 10, dy: -34 },
  { id: "popayan", nombre: "Popayán", x: 0.25, h: 1737, nota: "1768", dx: -150, dy: -44 },
  { id: "santafe", nombre: "Santafé", x: 0.45, h: 2640, nota: "Observatorio", dx: -60, dy: 30 },
  { id: "quito", nombre: "Quito", x: 0.6, h: 2850, nota: "1802", dx: 14, dy: 30 },
  { id: "chimborazo", nombre: "Chimborazo", x: 0.75, h: 6263, nota: "cumbre", dx: 16, dy: -20 },
];

// Curva suave (Catmull-Rom) por los puntos del perfil.
function alturaEn(x) {
  x = Math.max(0, Math.min(1, x));
  let i = PUNTOS.findIndex((p, k) => k < PUNTOS.length - 1 && x >= p[0] && x <= PUNTOS[k + 1][0]);
  if (i < 0) i = PUNTOS.length - 2;
  const p0 = PUNTOS[Math.max(0, i - 1)], p1 = PUNTOS[i], p2 = PUNTOS[i + 1], p3 = PUNTOS[Math.min(PUNTOS.length - 1, i + 2)];
  const t = (x - p1[0]) / (p2[0] - p1[0]);
  const t2 = t * t, t3 = t2 * t;
  const h = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
  return Math.max(0, h);
}

const fmt = (n, d = 0) => n.toLocaleString("es-CO", { minimumFractionDigits: d, maximumFractionDigits: d });

export function crearHipsometro(canvas, opciones = {}) {
  let o = { estilo: "glitch", recorrido: false, ...opciones };
  const ctx = canvas.getContext("2d");
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, dpr = 1, raf = 0, x = 0.45, xMeta = 0.45, arrastrando = false, t0 = performance.now(), ultimoCambio = 0;
  const burbujas = [];

  const tema = () => ({
    glitch: { fondo: "#0A0A0A", tinta: "#FFFFFF", suave: "rgba(255,255,255,0.08)", texto2: "#BDBDBD" },
    "glitch-claro": { fondo: "#FFFFFF", tinta: "#000000", suave: "rgba(0,0,0,0.07)", texto2: "#555555" },
    serio: { fondo: ROJO, tinta: "#FFFFFF", suave: "rgba(255,255,255,0.14)", texto2: "rgba(255,255,255,0.85)" },
  }[o.estilo] || {});

  function tamano() {
    dpr = Math.min(2, devicePixelRatio || 1);
    // Tamaño de diseño (clientWidth no cambia con el zoom de la cámara de la presentación).
    W = Math.round((canvas.clientWidth || canvas.width) * dpr);
    H = Math.round((canvas.clientHeight || canvas.height) * dpr);
    canvas.width = W; canvas.height = H;
  }

  function cuadro(ahora) {
    const c = tema();
    const A = o.estilo === "serio" ? "#FFFFFF" : ROJO; // acento: blanco sobre el fondo rojo del estilo serio
    const t = (ahora - t0) / 1000;
    // Recorrido automático por los lugares de Caldas, cuatro segundos en cada uno.
    if (o.recorrido && !arrastrando && ahora - ultimoCambio > 4000) {
      const visitas = ["popayan", "quito", "santafe", "chimborazo", "mar"];
      const i = (Math.floor((ahora - t0) / 4000)) % visitas.length;
      xMeta = LUGARES_H.find((l) => l.id === visitas[i]).x;
      ultimoCambio = ahora;
    }
    x += (xMeta - x) * (reducido ? 1 : 0.08);
    const h = alturaEn(x), T = ebullicion(h), P = presion(h);
    const u = Math.min(W, H) / 900; // unidad de escala
    const m = 60 * u;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = c.fondo; ctx.fillRect(0, 0, W, H);
    // Retícula
    const paso = Math.round(H / 9);
    ctx.strokeStyle = c.suave; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 0; gx <= W; gx += paso) { ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, H); }
    for (let gy = 0; gy <= H; gy += paso) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(W, gy + 0.5); }
    ctx.stroke();

    // ---------- perfil de los Andes (izquierda) ----------
    const px0 = m + 70 * u, px1 = W * 0.6, py0 = m * 2.2, py1 = H - m * 1.6;
    const X = (xx) => px0 + xx * (px1 - px0);
    const Y = (hh) => py1 - (hh / 6800) * (py1 - py0);
    // Montaña en semitono: puntos más grandes hacia abajo, recortados por el perfil.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(X(0), py1);
    for (let k = 0; k <= 200; k++) ctx.lineTo(X(k / 200), Y(alturaEn(k / 200)));
    ctx.lineTo(X(1), py1);
    ctx.closePath();
    ctx.clip();
    const p = Math.max(5, 9 * u);
    ctx.fillStyle = c.tinta;
    for (let yy = py0; yy <= py1 + p; yy += p) {
      const r = p * 0.18 + ((yy - py0) / (py1 - py0)) * p * 0.32;
      for (let xx = px0 + ((yy / p) % 2) * p * 0.5; xx <= px1; xx += p) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, 7); ctx.fill(); }
    }
    ctx.restore();
    // Línea del perfil
    ctx.strokeStyle = c.tinta; ctx.lineWidth = 2 * u;
    ctx.beginPath();
    for (let k = 0; k <= 200; k++) { const xx = X(k / 200), yy = Y(alturaEn(k / 200)); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
    // Escala de altitud
    ctx.font = `600 ${13 * u}px Montserrat, system-ui, sans-serif`;
    ctx.fillStyle = c.texto2; ctx.textAlign = "right";
    for (let a = 0; a <= 6000; a += 1000) {
      ctx.fillText(`${fmt(a)} m`, px0 - 8 * u, Y(a) + 4 * u);
      ctx.fillStyle = c.suave; ctx.fillRect(px0, Y(a), px1 - px0, 1); ctx.fillStyle = c.texto2;
    }
    ctx.textAlign = "left";
    // Lugares: punto rojo y etiqueta sobre una placa del color del fondo, con una guía hasta el punto.
    for (const l of LUGARES_H) {
      const lx = X(l.x), ly = Y(alturaEn(l.x));
      const ex = lx + l.dx * u, ey = ly + l.dy * u;
      const n1 = l.nombre.toUpperCase(), n2 = `${fmt(l.h)} m${l.nota ? " · " + l.nota : ""}`;
      ctx.font = `700 ${14 * u}px Montserrat, system-ui, sans-serif`;
      const a1 = ctx.measureText(n1).width;
      ctx.font = `600 ${12 * u}px Montserrat, system-ui, sans-serif`;
      const ancho = Math.max(a1, ctx.measureText(n2).width) + 16 * u;
      ctx.strokeStyle = A; ctx.lineWidth = 1.5 * u;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(ex + (l.dx < 0 ? ancho : 0), ey + 8 * u); ctx.stroke();
      ctx.fillStyle = c.fondo; ctx.fillRect(ex, ey - 6 * u, ancho, 38 * u);
      ctx.strokeStyle = c.suave.replace(/0\.\d+\)/, "0.5)"); ctx.lineWidth = 1 * u; ctx.strokeRect(ex, ey - 6 * u, ancho, 38 * u);
      ctx.fillStyle = c.tinta; ctx.font = `700 ${14 * u}px Montserrat, system-ui, sans-serif`;
      ctx.fillText(n1, ex + 8 * u, ey + 10 * u);
      ctx.fillStyle = c.texto2; ctx.font = `600 ${12 * u}px Montserrat, system-ui, sans-serif`;
      ctx.fillText(n2, ex + 8 * u, ey + 26 * u);
      ctx.fillStyle = A; ctx.fillRect(lx - 5 * u, ly - 5 * u, 10 * u, 10 * u);
    }
    // Marcador
    const mx = X(x), my = Y(h);
    ctx.setLineDash([6 * u, 6 * u]); ctx.strokeStyle = A; ctx.lineWidth = 2 * u;
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, py1); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = A; ctx.beginPath(); ctx.arc(mx, my, 11 * u, 0, 7); ctx.fill();
    ctx.strokeStyle = c.fondo; ctx.lineWidth = 3 * u; ctx.stroke();
    ctx.fillStyle = c.texto2; ctx.font = `600 ${12 * u}px Montserrat, system-ui, sans-serif`;
    ctx.fillText("Arrastre el punto por el perfil · perfil esquemático, no a escala horizontal", px0, H - m * 0.7);

    // ---------- olla y termómetro (derecha) ----------
    const ox = W * 0.66, oy = H * 0.36, ow = W * 0.17, oh = H * 0.32;
    // Agua y burbujas: más burbujas cerca del hervor (siempre hierve: estamos en el punto de ebullición)
    ctx.fillStyle = o.estilo === "serio" ? "rgba(255,255,255,0.18)" : "rgba(18,145,192,0.35)";
    ctx.fillRect(ox, oy + oh * 0.25, ow, oh * 0.75);
    if (!reducido && Math.random() < 0.6) burbujas.push({ x: ox + 10 * u + Math.random() * (ow - 20 * u), y: oy + oh - 6 * u, r: (3 + Math.random() * 6) * u, v: (40 + Math.random() * 60) * u });
    ctx.strokeStyle = c.tinta; ctx.lineWidth = 2 * u;
    for (let i = burbujas.length - 1; i >= 0; i--) {
      const b = burbujas[i];
      b.y -= b.v / 60; b.x += Math.sin((t + i) * 6) * 0.4 * u;
      if (b.y < oy + oh * 0.25) { burbujas.splice(i, 1); continue; }
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke();
    }
    // Vapor
    if (!reducido) {
      ctx.strokeStyle = c.suave.replace(/0\.\d+\)/, "0.35)"); ctx.lineWidth = 3 * u;
      for (let k = 0; k < 3; k++) {
        const vx = ox + ow * (0.25 + k * 0.25);
        ctx.beginPath();
        for (let s = 0; s <= 20; s++) { const yy = oy + oh * 0.2 - s * 5 * u; const xx = vx + Math.sin(t * 3 + s * 0.5 + k) * 6 * u; s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
    }
    // Olla (contorno) y fuego
    ctx.strokeStyle = c.tinta; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(ox, oy + oh * 0.12); ctx.lineTo(ox, oy + oh); ctx.lineTo(ox + ow, oy + oh); ctx.lineTo(ox + ow, oy + oh * 0.12); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const fx = ox + ow * (0.1 + k * 0.2), fh = (14 + Math.sin(t * 10 + k * 2) * 5) * u;
      ctx.fillStyle = A; ctx.beginPath(); ctx.moveTo(fx - 7 * u, oy + oh + 26 * u); ctx.lineTo(fx, oy + oh + 26 * u - fh); ctx.lineTo(fx + 7 * u, oy + oh + 26 * u); ctx.fill();
    }
    // Termómetro (75 a 100 °C: llega a la cumbre del Chimborazo, 79 °C)
    const tx = W * 0.89, ty0 = H * 0.2, ty1 = H * 0.72, tw = 18 * u;
    const TY = (temp) => ty1 - ((temp - 75) / 25) * (ty1 - ty0);
    ctx.strokeStyle = c.tinta; ctx.lineWidth = 2 * u; ctx.strokeRect(tx - tw / 2, ty0, tw, ty1 - ty0);
    ctx.fillStyle = A; ctx.fillRect(tx - tw / 2 + 3 * u, TY(T), tw - 6 * u, ty1 - TY(T));
    ctx.beginPath(); ctx.arc(tx, ty1 + tw * 0.7, tw * 0.9, 0, 7); ctx.fill();
    ctx.font = `600 ${12 * u}px Montserrat, system-ui, sans-serif`; ctx.fillStyle = c.texto2;
    for (let temp = 75; temp <= 100; temp += 5) { ctx.fillRect(tx + tw / 2, TY(temp), 8 * u, 2 * u); ctx.fillText(`${temp} °C`, tx + tw / 2 + 12 * u, TY(temp) + 4 * u); }

    // Lectura
    ctx.fillStyle = c.tinta; ctx.font = `900 ${64 * u}px Montserrat, system-ui, sans-serif`;
    ctx.fillText(`${fmt(T, 1)} °C`, ox - 10 * u, H - m * 1.8);
    ctx.font = `600 ${17 * u}px Montserrat, system-ui, sans-serif`; ctx.fillStyle = c.texto2;
    ctx.fillText(`El agua hierve a esta temperatura a ${fmt(h)} m`, ox - 10 * u, H - m * 1.8 + 30 * u);
    ctx.fillText(`Presión: ${fmt(P, 1)} kPa (${fmt((P / 101.325) * 100)} % del nivel del mar)`, ox - 10 * u, H - m * 1.8 + 54 * u);

    // Título
    ctx.fillStyle = o.estilo === "serio" ? "#FFFFFF" : A; ctx.font = `700 ${16 * u}px Montserrat, system-ui, sans-serif`;
    ctx.fillText("EL HIPSÓMETRO DE CALDAS", m, m * 1.05);
    ctx.fillStyle = c.tinta; ctx.font = `800 ${30 * u}px Montserrat, system-ui, sans-serif`;
    ctx.fillText("Más alto, el agua hierve más frío", m, m * 1.05 + 36 * u);

    raf = requestAnimationFrame(cuadro);
  }

  // Arrastre del marcador
  const aX = (e) => {
    const r = canvas.getBoundingClientRect();
    return ((e.clientX - r.left) * dpr - 60 * Math.min(W, H) / 900) / (W * 0.6 - 60 * Math.min(W, H) / 900);
  };
  const bajar = (e) => { const xx = aX(e); if (xx >= -0.05 && xx <= 1.05) { arrastrando = true; xMeta = Math.max(0, Math.min(1, xx)); canvas.setPointerCapture?.(e.pointerId); } };
  const mover = (e) => { if (arrastrando) xMeta = Math.max(0, Math.min(1, aX(e))); };
  const soltar = () => { arrastrando = false; ultimoCambio = performance.now(); };
  canvas.addEventListener("pointerdown", bajar);
  canvas.addEventListener("pointermove", mover);
  canvas.addEventListener("pointerup", soltar);
  canvas.style.touchAction = "none";
  canvas.style.cursor = "ew-resize";
  const ro = new ResizeObserver(tamano);
  ro.observe(canvas);
  tamano();
  cuadro(performance.now()); // primer cuadro de inmediato (capturas, impresión, fuentes de OBS)

  return {
    /** Lleva el marcador a un lugar ("popayan", "santafe", "quito", "chimborazo", "mar") o a una altitud en metros. */
    ir(destino) {
      if (typeof destino === "string") { const l = LUGARES_H.find((k) => k.id === destino); if (l) xMeta = l.x; }
      else { let mejor = 0, d = Infinity; for (let k = 0; k <= 400; k++) { const dd = Math.abs(alturaEn(k / 400) - destino); if (dd < d) { d = dd; mejor = k / 400; } } xMeta = mejor; }
      ultimoCambio = performance.now();
    },
    recorrido(activo = true) { o.recorrido = activo; ultimoCambio = 0; },
    configurar(n) { o = { ...o, ...n }; },
    destruir() { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("pointerdown", bajar); canvas.removeEventListener("pointermove", mover); canvas.removeEventListener("pointerup", soltar); },
  };
}
