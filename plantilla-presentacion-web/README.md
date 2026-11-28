# Plantilla de presentación web (UD)

Presentación web tipo Prezi con la imagen de la Universidad Distrital Francisco José de Caldas. Cada diapositiva
(«marco») se pone sobre un lienzo grande; una cámara vuela de un marco al siguiente, los marcos se agrupan en
capítulos y el contenido aparece paso a paso.

Trae las dos marcas y se elige en la etiqueta `<html>` de `index.html`:

```html
<html lang="es" data-marca="digital">        <!-- por defecto: marca U. Distrital (guía digital 2026) -->
<html lang="es" data-marca="institucional">  <!-- escudo y fondos de la plantilla oficial de 2016 -->
```

La guía de 2026 pone las presentaciones dentro de la marca digital: marcos blancos con la marcación «UD Facultad de
INGENIERÍA», Montserrat y Lato, portada roja y cierre con la versión estándar «UDistrital». La institucional usa
los fondos de portada, contenido y cierre de `../plantillas-latex/assets/`.

Hecha con [Vite](https://vite.dev) y [GSAP](https://gsap.com). No usa ningún framework: el contenido se escribe
en `index.html`.

### Estilo glitch (`glitch.html`)

La misma presentación (mismos marcos, guion y motor) con la identidad complementaria del Sabio Caldas en todo el
recorrido. `glitch.html` es `data-marca="digital"` más `data-estilo="glitch"`, y carga `src/glitch.js` y
`src/glitch.css` después de `src/main.js`:

- Marcos negros con la retícula de 100 px de los bloques del Sabio y líneas de barrido; la marcación en negativo.
- Retratos animados (`<canvas class="sabio" data-retrato data-modo data-intensidad ...>`) en portada, capítulos y
  cierre; quietos fuera de cámara.
- Al llegar a un marco el contenido entra con cortes desplazados y eco rojo, y los textos se decodifican desde ruido.
- Los títulos tienen pulsos de interferencia cada pocos segundos y cada marco muestra «MARCO n/N · SINC %».
- En los pasos, lo que aparece se decodifica y destella en rojo.
- El lienzo de fondo es `src/sabio/fondo-glitch.js`: la misma retícula, una niebla de semitono que se desplaza, bloques
  que se encienden y apagan en celdas, datos sueltos, el recorrido de Caldas (Popayán 1768 → Quito 1802 → Santafé 1805,
  con coordenadas reales) y cortes horizontales que se intensifican mientras la cámara vuela.
- **Voz** (botón «voz», con el ícono de `../marca-digital/iconos/voz.svg`, o tecla `M`): los retratos y el fondo reaccionan al micrófono; los picos de voz disparan
  ráfagas. El audio no se graba ni sale del navegador.
- `src/sabio/` son copias de `../identidad-complementaria/` (Sabio, fondo, micrófono, datos e hipsómetro) y
  `public/img/escenas/` las escenas: `npm run sincronizar` las actualiza.
- Marco `#hipsometro` (`data-modulo="hipsometro"`): el hipsómetro de Caldas; cada paso lleva el marcador a un lugar de
  `data-lugares` y se puede arrastrar.

`src/main.js` solo emite dos eventos para esto (`presentacion:marco` y `presentacion:paso`); la plantilla normal no
cambia. Arranca en tema oscuro (marcos negros, retratos en trama blanca); con ◐ o la tecla `T` pasa al tema claro
(marcos blancos, trama negra y marcación a color, como en la guía) y los retratos se redibujan. Guarda la preferencia
aparte de la plantilla normal. La marcación y el logo U. Distrital están en capas
separadas y nunca reciben efectos. Con `prefers-reduced-motion` no hay animaciones. Es para charlas, eventos y
presentaciones divulgativas (la guía asigna ahí la identidad complementaria); para clases y sustentaciones formales,
`index.html`.

Para empezar una presentación glitch: copiar la carpeta, borrar `index.html` y renombrar `glitch.html` a `index.html`
(y quitar `glitch` de `vite.config.js`).

## Arranque

```bash
npm install && npm run dev      # http://localhost:5173
npm run build                   # genera dist/ (base relativa: sirve en cualquier ruta, p. ej. GitHub Pages)
npm run preview                 # sirve dist/ para revisarlo
```

Para empezar una presentación nueva se copia la carpeta completa (sin `node_modules/` ni `dist/`) al proyecto.

| Archivo | Para qué |
|---|---|
| `index.html` | El contenido: un `<section class="frame">` por marco |
| `guion.html` | Guion del presentador (teleprompter sincronizado) |
| `src/main.js` | Motor: cámara, pasos, capítulos, HUD, teclado, contadores, sincronía con el guion |
| `src/style.css` | Sistema visual UD: paleta, tipografía, portada, cierre, tarjetas, HUD |
| `src/fondo.js` | Fondo del lienzo (opcional, reemplazable) |
| `src/modulos.js` | Comportamiento propio de un marco (gráficos animados, escenas) |
| `src/datos.json` | Cifras que se muestran como contadores |
| `src/img/ud/` | Fondos oficiales: `portada_base.jpg`, `fondo_contenido.jpg`, `cierre_base.jpg` |
| `public/img/ud/escudo_linea.svg` | Escudo en versión línea (barra superior) |
| `public/img/LogoMCIC.png` | Logo del programa en la portada (opcional) |

## Teclado

| Tecla | Acción |
|---|---|
| `→` `↓` `espacio` `Enter` `AvPág`, rueda o deslizar | Siguiente paso (o siguiente marco) |
| `←` `↑` `RePág` `Retroceso` | Marco anterior |
| `O` | Vista general (`Esc` o `O` para volver); clic en un marco para ir |
| `1`…`9` | Primer marco del capítulo n |
| `Inicio` / `Fin` | Primer / último marco |
| `N` | Notas del presentador |
| `T` | Tema claro / oscuro (solo cambia el lienzo y la interfaz; los marcos siempre son claros) |
| `F` | Pantalla completa |
| `G` | Abre el guion en otra ventana |
| `?` | Ayuda |

La URL guarda el marco actual (`#cifras`), así que recargar no devuelve al inicio. Desde la consola:
`presentacion.ir("grafico", 2)` va al marco `grafico` en el paso 2.

Con `prefers-reduced-motion` activo en el sistema, los vuelos y las entradas son instantáneos, los contadores
muestran el valor final y el fondo queda quieto.

## Agregar un marco

```html
<section class="frame" id="resultados" data-x="7800" data-y="1600" data-cap="2" data-titulo="Resultados">
  <div class="frame-in">
    <header class="titulo-marco"><h2>Título del marco</h2><p class="kicker">Capítulo 2 · Desarrollo</p></header>
    <p class="lead">Texto…</p>
  </div>
  <aside class="nota">Notas del presentador (tecla N).</aside>
</section>
```

| Atributo | Qué hace |
|---|---|
| `id` | Nombre del marco: va en la URL y es la clave para el guion |
| `data-x`, `data-y` | Centro del marco en el lienzo. Un marco mide 1600 × 900; con 1950 de separación horizontal y 1600–2000 vertical quedan bien espaciados |
| `data-cap` | Índice del capítulo en `data-capitulos` (0 = apertura) |
| `data-titulo` | Título corto: barra superior, paradas de la barra inferior y portada del capítulo |
| `data-s` | Escala (opcional, 1 por defecto): un marco más grande o más pequeño en el lienzo |
| `data-r` | Rotación en grados (opcional). **No** usar en portada ni cierre: rotaría el escudo |
| `data-modulo` | Nombre de un módulo de `src/modulos.js` (opcional) |

El orden del recorrido es el orden de las `<section>` en el HTML, no su posición. Un filete rojo une cada marco
con el siguiente.

Diseños disponibles (todos están en el ejemplo):

- **Portada** `class="frame portada"`: título en `.titulo-grande` (partir en dos o tres `<span class="linea">`),
  `.kicker`, `.regla`, `.autores` (cada nombre con su código en `<small>`), `.programa`, `.docente`, `.anio`. El
  panel blanco deja unos 530 × 420 px para el texto.
- **Agenda**: `.paradas` con un `.parada-agenda` por capítulo (`style="--c:var(--cap-1)"`).
- **Portada de capítulo** `class="frame capitulo"`: `.cap-num`, `.distintivo`, `.cap-titulo`, `.lead` y
  opcionalmente `.cifras`. El motor agrega abajo las cajas «En este capítulo» con los marcos que siguen.
- **Contenido**: `.lead`, `ul.mini-conceptos` (viñetas ▶ rojas), `.tarjeta` (`azul`, `rojo`, `verde`, `oro`),
  `.concepto` (definición con filete rojo), `.dos-col`, `.tres-col`, `pre.codigo`.
- **Cifras grandes**: `.cifras.grandes` con contadores (ver abajo).
- **Dos columnas**: `.frame-in.dividido` con un `.texto` a la izquierda y un `figure.grafico` (SVG) o un
  `.lienzo` (canvas) a la derecha.
- **Paso a paso**: `.proceso` con una caja por paso y flechas rojas entre ellas.
- **Cierre** `class="frame cierre"`: `.cierre-caja` con «Gracias / Preguntas y discusión» y `.cierre-fuentes`
  para créditos.

## Exportar a PDF

Botón «⤓ PDF» o tecla `P`: una página de 1600 × 900 por marco, con todos los pasos a la vista, los retratos y el
hipsómetro como imagen. En el diálogo de impresión: destino «Guardar como PDF», márgenes «Ninguno» y gráficos de fondo
activados. Desde la terminal (con `npm run preview` corriendo):

```bash
chrome --headless --no-pdf-header-footer --virtual-time-budget=15000 \
  --print-to-pdf=presentacion.pdf "http://localhost:4173/index.html?pdf"
```

## Pasos

Cualquier elemento con `data-paso="n"` está oculto hasta el paso `n` del marco. `→` avanza un paso; cuando no
quedan pasos, va al marco siguiente. Varios elementos con el mismo número aparecen juntos, uno tras otro. Al
volver con `←` el marco anterior queda en su último paso. La barra superior muestra `Título · 2/4`.

## Capítulos

Los nombres van en `#world`:

```html
<div id="world" data-capitulos="Inicio, Contexto, Desarrollo, Cierre">
```

El primero es la apertura y el último el cierre: no llevan zona ni número. Para cada capítulo intermedio el
motor dibuja en el lienzo una zona con el rótulo «Capítulo n / Nombre» y le asigna un color en orden:
`--cap-1` a `--cap-4` de `src/style.css` (azul, morado, verde y rojo en la marca digital; azur, oro, sinople y gules en
la institucional). Ese color se usa en el cuadrito de la
barra superior y en el distintivo de la portada del capítulo (`var(--linea)`). En la barra inferior, una sola
línea continua tiene una parada por marco y una marca más alta donde empieza cada capítulo.

## Contadores

```html
<b data-dato="muestra.registros">1.250.000</b>
<b data-dato="muestra.exactitud" data-fmt="pct1">93,4 %</b>
```

`data-dato` es una ruta dentro de `src/datos.json`; al llegar al marco el número sube de 0 a su valor. Sin
`data-fmt` se muestra entero con punto de miles; con `data-fmt`: `pct0`, `pct1`, `dec1`, `dec2`, `dec3` (coma
decimal). El texto escrito en el HTML es el respaldo si la ruta no existe (queda un aviso en la consola).
Conviene que un script del proyecto genere `datos.json` a partir de los resultados reales.

## Guion del presentador

`guion.html` (tecla `G`) es un teleprompter para otra pantalla: lista de marcos, reloj con meta por marco,
tamaño de letra ajustable, cifras de referencia y preguntas preparadas. Se sincroniza solo con la presentación
por `BroadcastChannel` (mismo navegador y mismo sitio): al avanzar en la presentación, el guion resalta el bloque
que toca.

El contenido está en el arreglo `GUION` dentro de `guion.html`: un objeto por marco con el mismo `id` y **un
bloque por pulsación de `→`**, es decir, tantos bloques como pasos tenga el marco más uno.

## Fondo

El lienzo detrás de los marcos se pinta en `<canvas id="fondo">` con `src/fondo.js`. `main.js` solo usa esta
interfaz:

```js
import { iniciarFondo } from "./fondo.js";
const fondo = iniciarFondo(canvas, caja); // caja = { x0, x1, y0, y1 }: rectángulo que encierra todos los marcos
fondo.camara({ x, y, z, r });             // en cada cuadro mientras la cámara se mueve
fondo.tema(oscuro);                       // al cambiar de tema
```

El fondo por defecto es una retícula de cruces muy tenue, fija al lienzo (acompaña los vuelos) y unas pocas marcas
en los colores heráldicos que la recorren despacio. Para dejarlo quieto: `iniciarFondo(canvas, caja, { animado:
false })`; para quitarlo, borrar el `<canvas id="fondo">` y devolver un objeto con `camara() {}` y `tema() {}`.

Un proyecto puede poner su propio fondo con la misma interfaz. El ejemplo completo es el mapa de Bogotá con los
buses en movimiento del proyecto de origen:
`/Users/juferoga/repos/ud/maestria/mcic/semestre-2/mcic-parallel-computing/4.ProyectoFinal/presentacion/src/ciudad.js`
(dibuja las calles del GTFS en un canvas que solo se repinta cuando la cámara se mueve y los buses en otro a
30 fps; aplica la misma matriz que `#world` para que el mapa se acerque y se aleje con la cámara).

## Módulos de marco

Para gráficos animados o escenas 3D, un marco pide un módulo con `data-modulo="nombre"` y `src/modulos.js` lo
registra. El motor llama, si existen, `montar(el)`, `entrar(el, paso)`, `paso(el, n)` y `salir(el)`, y suma
`pasos` a los `data-paso` del HTML. El ejemplo `barras` hace crecer las barras del SVG al llegar y resalta una por
paso. En el proyecto de origen hay gráficos en SVG (`src/graficos.js`) y escenas con three.js
(`src/tres.js`); three.js no viene en la plantilla: se agrega con `npm install three` solo si hace falta.

El módulo `sabio` dibuja la identidad complementaria del Sabio Caldas animada (copia de
`../identidad-complementaria/sabio-glitch.js`, con tres retratos en `public/img/sabio/`): el marco lleva
`data-modulo="sabio"` y un `<canvas class="sabio" data-retrato="espinosa" data-modo="glitch">`. Se sincroniza al
llegar y queda quieto al salir. Ver el marco `#sabio` del ejemplo.

Los `.lienzo` (canvas interactivos) no reciben la rueda del ratón ni los gestos táctiles de navegación.

## Reglas de marca

Tomadas de `../design.md` y de la plantilla beamer (`../plantillas-latex/`).

### Marca digital (`data-marca="digital"`)

- **Tipografía.** Títulos en **Montserrat** (800 en títulos de marco, 900 en portadas de capítulo y cierre); texto en
  **Lato**. Source Sans 3 solo en los controles.
- **Colores.** Rojo `#E4032E` como acento; los capítulos rotan azul, morado, verde y rojo (`--cap-1` a `--cap-4`).
- **Marcación.** «UD Facultad de INGENIERÍA» arriba a la izquierda de cada marco (`src/img/ud/`, vectorial, de
  `../marca-digital/`), en negativo sobre la portada roja. En la barra superior va la misma marcación.
- **Programa.** `data-programa` de `#world` se escribe al pie de cada marco, en mayúsculas. El logo del programa
  (`.logo-programa`) se oculta: los programas no tienen logo propio.
- **Cierre.** Versión estándar «UDistrital» al pie con «La universidad pública de Bogotá», como la cortinilla de
  cierre de la guía.
- **Márgenes.** 80 px a los lados (la guía pide al menos 70 px a 1920 × 1080).

### Marca institucional (`data-marca="institucional"`)

- **Tipografía.** Títulos en **Cambria** bold; texto en **Times New Roman**. Donde no están instaladas, las
  reemplazan Caladea y Tinos (Google Fonts, mismas métricas). **Source Sans 3** solo en los controles de la
  interfaz (HUD, ayuda, notas), para distinguirlos del contenido. Las fuentes de Microsoft no se suben al repositorio.
- **Colores.** Solo la paleta heráldica, definida en `:root` de `src/style.css`: gules `#ED3237`, oro `#B49739`,
  azur `#1291C0`, sinople `#00A859`, plata `#98999A`, sable `#373435`. Para texto dorado sobre blanco se usa
  `--ud-oro-texto` (`#8C7424`), que sí tiene contraste. El rojo es el color de acento (subtítulos, filetes,
  viñetas, avance).
- **Escudo.** Nunca se anima, se rota, se recorta, se deforma ni se le aplican efectos. En la portada y el cierre
  ya viene dentro de la imagen de fondo oficial (por eso esos marcos no llevan `data-r`). En la barra superior va
  la versión línea sobre blanco, siempre a opacidad completa: la interfaz se atenúa durante los vuelos, pero la
  marca queda fuera de ese efecto. El ícono de la pestaña (`public/favicon.svg`) es genérico y no imita el escudo.
- **Fondos.** Los marcos son siempre claros (son láminas de la plantilla); el tema oscuro solo oscurece el lienzo
  alrededor y la interfaz.

## Origen

El motor y el sistema visual salen de la presentación del proyecto final de Computación Paralela 2026
(«Bogotá en movimiento: 14 días de TransMilenio procesados en paralelo con Ray»), de Juan Felipe Rodríguez Galindo
y Carlos Stiven Mora Hoyos, Maestría en Ciencias de la Información y las Comunicaciones. Esta plantilla quita el
contenido del proyecto (mapa de la ciudad, gráficos y escenas 3D, datos) y deja el motor y los diseños de marco
listos para reutilizar.
