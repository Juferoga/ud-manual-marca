// Datos de Francisco José de Caldas que usan los efectos (textos que se escriben solos, nodos del fondo).
// Coordenadas de las ciudades actuales, redondeadas al minuto.

export const LUGARES = [
  { id: "popayan", nombre: "POPAYÁN", anio: 1768, nota: "NACIMIENTO", lat: 2.4448, lon: -76.6147 },
  { id: "quito", nombre: "QUITO", anio: 1802, nota: "CON HUMBOLDT Y BONPLAND", lat: -0.2202, lon: -78.5124 },
  { id: "santafe", nombre: "SANTAFÉ", anio: 1805, nota: "OBSERVATORIO ASTRONÓMICO", lat: 4.5981, lon: -74.0758 },
];

// Recorrido en orden: Popayán → Quito → Santafé.
export const RECORRIDO = ["popayan", "quito", "santafe"];

export const DATOS = [
  "FRANCISCO JOSÉ DE CALDAS · 1768-1816",
  "POPAYÁN · 4 OCT 1768",
  "HIPSÓMETRO · ALTITUD POR EL PUNTO DE EBULLICIÓN",
  "SEMANARIO DEL NUEVO REINO DE GRANADA · 1808",
  "OBSERVATORIO ASTRONÓMICO DE BOGOTÁ",
  "EXPEDICIÓN BOTÁNICA",
  "LAT 2°26′ N · LONG 76°36′ O",
  "SANTAFÉ · 29 OCT 1816",
];

/** «2°26′ N · 76°36′ O» */
export function coordenadas({ lat, lon }) {
  const g = (v) => {
    const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60); // grados y minutos truncados (DMS)
    return `${d}°${String(m).padStart(2, "0")}′`;
  };
  return `${g(lat)} ${lat >= 0 ? "N" : "S"} · ${g(lon)} ${lon >= 0 ? "E" : "O"}`;
}
