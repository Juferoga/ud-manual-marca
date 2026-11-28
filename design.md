---
# Dos sistemas conviven desde 2026:
#   institucional -> Manual de Imagen Institucional (Resoluciones 653 de 2016 y 644 de 2017): escudo.
#   digital       -> Guía de imagen para comunicación institucional digital 2026: marca U. Distrital.
colors:
  institucional:
    dorado_oro: "#B49739"
    azul_azur: "#1291C0"
    verde_sinople: "#00A859"
    gris_plata: "#98999A"
    rojo_gules: "#ED3237"
    negro_sable: "#373435"
    negro_proceso: "#000000"
  digital:
    principales:
      rojo: "#E4032E"
      negro: "#000000"
    secundarios:
      amarillo: "#FFDF05"
      azul: "#1291C0"
      verde: "#00A859"
      morado: "#7F0087"

typography:
  institucional:
    primary: { fontFamily: "Cambria" }
    secondary: { fontFamily: "Times New Roman" }
    special: { fontFamily: "Engravers Old English Bold BT" }
  digital:
    primary: { fontFamily: "Montserrat" }
    secondary: { fontFamily: "Lato" }

logos:
  escudo: "UD LOGOS/"
  marca_digital: "marca-digital/svg/"
---

# Imagen institucional de la Universidad Distrital

Fuentes oficiales en esta carpeta:

- [`mii-ud.pdf`](mii-ud.pdf): Manual de Imagen Institucional (escudo, papelería, aplicaciones impresas).
- [`guia-imagen-digital-2026.pdf`](guia-imagen-digital-2026.pdf): Guía de imagen para comunicación institucional
  digital 2026 (marca U. Distrital, medios y plataformas digitales). Complementa el manual; no lo reemplaza.

## Cuál usar

| Pieza | Identidad | Plantilla |
|---|---|---|
| Diplomas, actas de grado, actos administrativos, convenios, sellos | **Escudo** | `Membretes/`, `PLANTILLA_GENERICA_INFORMES.dot` |
| Publicaciones académicas oficiales (portadas de libros y revistas) y la **tesis** | **Escudo** | `ud-informe` (institucional) |
| Página web oficial y subdominios | **Escudo** | — |
| Cobranding con otras universidades o IES | **Escudo** | — |
| Presentaciones, carteleras y transmisiones (1920 × 1080) | **Marca U. Distrital** con la marcación de la facultad | `\usetheme[digital]{UD}`, plantilla web |
| Redes sociales, fondos de pantalla, firmas de correo, boletines, afiches y folletos | **Marca U. Distrital** | — |
| Informes y talleres de clase | Cualquiera de las dos (no son documentos oficiales) | `ud-informe` o `ud-informe[digital]` |
| Eventos culturales, congresos, presentaciones divulgativas, bienestar | **Identidad complementaria** (Sabio Caldas) | — (el recurso lo entrega Comunicaciones) |

La guía pide priorizar la marca U. Distrital en todo lo digital; el escudo queda para lo solemne, jurídico,
protocolario y editorial.

## Marca U. Distrital (digital)

Kit vectorial en [`marca-digital/`](marca-digital/README.md): SVG, PDF (para LaTeX) y PNG.

- **Versión estándar** «UDistrital»: siglas UD en Montserrat Black (con la terminación de la U ajustada) y el resto
  en Montserrat Alternates Black, dentro de un contenedor que prolonga la U y la D.
- **Versión abreviada** «UD»: avatares, imágenes de perfil y marcaciones de dependencia.
- **Usos:** a color (contenedor rojo `#E4032E`, letras blancas), en negativo (contenedor blanco, letras caladas sobre
  fondo oscuro, de color o degradado) y en blanco y negro.
- **Tamaño mínimo:** 120 px de ancho la estándar y 50 px la abreviada.
- **Área de seguridad:** la altura de la marca (X) libre en los cuatro lados.
- **Avatares:** solo la abreviada, en blanco o negro sobre fondo plano o degradado de la paleta.
- **Fotografía:** fotos propias de la comunidad antes que de bancos de imágenes, con aire para el texto y degradado de
  opacidad si hace falta contraste. La IA generativa, solo en casos excepcionales.

### Marcaciones

Las unidades académico-administrativas (vicerrectorías, facultades, oficinas, institutos) no crean logos propios
(Resolución 653 de 2016). Se identifican con la **marcación**: siglas UD + nombre de la unidad en Montserrat,
sin líneas divisorias.

- Separación entre la marca y el texto: igual al espacio entre el final de la D y el borde del contenedor (x).
- Denominación genérica («Facultad de», «Oficina de») en minúsculas, Montserrat Regular, al 60 % del nombre.
- Nombre propio («INGENIERÍA») en mayúsculas, Montserrat Bold. Si pasa de 20 caracteres, va en varias líneas.
- **Programas académicos, grupos de investigación, semilleros, revistas y eventos no tienen marcación ni logo**:
  usan la marcación de la unidad de la que dependen y se identifican en texto, en mayúsculas, en la parte inferior
  de la pieza. Para la maestría: marcación «UD Facultad de INGENIERÍA» y al pie
  «MAESTRÍA EN CIENCIAS DE LA INFORMACIÓN Y LAS COMUNICACIONES».
- Con dos o más unidades: versión estándar sin marcación y las unidades en texto al pie.
- Los **identificativos** de campañas o eventos son temporales, no son logos y requieren el aval del Grupo de
  Comunicaciones.

### Cobranding

- U. Distrital + un logo externo: versión estándar, horizontal, U. Distrital primero, sin líneas divisorias.
- U. Distrital + dos o más: U. Distrital arriba a la izquierda y los demás abajo.
- U. Distrital como aliado: preferiblemente en primer lugar.
- Con otras universidades o IES: **escudo**, no la marca U. Distrital.

### Formatos digitales

| Pieza | Tamaño |
|---|---|
| Banner del portal | 1700 × 400 px |
| Noticia del portal | 600 × 400 px |
| Fondo de pantalla, cartelera, presentación, transmisión | 1920 × 1080 px |
| Post Instagram y Facebook | 1080 × 1350 px |
| Historia de Instagram | 1080 × 1920 px |

### Audiovisual

- Todo video de los canales oficiales cierra con la cortinilla institucional; las dependencias no crean cortinillas
  (se piden al Grupo de Comunicaciones). Con aliados, antes va una pantalla blanca «Con el apoyo de».
- En transmisiones y videos protocolarios la marca queda arriba a la izquierda todo el video.
- Márgenes de al menos 70 px; créditos (nombre en recuadro de color, cargo en recuadro blanco con texto negro) y
  subtítulos (blancos con borde negro, sin animación) desde 8 pt, en el tercio inferior.

## Identidad complementaria (Sabio Caldas)

Retrato del Sabio en semitono con cuadros rojos y negros sobre una retícula (Guía 2026, pp. 10-11), para eventos
culturales y académicos, bienestar, campañas y presentaciones divulgativas. En
[`identidad-complementaria/`](identidad-complementaria/README.md) está en canvas y animado (`sabio-glitch.js`), con
retratos antiguos en dominio público. Es un recurso gráfico: se puede animar; la marca y el escudo no. La plantilla web
tiene un estilo completo con este recurso: `plantilla-presentacion-web/glitch.html`.

## Escudo (institucional)

- **Colores:** los heráldicos del escudo (bloque `institucional` del encabezado). Negro de proceso (`#000000`) para
  la versión en línea.
- **Tipografía:** Cambria (Bold y Regular) en el logosímbolo y las dependencias; Times New Roman en el cuerpo de
  documentos y la papelería; Engravers Old English Bold BT solo en diplomas y certificados.
- **Versiones:** en línea (monocromática), invertida (fondos oscuros) y a color; horizontal y vertical. Archivos en
  [`UD LOGOS/`](UD%20LOGOS/).

## Prohibido (para las dos marcas)

Desintegrar, usar parcialmente, difuminar, sombrear, texturizar, tramar, animar, poner en perspectiva o cambiar
las proporciones (ensanchar o alargar). La marca va siempre completa y con sus proporciones originales.

## Plantillas

- **LaTeX** (presentación Beamer e informe), con las dos marcas: [`plantillas-latex/`](plantillas-latex/README.md).
- **Presentación web** (Vite + GSAP, tipo Prezi), marca digital por defecto e institucional opcional:
  [`plantilla-presentacion-web/`](plantilla-presentacion-web/README.md).
- **Fuentes:** [`fuentes/`](fuentes/). Montserrat y Lato tienen licencia libre (OFL, incluida); Cambria y Times New
  Roman son de Microsoft.
