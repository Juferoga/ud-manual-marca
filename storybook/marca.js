// Datos compartidos por las historias: paleta, versiones de la marca y utilidades.
// Las rutas son relativas (sin «/» inicial) para que funcionen también en GitHub Pages bajo /ud-manual-marca/.

export const DIGITAL = {
  principales: [
    { nombre: "Rojo", hex: "#E4032E" },
    { nombre: "Negro", hex: "#000000" },
  ],
  secundarios: [
    { nombre: "Amarillo", hex: "#FFDF05" },
    { nombre: "Azul", hex: "#1291C0" },
    { nombre: "Verde", hex: "#00A859" },
    { nombre: "Morado", hex: "#7F0087" },
  ],
};

export const INSTITUCIONAL = [
  { nombre: "Dorado (oro)", hex: "#B49739" },
  { nombre: "Gris (plata)", hex: "#98999A" },
  { nombre: "Azul (azur)", hex: "#1291C0" },
  { nombre: "Rojo (gules)", hex: "#ED3237" },
  { nombre: "Verde (sinople)", hex: "#00A859" },
  { nombre: "Negro (sable)", hex: "#373435" },
];

// Fondos para probar la marca: color → uso que corresponde (color sobre claros, negativo sobre oscuros).
export const FONDOS = {
  Blanco: { bg: "#FFFFFF", uso: "color" },
  Gris: { bg: "#F2F2F2", uso: "color" },
  Rojo: { bg: "#E4032E", uso: "negativo" },
  Negro: { bg: "#000000", uso: "negativo" },
  Azul: { bg: "#1291C0", uso: "negativo" },
  Verde: { bg: "#00A859", uso: "negativo" },
  Morado: { bg: "#7F0087", uso: "negativo" },
  Amarillo: { bg: "#FFDF05", uso: "negro" },
  "Degradado rojo-morado": { bg: "linear-gradient(135deg, #E4032E, #7F0087)", uso: "negativo" },
};

// Versiones del kit (marca-digital/svg): ancho/alto del SVG y ancho mínimo en px según la guía.
export const VERSIONES = {
  "U. Distrital (estándar)": { archivo: "udistrital", proporcion: 4.207, minimo: 120 },
  "UD (abreviada)": { archivo: "ud", proporcion: 1.694, minimo: 50 },
  "UD Facultad de Ingeniería (marcación)": { archivo: "ud-ingenieria", proporcion: 4.381, minimo: 50 / (1.694 / 4.381) },
};

export const svg = (archivo, uso) => `marca/svg/${archivo}-${uso}.svg`;

// x = espacio entre el final de la D y el borde del contenedor, en fracción de la altura (calcado de la guía).
export const X = 0.1973;

export function html(cadena) {
  const t = document.createElement("template");
  t.innerHTML = cadena.trim();
  return t.content.firstElementChild;
}

// Variaciones de matiz como en la guía: tres sombras, el color y tres tintes.
export function matices(hex) {
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mezcla = (c, t) => rgb.map((v) => Math.round(v + (c - v) * t));
  const a = (r) => "#" + r.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  return [
    a(mezcla(0, 0.75)), a(mezcla(0, 0.5)), a(mezcla(0, 0.25)), hex.toUpperCase(),
    a(mezcla(255, 0.3)), a(mezcla(255, 0.55)), a(mezcla(255, 0.8)),
  ];
}

// Contraste WCAG entre dos colores hex.
export function contraste(a, b) {
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// ---------------------------------------------------------------- marcaciones
const COLOR = { color: "#E4032E", negro: "#000000", negativo: "#FFFFFF" };
const CAP = 0.7; // altura de mayúscula de Montserrat (em)

export function partir(nombre, maximo = 20) {
  if (nombre.length <= maximo) return [nombre];
  const lineas = [];
  let actual = "";
  for (const p of nombre.split(/\s+/)) {
    if (actual && actual.length + 1 + p.length > maximo) { lineas.push(actual); actual = p; }
    else actual = `${actual} ${p}`.trim();
  }
  return [...lineas, actual];
}

/** Construye la marcación en SVG (altura del contenedor = 100) con las reglas de las pp. 22-23 de la guía. */
export function marcacion({ generica, nombre, uso, alto }) {
  const H = 100, anchoUD = 169.4, x = X * H;
  const tam = (0.28 * H) / CAP, tamGen = 0.6 * tam, gap = x / 2;
  const lineas = partir(nombre.toUpperCase());
  const altoGen = tamGen * CAP, altoNom = tam * CAP;
  const bloque = altoGen + lineas.length * (gap + altoNom);
  let y = (H - bloque) / 2 + altoGen;
  const tx = anchoUD + x;
  const textos = [`<text x="${tx}" y="${y}" font-size="${tamGen}" font-weight="400">${generica}</text>`];
  for (const l of lineas) {
    y += gap + altoNom;
    textos.push(`<text x="${tx}" y="${y}" font-size="${tam}" font-weight="700">${l}</text>`);
  }
  const el = html(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${H}" height="${alto}" style="overflow:visible">
    <image href="marca/svg/ud-${uso}.svg" width="${anchoUD}" height="${H}" />
    <g fill="${COLOR[uso]}" font-family="Montserrat">${textos.join("")}</g></svg>`);
  // Recorta el ancho al texto cuando la fuente ya cargó.
  const ajustar = () => {
    if (!el.isConnected) return requestAnimationFrame(ajustar);
    const b = el.getBBox();
    el.setAttribute("viewBox", `0 0 ${Math.ceil(b.x + b.width)} ${H}`);
  };
  document.fonts.ready.then(() => requestAnimationFrame(ajustar));
  return { el, lineas };
}

