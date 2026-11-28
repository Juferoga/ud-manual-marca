// Nivel del micrófono (0-1) para que los efectos reaccionen a la voz. Una sola captura compartida por todos los
// efectos de la página. El audio no se graba ni sale del navegador: solo se mide su volumen.
//
//   import { abrirMicrofono } from "./microfono.js";
//   const mic = await abrirMicrofono();      // pide permiso (requiere un clic del usuario antes)
//   sabio.configurar({ audio: mic });        // el retrato reacciona a la voz
//   mic.nivel();                             // 0-1, suavizado
//   mic.cerrar();

let compartido = null;

export async function abrirMicrofono({ ganancia = 7, sensibilidad = 0.02 } = {}) {
  if (compartido) return compartido;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
  const ctx = new AudioContext();
  const analizador = ctx.createAnalyser();
  analizador.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(analizador);
  const muestras = new Float32Array(analizador.fftSize);
  let suave = 0, ultimo = 0;

  compartido = {
    /** Volumen suavizado: sube rápido con la voz y baja despacio. */
    nivel() {
      const ahora = performance.now();
      if (ahora - ultimo < 12) return suave; // una lectura por cuadro aunque varios efectos pregunten
      ultimo = ahora;
      analizador.getFloatTimeDomainData(muestras);
      let s = 0;
      for (const v of muestras) s += v * v;
      const rms = Math.sqrt(s / muestras.length);
      const n = Math.min(1, Math.max(0, (rms - sensibilidad) * ganancia));
      suave = n > suave ? suave + (n - suave) * 0.6 : suave * 0.9;
      return suave;
    },
    cerrar() {
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
      compartido = null;
    },
  };
  return compartido;
}

export const microfonoAbierto = () => compartido;
