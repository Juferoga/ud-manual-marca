// Fondo glitch: lienzo animado para la presentación glitch (glitch.html) y las escenas de transmisión.
// Misma interfaz que el fondo de la plantilla web (fondo.js):
//
//   const fondo = iniciarFondo(canvas, caja);   // caja = { x0, x1, y0, y1 } que encierra todos los marcos
//   fondo.camara({ x, y, z, r });               // en cada cuadro mientras la cámara se mueve
//   fondo.tema(oscuro);                         // true con el tema oscuro
//   fondo.audio(fuente);                        // opcional: { nivel(): 0-1 } (microfono.js) sube la interferencia
//
// Todo vive en coordenadas del lienzo (se acerca, se aleja y gira con la cámara):
// - la retícula de 100 unidades, la misma que llevan los marcos;
// - una «niebla» de semitono: puntos cuyo tamaño sigue un ruido que se desplaza despacio;
// - bloques rojos, negros (blancos en oscuro) y marcos de línea que aparecen y se apagan en celdas de la retícula,
//   como los del retrato del Sabio, y datos sueltos de sincronización;
// - el recorrido de Caldas (Popayán 1768 → Quito 1802 → Santafé 1805) con coordenadas reales, como nodos sobre la
//   retícula unidos por una línea roja punteada que recorre un pulso (opción lugares, por defecto activa);
// - interferencia: cortes horizontales desplazados, más fuertes mientras la cámara vuela o mientras se habla.
// A 30 fps como máximo; se detiene con la pestaña oculta y con prefers-reduced-motion queda quieto.

import { LUGARES, RECORRIDO, coordenadas } from "./caldas.js";

const ROJO = "#E4032E";
const CELDA = 100;
const ETIQUETAS = ["SINC", "MEMORIA", "1768", "1816", "2°26′ N", "76°36′ O", "Δt", "TRAMA", "NODO", "∴", "POPAYÁN", "SANTAFÉ"];

// Ruido de valor 2D suave (sin dependencias).
function ruido(semilla = 7) {
  const p = new Uint8Array(512);
  let s = semilla;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const base = Array.from({ length: 256 }, (_, i) => i).sort(() => r() - 0.5);
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const v = (x, y) => p[(p[x & 255] + y) & 255] / 255;
  const f = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = f(x - xi), yf = f(y - yi);
    const a = v(xi, yi), b = v(xi + 1, yi), c = v(xi, yi + 1), d = v(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

// Opciones de suavidad (para que el texto encima se lea): opacidad (0-1, multiplica todo el fondo), puntos
// ("cuadro" o "circulo"), bloques (cuántos bloques en reposo), opacidadBloques (tope absoluto de los bloques, por
// ejemplo 0.15) y zonasLimpias ([{ x0, y0, x1, y1 }] en coordenadas del lienzo donde no se dibujan bloques, puntos
// ni datos: detrás de los títulos).
export function iniciarFondo(canvas, caja, {
  animado = true, lugares = true, cajaMapa = null, escalaTexto = 1,
  opacidad = 1, puntos = "cuadro", bloques: nBloques = 14, opacidadBloques = null, zonasLimpias = [],
} = {}) {
  const limpio = (x, y, w = 0, h = 0) => zonasLimpias.some((z) => x < z.x1 && x + w > z.x0 && y < z.y1 && y + h > z.y0);
  const cx = canvas.getContext("2d");
  const quieto = !animado || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n2 = ruido(11);
  let cam = { x: (caja.x0 + caja.x1) / 2, y: (caja.y0 + caja.y1) / 2, z: 0.1, r: 0 };
  let oscuro = true, dpr = 1, energia = 0, t = 0;
  let bloques = [], datos = [], cortes = [], fuente = null, primera = true;

  // Recorrido de Caldas proyectado en el lienzo: el mapa ocupa el 70 % del alto de la caja, centrado
  // (equirectangular; cerca del ecuador basta).
  const geo = LUGARES.reduce((g, l) => ({ lat0: Math.min(g.lat0, l.lat), lat1: Math.max(g.lat1, l.lat), lon0: Math.min(g.lon0, l.lon), lon1: Math.max(g.lon1, l.lon) }), { lat0: 90, lat1: -90, lon0: 180, lon1: -180 });
  // cajaMapa (opcional) ubica el mapa en otra zona del lienzo, por ejemplo a un lado del título.
  const cm = cajaMapa || { x0: caja.x0, y0: caja.y0 + (caja.y1 - caja.y0) * 0.15, x1: caja.x1, y1: caja.y1 - (caja.y1 - caja.y0) * 0.15 };
  const escala = Math.min((cm.y1 - cm.y0) / (geo.lat1 - geo.lat0), (cm.x1 - cm.x0) / (geo.lon1 - geo.lon0));
  const cxm = (cm.x0 + cm.x1) / 2, cym = (cm.y0 + cm.y1) / 2;
  const nodos = Object.fromEntries(LUGARES.map((l) => [l.id, {
    ...l,
    x: cxm + (l.lon - (geo.lon0 + geo.lon1) / 2) * escala,
    y: cym - (l.lat - (geo.lat0 + geo.lat1) / 2) * escala,
  }]));
  const ruta = RECORRIDO.map((id) => nodos[id]);

  function tamano() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    pintar();
  }

  // Misma transformación que #world en main.js: translate(centro) scale(z) rotate(-r) translate(-x, -y).
  function matriz() {
    const th = (-cam.r * Math.PI) / 180, z = cam.z * dpr;
    const a = z * Math.cos(th), b = z * Math.sin(th), c = -b, d = a;
    const ox = (innerWidth / 2) * dpr, oy = (innerHeight / 2) * dpr;
    return [a, b, c, d, ox - (a * cam.x + c * cam.y), oy - (b * cam.x + d * cam.y)];
  }

  // Rectángulo del lienzo visible (aprox., sin rotación) para generar bloques cerca de la cámara.
  function vista() {
    const w = innerWidth / cam.z, h = innerHeight / cam.z;
    return { x0: cam.x - w / 2, y0: cam.y - h / 2, x1: cam.x + w / 2, y1: cam.y + h / 2 };
  }

  function nuevoBloque() {
    const v = vista();
    const tipos = ["rojo", "rojo", "tinta", "tinta", "marco", "marco-rojo", "barra"];
    const tipo = tipos[(Math.random() * tipos.length) | 0];
    let w = 1 + ((Math.random() * 2) | 0), h = 1 + ((Math.random() * 2) | 0);
    if (tipo === "barra") [w, h] = Math.random() < 0.5 ? [1, 3] : [3, 1];
    return {
      tipo, w, h,
      c: Math.floor((v.x0 + Math.random() * (v.x1 - v.x0)) / CELDA),
      f: Math.floor((v.y0 + Math.random() * (v.y1 - v.y0)) / CELDA),
      nace: t, vida: 0.6 + Math.random() * 2.4, parpadeo: Math.random() < 0.3,
    };
  }

  function pintar() {
    const W = canvas.width, H = canvas.height, m = matriz();
    const tinta = oscuro ? "255,255,255" : "0,0,0";
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, W, H);
    cx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    const z = cam.z * dpr;
    // Sin tamaño de ventana o sin zoom todavía (z = 0): no hay nada que pintar y los bucles de abajo no terminarían.
    if (!(z > 0) || !W || !H) return;
    const v = vista();
    const margen = CELDA * 2;

    // Retícula (se aclara con poco zoom para no pasar de ~24 px entre líneas).
    let paso = CELDA;
    while (paso * z < 24 * dpr) paso *= 2;
    cx.strokeStyle = `rgba(${tinta},${(oscuro ? 0.06 : 0.07) * (0.5 + 0.5 * opacidad)})`;
    cx.lineWidth = 1 / z * dpr;
    cx.beginPath();
    for (let x = Math.floor((v.x0 - margen) / paso) * paso; x <= v.x1 + margen; x += paso) { cx.moveTo(x, v.y0 - margen); cx.lineTo(x, v.y1 + margen); }
    for (let y = Math.floor((v.y0 - margen) / paso) * paso; y <= v.y1 + margen; y += paso) { cx.moveTo(v.x0 - margen, y); cx.lineTo(v.x1 + margen, y); }
    cx.stroke();

    // Niebla de semitono: puntos en una rejilla del lienzo; el tamaño sigue un ruido que se desplaza.
    let p = 36;
    while (p * z < 7 * dpr) p *= 2;
    cx.fillStyle = `rgba(${tinta},${(oscuro ? 0.13 : 0.12) * opacidad})`;
    const deriva = t * 0.04;
    if (puntos === "circulo") cx.beginPath();
    for (let x = Math.floor(v.x0 / p) * p; x <= v.x1 + p; x += p) {
      for (let y = Math.floor(v.y0 / p) * p; y <= v.y1 + p; y += p) {
        const d = n2(x / 900 + deriva, y / 900 - deriva * 0.6) * 1.6 - 0.75;
        if (d <= 0 || limpio(x, y)) continue;
        const r = Math.min(p * 0.42, d * p * 0.5);
        if (puntos === "circulo") { cx.moveTo(x + r, y); cx.arc(x, y, r, 0, Math.PI * 2); }
        else cx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    if (puntos === "circulo") cx.fill();

    // Recorrido de Caldas: línea punteada, pulso que la recorre y nodos.
    if (lugares) {
      const lw = 2 / z * dpr;
      cx.strokeStyle = ROJO; cx.lineWidth = lw; cx.globalAlpha = 0.55;
      cx.setLineDash([10 / z * dpr, 8 / z * dpr]);
      cx.beginPath();
      ruta.forEach((n, i) => (i ? cx.lineTo(n.x, n.y) : cx.moveTo(n.x, n.y)));
      cx.stroke();
      cx.setLineDash([]);
      // Pulso: recorre la ruta en 9 s y vuelve a empezar.
      const tramos = ruta.slice(1).map((n, i) => Math.hypot(n.x - ruta[i].x, n.y - ruta[i].y));
      let d = ((t % 9) / 9) * tramos.reduce((a, b) => a + b, 0);
      for (let i = 0; i < tramos.length; i++) {
        if (d <= tramos[i]) {
          const a = ruta[i], b = ruta[i + 1], f = d / tramos[i];
          const s = 10 / z * dpr;
          cx.globalAlpha = 0.9; cx.fillStyle = ROJO;
          cx.fillRect(a.x + (b.x - a.x) * f - s, a.y + (b.y - a.y) * f - s, s * 2, s * 2);
          break;
        }
        d -= tramos[i];
      }
      for (const n of ruta) {
        const s = 22;
        cx.globalAlpha = 0.85; cx.fillStyle = ROJO; cx.fillRect(n.x - s / 2, n.y - s / 2, s, s);
        cx.globalAlpha = 0.5; cx.strokeStyle = `rgb(${tinta})`; cx.lineWidth = lw; cx.strokeRect(n.x - s * 1.6, n.y - s * 1.6, s * 3.2, s * 3.2);
      }
      cx.globalAlpha = 1;
    }

    // Bloques
    for (const b of bloques) {
      const edad = (t - b.nace) / b.vida;
      if (edad < 0 || edad > 1) continue;
      if (b.parpadeo && ((t * 12) | 0) % 3 === 0) continue;
      const a = edad < 0.12 ? edad / 0.12 : edad > 0.85 ? (1 - edad) / 0.15 : 1;
      const x = b.c * CELDA, y = b.f * CELDA, w = b.w * CELDA, h = b.h * CELDA;
      if (limpio(x, y, w, h)) continue;
      const tope = opacidadBloques ?? (oscuro ? 0.55 : 0.5) * opacidad;
      cx.globalAlpha = Math.round(a * 4) / 4 * tope; // aparece en escalones, no en fundido
      if (b.tipo === "rojo" || b.tipo === "barra") { cx.fillStyle = ROJO; cx.fillRect(x, y, w, h); }
      else if (b.tipo === "tinta") { cx.fillStyle = `rgb(${tinta})`; cx.globalAlpha *= opacidadBloques == null ? 0.5 : 0.8; cx.fillRect(x, y, w, h); }
      else { cx.strokeStyle = b.tipo === "marco-rojo" ? ROJO : `rgb(${tinta})`; cx.lineWidth = 2 / z * dpr; cx.strokeRect(x, y, w, h); }
    }
    cx.globalAlpha = 1;

    // Datos sueltos (tamaño fijo en pantalla)
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.font = `600 ${11 * dpr}px Montserrat, system-ui, sans-serif`;
    for (const d of datos) {
      const edad = (t - d.nace) / d.vida;
      if (edad < 0 || edad > 1 || limpio(d.x - 20, d.y - 30, 260, 40)) continue;
      const X = m[0] * d.x + m[2] * d.y + m[4], Y = m[1] * d.x + m[3] * d.y + m[5];
      const n = Math.min(d.texto.length, Math.floor(edad * d.texto.length * 4));
      cx.fillStyle = ROJO; cx.fillRect(X - 7 * dpr, Y - 8 * dpr, 3 * dpr, 10 * dpr);
      cx.fillStyle = `rgba(${tinta},0.55)`;
      cx.fillText(d.texto.slice(0, n), X, Y);
    }

    if (lugares) {
      for (const n of ruta) {
        const k = escalaTexto * dpr;
        const X = m[0] * n.x + m[2] * n.y + m[4] + 22 * k, Y = m[1] * n.x + m[3] * n.y + m[5];
        cx.font = `700 ${12 * k}px Montserrat, system-ui, sans-serif`;
        cx.fillStyle = `rgba(${tinta},0.8)`;
        cx.fillText(`${n.nombre} · ${n.anio}`, X, Y - 2 * k);
        cx.font = `600 ${10 * k}px Montserrat, system-ui, sans-serif`;
        cx.fillStyle = `rgba(${tinta},0.5)`;
        cx.fillText(coordenadas(n), X, Y + 12 * k);
        cx.fillStyle = ROJO;
        cx.fillText(n.nota, X, Y + 25 * k);
      }
    }

    // Interferencia: franjas de pantalla copiadas con un desplazamiento horizontal.
    for (const c of cortes) {
      const y = c.y * H, hh = c.h * H;
      cx.drawImage(canvas, 0, y, W, hh, c.dx * dpr * (0.4 + 0.6 * opacidad), y, W, hh);
      cx.fillStyle = c.rojo ? `rgba(228,3,46,${0.25 * opacidad})` : `rgba(${tinta},${0.05 * opacidad})`;
      cx.fillRect(0, y, W, Math.max(1, hh * 0.08));
    }
  }

  let previo = performance.now(), ultimo = 0, raf = 0;
  function cuadro(ahora) {
    raf = requestAnimationFrame(cuadro);
    if (ahora - ultimo < 33) return;
    const dt = Math.min(0.1, (ahora - previo) / 1000);
    previo = ultimo = ahora;
    t += dt;
    energia = Math.max(0, energia - dt * 1.6);
    if (fuente) energia = Math.max(energia, fuente.nivel() * 0.9); // la voz también sube la interferencia
    // Población de bloques y datos: más mientras la cámara vuela.
    bloques = bloques.filter((b) => t - b.nace < b.vida);
    const meta = nBloques + Math.round(energia * nBloques * 2);
    while (bloques.length < meta) bloques.push(nuevoBloque());
    datos = datos.filter((d) => t - d.nace < d.vida);
    if (datos.length < 4 && Math.random() < 0.05 + energia * 0.2) {
      const b = nuevoBloque();
      datos.push({ x: b.c * CELDA + 12, y: b.f * CELDA + 30, texto: `${ETIQUETAS[(Math.random() * ETIQUETAS.length) | 0]} · ${Math.random().toString(16).slice(2, 6).toUpperCase()}`, nace: t, vida: 1.5 + Math.random() * 2 });
    }
    // Cortes: ráfagas esporádicas en reposo, casi continuas en vuelo.
    if (cortes.length && Math.random() < 0.5) cortes = [];
    if (Math.random() < 0.025 + energia * 0.5) {
      cortes = Array.from({ length: 1 + ((Math.random() * (2 + energia * 6)) | 0) }, () => ({
        y: Math.random(), h: 0.005 + Math.random() * 0.04, dx: (Math.random() - 0.5) * (20 + energia * 90), rojo: Math.random() < 0.4,
      }));
    }
    pintar();
  }

  addEventListener("resize", tamano);
  tamano();
  if (quieto) {
    // Composición fija: la retícula, la niebla y algunos bloques.
    for (let i = 0; i < 12; i++) bloques.push({ ...nuevoBloque(), nace: 0, vida: 1e9, parpadeo: false });
    t = 1;
    pintar();
  } else {
    raf = requestAnimationFrame(cuadro);
    document.addEventListener("visibilitychange", () => {
      cancelAnimationFrame(raf);
      previo = performance.now();
      if (!document.hidden) raf = requestAnimationFrame(cuadro);
    });
  }

  return {
    camara(c) {
      // La velocidad de la cámara (en pantalla) alimenta la interferencia. La primera llamada solo ubica la cámara.
      if (primera) primera = false;
      else {
        const mov = Math.hypot((c.x - cam.x) * c.z, (c.y - cam.y) * c.z) + Math.abs(Math.log((c.z || 1) / (cam.z || 1))) * 400;
        energia = Math.min(1, energia + mov / 900);
      }
      cam = { ...c };
      pintar(); // al ritmo de la cámara, para que el fondo no se quede atrás de los marcos
    },
    tema(o) { oscuro = o; pintar(); },
    audio(f) { fuente = f; },
  };
}
