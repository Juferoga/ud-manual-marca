# Changelog

Historia completa del manual de marca, desde que era una carpeta del repositorio de la maestría
([`Juferoga/mcic`](https://github.com/Juferoga/mcic)) hasta este repositorio propio. Formato inspirado en
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las fechas son de los commits. Las versiones del paquete
npm `sabio-glitch` (carpeta `identidad-complementaria/`) se indican con su etiqueta.

## [Sin publicar]

## 2026-11-28 — `sabio-glitch-v0.2.1`

### Agregado
- El paquete `sabio-glitch` incluye el texto completo de la licencia GPL-2.0 (`identidad-complementaria/LICENSE`); la
  0.2.0 solo traía el campo `license`. Primera versión publicada por GitHub Actions con Trusted Publishing y
  procedencia (provenance).
- Publicación automática de `sabio-glitch` en npm con Trusted Publishing al subir una etiqueta `sabio-glitch-v*`
  (`.github/workflows/npm.yml`), sin tokens ni 2FA en el flujo.
- `AGENTS.md` (guía para agentes y personas: mapa, comandos, reglas de marca, convenciones, trampas) y este changelog.
- Licencia **GPL-2.0** para el código y el contenido propio (`LICENSE`); el material de la Universidad, las fuentes
  (OFL) y las imágenes (dominio público) conservan la suya.

## 2026-11-28 — `sabio-glitch-v0.2.0` en npm

### Publicado
- **`sabio-glitch` 0.2.0 en npm** ([npmjs.com/package/sabio-glitch](https://www.npmjs.com/package/sabio-glitch)):
  `npm install sabio-glitch`. Primera publicación, hecha a mano con passkey.

### Documentación
- README de `sabio-glitch` listo para npm, con el hipsómetro y las escenas.

## 2026-11-27 — Repositorio propio, Storybook y la identidad complementaria

El día en que el manual salió de mcic y se volvió su propio proyecto.

### Guía de imagen digital 2026
- Se incorpora la *Guía de imagen para comunicación institucional digital 2026* (marca U. Distrital, Montserrat y
  Lato, paleta digital, marcaciones, cobranding, formatos, audiovisual). `design.md` reescrito con las dos marcas y la
  tabla de cuál usar en cada caso.
- **Kit vectorial** de la marca (`marca-digital/`): versión estándar «UDistrital», abreviada «UD» y la marcación
  «UD Facultad de INGENIERÍA», en color, negativo y negro; SVG, PDF y PNG. Calcado de la guía con potrace (la guía trae
  la marca solo como imagen) y comprobado contra sus proporciones.
- Fuentes Montserrat y Lato (OFL) en `fuentes/`.
- LaTeX: opción `\usetheme[digital]{UD}` y `\usepackage[digital]{ud-informe}`; las versiones institucionales no cambian.
- Plantilla web: marca digital por defecto y `data-marca="institucional"` para la anterior.

### Repositorio propio
- El manual pasa a `Juferoga/ud-manual-marca` y queda como submódulo de mcic en la misma ruta.
- **Storybook** en GitHub Pages: inicio, cuál usar, colores, tipografía, versiones, área de seguridad, marcaciones
  (generador en vivo), usos prohibidos, escudo, formatos digitales, firma de correo, créditos y subtítulos, plantillas.
- Fuentes comerciales (Cambria, Times, Engravers) fuera del repositorio público.

### Informe institucional
- Acentos azules (azur y el azul oscuro del logo MCIC) en lugar de rojos, para armonizar con el logo del programa.

### Identidad complementaria del Sabio Caldas — `sabio-glitch-v0.1.0`
- `sabio-glitch.js`: el retrato del Sabio en semitono con la retícula de cuadros de la guía, en canvas, con modos
  glitch, sutil y guía; sincronización, eco rojo, cortes desplazados, datos de Caldas y reacción al puntero.
- Cinco retratos antiguos de Caldas en dominio público (Wikimedia Commons), con créditos.
- Retrato en positivo sobre fondos oscuros, sin puntos en el papel del grabado.
- **Plantilla web glitch** (`glitch.html`): marcos negros con retícula, retratos animados, textos que se decodifican,
  pulsos en los títulos, estado de sincronización por marco; tema claro y oscuro.
- **Fondo glitch** del lienzo: retícula, niebla de semitono, bloques, interferencia que sube con el vuelo de la cámara.
- **Beamer glitch**: `\usetheme[glitch]{UD}` y `[glitch,claro]`, con retratos exportados del mismo código de la web,
  `\UDglitch` y `\UDcapitulo`.
- **Voz**: los retratos y el fondo reaccionan al micrófono (`microfono.js`).
- **Recorrido de Caldas** en el fondo: Popayán 1768 → Quito 1802 → Santafé 1805, con coordenadas reales.
- **Generador de piezas** (`piezas/`): post, cuadrado, historia, 16:9, banner e intro de video, en serio, glitch y
  glitch claro; PNG y WebM.
- **Escenas para OBS** (`transmision/`): inicio con cuenta regresiva, pausa, cierre, marco en vivo, crédito,
  presentador con huecos y cintillo; panel de control en vivo.
- Paquete `sabio-glitch` preparado para npm y servido por jsDelivr.

### Identidad complementaria — `sabio-glitch-v0.2.0`
- **Escenas de la vida de Caldas** en dominio público: Observatorio Astronómico de Bogotá (1886), láminas de la Real
  Expedición Botánica (*Mutisia clematis* de Salvador Rizo, *Quararibea turbinata*) y el Virreinato de Santafé en 1810.
- **Hipsómetro de Caldas** (`hipsometro.js`, `hipsometro/`): a qué temperatura hierve el agua según la altitud
  (fórmula barométrica y ecuación de Antoine), interactivo; como página, marco de la presentación y escena de OBS.
- OBS: escena de **preguntas del público** con cola en el panel, **control de OBS** por obs-websocket 5 y atajos.
- Plantilla web: **exportar a PDF** (botón, tecla P o `?pdf`), una página por marco con todos los pasos.
- Ícono propio de voz (`marca-digital/iconos/voz.svg`) en lugar del emoji.

### Corregido
- El cambio de tema no surtía efecto en el estilo glitch.
- El cintillo de OBS pasaba por encima de la etiqueta «EN VIVO».
- El fondo de OBS no dejaba leer los títulos: más suave, bloques al 10-20 % y zonas limpias detrás del texto.
- La presentación y las escenas de OBS se colgaban en Chromium cuando la ventana aún no tenía tamaño (bucle de la
  retícula con zoom 0).
- Retratos e hipsómetro borrosos dentro de la presentación (medían su tamaño con el zoom de la cámara).
- Porcentaje de sincronización negativo al entrar a un marco.

## 2026-11-24 — Plantilla web de presentaciones

### Agregado
- Presentación web tipo Prezi (Vite + GSAP) con la imagen UD: cámara que vuela entre marcos, capítulos, pasos,
  contadores, módulos de marco, guion del presentador sincronizado y los fondos oficiales de la plantilla.
  ([mcic@da2ee3f](https://github.com/Juferoga/mcic/commit/da2ee3f))

## 2026-10-11

### Agregado
- Logo MCIC vectorial en las plantillas LaTeX. ([mcic@03b1091](https://github.com/Juferoga/mcic/commit/03b1091))

## 2026-10-10 — Plantillas LaTeX

### Agregado
- Tema Beamer `UD` y estilo `ud-informe` con Cambria, Times New Roman, la paleta del manual y los fondos oficiales;
  ejemplos y `revisar_pdf.py` para comprobar márgenes. ([mcic@ceeac91](https://github.com/Juferoga/mcic/commit/ceeac91))

## 2026-08-07 — Inicio

### Agregado
- El material oficial de la Universidad: Manual de Imagen Institucional (`mii-ud.pdf`), logos del escudo en todas sus
  versiones (`UD LOGOS/`), membretes por dependencia, plantillas de Office, fuentes y un primer `design.md` con la paleta
  y la tipografía institucionales. ([mcic@a0f25da](https://github.com/Juferoga/mcic/commit/a0f25da))
