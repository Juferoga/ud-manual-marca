# Plantillas LaTeX institucionales (UD)

Tema Beamer y estilo de informe con la imagen de la Universidad Distrital, en dos versiones:

- **institucional** (por defecto): escudo, Cambria para títulos, Times New Roman para el texto, paleta heráldica y
  fondos oficiales de presentación (manual de 2016).
- **digital** (opción `digital`): marca U. Distrital de la *Guía de imagen digital 2026*. Fondo blanco con la
  marcación «UD Facultad de INGENIERÍA» arriba a la izquierda, Montserrat y Lato, rojo `#E4032E`, y el programa en
  texto y mayúsculas al pie. Es la que corresponde a presentaciones según la guía.

La opción no cambia nada de lo que ya existe: un proyecto con `\usetheme{UD}` compila igual que antes. Las fuentes
se toman de `../fuentes/` y los logos de `../marca-digital/`, así que no hay que copiarlos a cada proyecto.

| Archivo | Para qué |
|---|---|
| `beamerthemeUD.sty` | Tema de diapositivas: `\usetheme{UD}` |
| `ud-informe.sty` | Estilo de informe: `\usepackage{ud-informe}` |
| `ejemplos/*-digital-ejemplo.tex` | Los mismos ejemplos con la marca digital |
| `ejemplos/presentacion-glitch*-ejemplo.tex` | Presentación en estilo glitch, oscura y clara |
| `assets/` | Fondos de portada, contenido y cierre; escudo y logo MCIC (`LogoMCIC.pdf`, vectorial, generado desde [`general/marca-mcic`](../../general/marca-mcic/README.md)) |
| `ejemplos/` | Una presentación y un informe mínimos para copiar |
| `revisar_pdf.py` | Revisa que nada se salga de los márgenes ni del panel de la portada |

## Uso

Se compila con [tectonic](https://tectonic-typesetting.github.io) indicando dónde están los `.sty`:

```bash
tectonic -Z search-path=/Users/juferoga/repos/ud/maestria/mcic/.UniversidadDistrital-manual-marca/plantillas-latex mi-presentacion.tex
```

En un Makefile conviene dejarlo como variable:

```make
UD ?= $(HOME)/repos/ud/maestria/mcic/.UniversidadDistrital-manual-marca/plantillas-latex
slides:
	tectonic -Z search-path=$(UD) presentacion.tex
	uv run --no-project --with pymupdf python $(UD)/revisar_pdf.py presentacion.pdf
```

Si el manual se mueve, basta con `\newcommand{\UDmarca}{/nueva/ruta}` antes de `\usetheme{UD}` o
`\usepackage{ud-informe}`. `make ejemplos` compila los ejemplos y `make revisar PDF=...` revisa cualquier
presentación.

### Presentación

```latex
\documentclass[aspectratio=169,10pt]{beamer}
\usepackage[spanish,es-noshorthands]{babel}
\usetheme{UD}
\begin{document}
\UDportada{Título}{Subtítulo}{Autor 1\\Autor 2}{Programa}{Curso o año}
\begin{frame}{Título}{Subtítulo}
  \begin{columns}[T,onlytextwidth]
    \begin{column}{0.48\textwidth}
      \UDCard{white}{UDBorder}{\cardtitle{UDBlue}{Idea}{\small Texto}}
    \end{column}
    ...
  \end{columns}
\end{frame}
\UDcierre{Autor 1\\Autor 2}{Programa}{Curso}
\end{document}
```

### Versión digital

```latex
\usetheme[digital]{UD}              % presentación
\usepackage[digital]{ud-informe}    % informe
```

Los mismos comandos (`\UDportada`, `\UDcierre`, `\UDCard`, `\cardtitle`, los estilos TikZ) funcionan en las dos
versiones. La digital agrega:

- `\renewcommand{\UDprograma}{...}`: texto del pie (por defecto, la maestría en mayúsculas).
- `\renewcommand{\UDmarcacion}{ud-ingenieria}`: marcación de `../marca-digital/pdf/` (sin `-color`).
- Colores `UDYellow` y `UDPurple` (`udamarillo`, `udmorado`, `udverde` en el informe); `UDRed` pasa a `#E4032E`.
- `\UDnegra` (Montserrat ExtraBold/Black) y, en Beamer, `\UDmedia` (Montserrat Medium/SemiBold).

En la versión digital la portada del informe **no lleva el logo MCIC**: la guía (y la Resolución 653 de 2016) no
permite logos propios a programas; la maestría se identifica en texto.

### Estilo glitch

```latex
\usetheme[glitch]{UD}         % oscuro: marcos negros, retícula de 1 cm, trama blanca
\usetheme[glitch,claro]{UD}   % claro: marcos blancos, trama negra, como la composición de la guía
```

La identidad complementaria del Sabio Caldas (Guía 2026, pp. 10-11) en un PDF: es la versión quieta de
`../plantilla-presentacion-web/glitch.html`. Se monta sobre la versión digital y agrega:

- Fondo con la retícula de 1 cm de los bloques del Sabio y, arriba a la derecha, «MARCO n/N · SINC 100 %».
- `\UDportada` y `\UDcierre` con un retrato del Sabio en semitono a la derecha y el título con interferencia.
- `\UDcapitulo{01}{Título}{Pregunta}`: portada de capítulo con el número, el título y otro retrato.
- `\UDglitch[font=..., ancho glitch=8cm]{texto}`: cualquier texto con cortes desplazados y eco rojo.
- Las tarjetas (`\UDCard`) y los pasos van sobre el panel del tema: el color de relleno que se pase se ignora.

Los retratos son PNG de `assets/sabio/` exportados con el mismo `sabio-glitch.js` de la web
(`python3 ../identidad-complementaria/herramientas/exportar_png.py`, requiere Chrome). La marcación y el logo nunca
reciben efectos. Es para charlas, eventos y presentaciones divulgativas; para clases y sustentaciones, `[digital]`.

### Informe

```latex
\documentclass[11pt,letterpaper]{article}
\usepackage{ud-informe}
\renewcommand{\UDtitulo}{...}      \renewcommand{\UDsubtitulo}{...}
\renewcommand{\UDtipo}{Taller 2}   \renewcommand{\UDasignatura}{...}
\renewcommand{\UDdocente}{...}     \renewcommand{\UDencabezado}{Taller 2 -- Asignatura}
\renewcommand{\UDestudiantes}{Nombre 1 -- código \\ & Nombre 2 -- código}
\begin{document}
\UDportada
...
```

## Errores que ya vienen corregidos (y que no hay que reintroducir)

- **Número de página cortado.** Un `\vspace` dentro del `footline` de Beamer no sube el texto; el número quedaba
  pegado al borde inferior. El tema lo ancla con TikZ a la esquina inferior derecha.
- **Tamaños de letra que no se aplican.** `\fontsize{..}{..}` sin `\selectfont` no cambia el tamaño. Siempre
  `\fontsize{7pt}{8pt}\selectfont`.
- **Tarjetas más anchas que su columna.** `text width=0.96\linewidth` más el margen interno se pasa de la columna.
  `\UDCard` usa `\linewidth-14pt`.
- **Columnas que invaden el margen derecho.** Sin `onlytextwidth`, Beamer suma la separación entre columnas por
  fuera del área de texto. Usar siempre `\begin{columns}[T,onlytextwidth]`.
- **Portada desbordada.** El panel blanco de `portada_base.jpg` deja unos 5,3 × 4,2 cm para el texto; títulos
  largos deben partirse en dos líneas y los códigos ir debajo de cada nombre.
- **Marca digital como imagen.** Los logos digitales se incluyen desde `marca-digital/pdf/` (vectores): no usar
  capturas ni PNG de la guía, que pierden nitidez al proyectar.
- **Fuentes de Microsoft.** Times New Roman y Cambria no deben subirse a repositorios públicos; por eso las
  plantillas las leen del manual en lugar de copiarlas.
