# sabio-glitch · Identidad complementaria del Sabio Caldas

Recurso gráfico de la *Guía de imagen digital 2026* de la Universidad Distrital (pp. 10-11): un retrato del Sabio
Caldas en semitono sobre una retícula, con cuadros rojos y negros, marcos de línea, celdas caladas y bloques
desplazados. La guía lo destina a eventos culturales y académicos, congresos, bienestar, campañas y presentaciones
divulgativas. Aquí está en `<canvas>`, animado, sin dependencias.

**Es un recurso gráfico, no la marca**: el logo U. Distrital y el escudo nunca se animan ni reciben efectos.

| Módulo | Qué hace |
|---|---|
| `sabio-glitch.js` | El retrato animado: modos `glitch`, `sutil` y `guia`; reacciona al puntero y a la voz |
| `fondo-glitch.js` | Fondo de lienzo: retícula, niebla de semitono, bloques, interferencia y el recorrido de Caldas |
| `microfono.js` | Nivel de la voz (0-1) compartido por todos los efectos; el audio no se graba ni sale del navegador |
| `hipsometro.js` | El hipsómetro de Caldas: a qué temperatura hierve el agua según la altitud, interactivo |
| `caldas.js` | Datos: lugares con coordenadas (Popayán 1768, Quito 1802, Santafé 1805) y frases |
| `retratos/` | Cinco retratos antiguos en dominio público ([créditos](retratos/CREDITOS.md)) |
| `escenas/` | Observatorio de Bogotá (1886), láminas de la Expedición Botánica y el Virreinato en 1810 ([créditos](escenas/CREDITOS.md)) |

Con `prefers-reduced-motion` todo se dibuja quieto. Solo usa la paleta digital (rojo `#E4032E`, negro y blanco).

## Usarlo

Sin instalar nada, desde la CDN de jsDelivr (sirve este repositorio) o desde la página del manual:

```html
<canvas id="sabio" style="width:480px;aspect-ratio:4/5"></canvas>
<script type="module">
  import { crearSabio, RETRATOS } from "https://cdn.jsdelivr.net/gh/Juferoga/ud-manual-marca@main/identidad-complementaria/sabio-glitch.js";
  // o: "https://juferoga.github.io/ud-manual-marca/identidad-complementaria/sabio-glitch.js"
  const sabio = await crearSabio(document.getElementById("sabio"), { retrato: RETRATOS.espinosa, modo: "glitch" });
</script>
```

Con npm ([`sabio-glitch`](https://www.npmjs.com/package/sabio-glitch)): `npm install sabio-glitch`

```js
import { crearSabio, RETRATOS } from "sabio-glitch";
import { iniciarFondo } from "sabio-glitch/fondo";
import { abrirMicrofono } from "sabio-glitch/microfono";
import { crearHipsometro } from "sabio-glitch/hipsometro";
```

Con Vite u otro empaquetador, los retratos no viajan con el código: copie `retratos/` a la carpeta pública y pase
`base: "/ruta/de/los/retratos/"`.

### Retrato

```js
const sabio = await crearSabio(canvas, {
  retrato: RETRATOS.espinosa,   // espinosa, grabado1884, rodriguez, sabio, urdaneta
  modo: "glitch",               // glitch | sutil | guia
  intensidad: 0.6,              // 0-1
  celdas: 9,                    // columnas de la retícula
  bloques: 14,
  fondo: "transparent",         // transparent | #FFFFFF | #000000 | #E4032E (sobre oscuro va en positivo, trama blanca)
  datos: true, hud: true, semilla: 1816,
});
sabio.configurar({ intensidad: 0.9 });
sabio.recomponer();   // otra composición
sabio.reiniciar();    // repetir la sincronización
sabio.dibujar(3000);  // dibujar un instante y detener (pruebas, exportar)
sabio.png();          // data URL del cuadro actual
sabio.destruir();
```

El canvas toma su tamaño del CSS (si no tiene clase ni estilo, el de sus atributos `width` y `height`).

### Voz

```js
const mic = await abrirMicrofono();   // tras un clic del usuario; pide permiso
sabio.configurar({ audio: mic });     // el volumen sube la intensidad y los picos disparan ráfagas
fondo.audio(mic);
mic.cerrar();
```

En la presentación glitch se activa con el botón «voz» o la tecla `M`. El ícono es propio:
`marca-digital/iconos/voz.svg` (cápsula con el gesto del contenedor UD y ondas que se encienden con la voz).

### Fondo

```js
const fondo = iniciarFondo(canvas, { x0, x1, y0, y1 }, { lugares: true, cajaMapa: null, escalaTexto: 1 });
fondo.camara({ x, y, z, r });   // la cámara del lienzo (con z = 1 y la caja del tamaño de la pantalla, queda fija)
fondo.tema(true);               // oscuro
```

La interferencia sube con la velocidad de la cámara y con la voz. `lugares` dibuja el recorrido de Caldas con
coordenadas reales; `cajaMapa` lo ubica en otra zona.

## Dónde se usa en el manual

- Storybook: *Identidad complementaria / Sabio glitch* (controles, PNG y video).
- `plantilla-presentacion-web/glitch.html` (copias en `src/sabio/`; se actualizan con `npm run sincronizar`).
- `piezas/`: generador de piezas para redes e intro de video.
- `transmision/`: escenas para OBS.
- Beamer `\usetheme[glitch]{UD}`: retratos exportados con `herramientas/exportar_png.py`.

## Exportar a PNG (para PDF o impresos)

`herramientas/exportar_png.py` abre `herramientas/exportar.html` en Chrome sin interfaz y guarda el cuadro:

```bash
python3 herramientas/exportar_png.py                    # juego de retratos de la plantilla Beamer glitch
python3 herramientas/exportar_png.py sabio.png 'retrato=rodriguez&fondo=%23000000&modo=glitch&ms=2600&ancho=1080&alto=1350'
```

## Publicar una versión nueva

La 0.2.0 se publicó a mano el 2026-11-28 (`npm publish --access public`, con la passkey). Las siguientes salen solas con GitHub
Actions (`.github/workflows/npm.yml`, Trusted Publishing: sin tokens):

1. Subir `version` en `package.json` y hacer commit.
2. `git tag -a sabio-glitch-v0.3.0 -m "sabio-glitch 0.3.0" && git push --follow-tags`

Requiere, una sola vez, configurar en npmjs.com → `sabio-glitch` → *Settings* → **Trusted Publisher**: GitHub Actions,
`Juferoga` / `ud-manual-marca`, workflow `npm.yml`.

## Licencia

Código: GPL-2.0 (la del repositorio de la maestría). Retratos: dominio público. La marca, los símbolos y la guía
son de la Universidad Distrital.
