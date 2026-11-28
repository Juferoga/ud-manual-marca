# AGENTS.md

Guía para agentes (y personas) que trabajan en este repositorio. El contexto de marca completo está en
[`design.md`](design.md); la historia, en [`CHANGELOG.md`](CHANGELOG.md).

## Qué es

Manual de marca de la Universidad Distrital Francisco José de Caldas: el escudo (Manual de Imagen Institucional,
2016) y la marca **U. Distrital** de la *Guía de imagen digital 2026*, con kit vectorial, plantillas (LaTeX, web,
Office), la identidad complementaria del Sabio Caldas animada (paquete npm `sabio-glitch`), un generador de piezas,
escenas para OBS y un Storybook publicado en https://juferoga.github.io/ud-manual-marca/.

Es además el submódulo `.UniversidadDistrital-manual-marca` del repositorio de la maestría (`Juferoga/mcic`). Las
plantillas LaTeX de los cursos lo referencian **por ruta absoluta**: no mover ni renombrar la carpeta. Tras cada push
aquí, actualizar el puntero en mcic (`git -C .. add .UniversidadDistrital-manual-marca`, commit y push).

## Mapa

| Carpeta | Qué hay | Cómo se construye |
|---|---|---|
| `design.md` | Reglas y tokens de las dos marcas, y cuál usar en cada caso | — |
| `guia-imagen-digital-2026.pdf`, `mii-ud.pdf` | Documentos oficiales (fuente de verdad) | — |
| `marca-digital/` | Kit vectorial U. Distrital (calcado de la guía) y marcaciones | `make` (Inkscape, uv) |
| `identidad-complementaria/` | Librería `sabio-glitch`: retrato animado, fondo, voz, hipsómetro, datos, retratos y escenas | sin build (ES modules) |
| `plantillas-latex/` | Tema Beamer `UD` (`[digital]`, `[glitch]`, `[glitch,claro]`) y `ud-informe` | `make ejemplos` (tectonic) |
| `plantilla-presentacion-web/` | Presentación Vite + GSAP: `index.html` (institucional/digital) y `glitch.html` | `npm ci && npm run build` |
| `piezas/` | Generador de piezas para redes e intro de video | sin build |
| `transmision/` | Escenas de 1920 × 1080 para OBS y panel de control | sin build |
| `hipsometro/` | Página del hipsómetro de Caldas | sin build |
| `storybook/`, `.storybook/` | Documentación interactiva | `npm ci && npm run build-storybook` |
| `UD LOGOS/`, `Membretes/`, `*.dot`, `*.pot` | Material oficial de la Universidad (no editar) | — |

## Comandos

```bash
npm ci && npm run storybook                       # Storybook en local (http://localhost:6006)
(cd plantilla-presentacion-web && npm ci && npm run build)   # para verla dentro del Storybook
(cd plantilla-presentacion-web && npm run sincronizar)       # copia la librería a src/sabio/ y las escenas a public/
make -C plantillas-latex ejemplos                 # compila los ejemplos (tectonic)
uv run --no-project --with pymupdf python plantillas-latex/revisar_pdf.py <pdf>   # márgenes de una presentación
make -C marca-digital                             # regenera el kit vectorial
python3 identidad-complementaria/herramientas/exportar_png.py   # retratos PNG para el Beamer glitch (Chrome)
python3 -m http.server                            # servir piezas/, transmision/, hipsometro/ desde la raíz
```

## Reglas de marca (no negociables)

- **La marca y el escudo nunca se animan, deforman, sombrean ni reciben efectos.** Los efectos glitch solo van sobre la
  identidad complementaria (retratos, fondos, texto); la marca se dibuja en una capa aparte, por encima.
- Marca digital: rojo `#E4032E` y negro; secundarios amarillo `#FFDF05`, azul `#1291C0`, verde `#00A859`, morado
  `#7F0087`. Montserrat (títulos) y Lato (texto). Institucional: paleta heráldica, Cambria y Times New Roman.
- Los programas académicos no tienen logo ni marcación: van con la de su facultad («UD Facultad de INGENIERÍA») y el
  nombre del programa en texto, en mayúsculas, al pie.
- Video y transmisiones: márgenes ≥ 70 px; marca arriba a la izquierda; créditos con el nombre en recuadro de color sobre
  el cargo en blanco, entrada progresiva y sin animación de salida.
- Ante la duda, la guía (`guia-imagen-digital-2026.pdf`) manda; citar la página.

## Convenciones

- Todo en **español**: código (nombres), comentarios, documentación y commits. Commits estilo Conventional Commits en
  español (`feat(web): …`, `fix(transmision): …`). **Sin** líneas `Co-Authored-By` ni «Generated with».
- Cambios que no rompan lo existente: las versiones institucional y digital de las plantillas deben seguir idénticas
  cuando se agrega algo nuevo (comparar los PDF de ejemplo píxel a píxel antes y después).
- `plantilla-presentacion-web/src/sabio/` y `public/img/escenas/` son **copias**: editar en `identidad-complementaria/`
  y correr `npm run sincronizar`.
- Al cambiar `transmision/transmision.css` o `.js`, subir el número `?v=` en `transmision/escena.html` (caché de OBS y de
  GitHub Pages, que guarda 10 minutos).
- Imágenes nuevas: solo de **dominio público** (o CC0), con su fila en el `CREDITOS.md` de la carpeta.
- Fuentes de Microsoft y Bitstream (Cambria, Times, Engravers) **no se suben** (están en `.gitignore`); Montserrat y Lato
  sí (OFL).
- No publicar datos personales (correos, rutas locales, nombres de terceros) en el repo: es público.
- Licencia: GPL-2.0 para lo propio (`LICENSE`); el material de la Universidad, las fuentes (OFL) y las imágenes (dominio
  público) conservan la suya (ver la sección «Licencia» del README).
- Este archivo es la única guía para agentes: no crear `CLAUDE.md` ni equivalentes; todo va aquí.

## Trampas conocidas

- **Chrome sin interfaz** con `--virtual-time-budget` apenas avanza `requestAnimationFrame`: para capturas usar
  `--force-prefers-reduced-motion`, el método `dibujar(ms)` de `crearSabio`, o Firefox (`firefox --headless
  --screenshot`).
- Bucles que dependen del zoom (`while (paso * z < …)`) se cuelgan si `z = 0` (ventana aún sin tamaño): proteger con
  `if (!(z > 0)) return`.
- Los canvas deben medirse con `clientWidth`/`clientHeight` (tamaño de diseño), no con `getBoundingClientRect` (cambia con
  el zoom de la cámara de la presentación y deja la imagen borrosa).
- Si `sabio-glitch.js` se empaqueta con Vite, los retratos no viajan: pasar `base` con su ruta pública.
- LaTeX: dentro de `\ifUDglitch … \fi` (no es una macro) los parámetros van con `#1`, no `##1`; `\fontsize` siempre
  seguido de `\selectfont`; columnas con `\begin{columns}[T,onlytextwidth]`.
- Los clones de nodos para imprimir pierden el contenido de los canvas: convertirlos a imagen con `toDataURL`.

## Publicar

- **Storybook / Pages**: automático con cada push a `main` (`.github/workflows/pages.yml`).
- **npm (`sabio-glitch`)**: subir `version` en `identidad-complementaria/package.json`, commit y
  `git tag -a sabio-glitch-vX.Y.Z -m "…" && git push --follow-tags`; lo publica `.github/workflows/npm.yml` con Trusted
  Publishing. La cuenta de npm usa passkey: una publicación manual la hace el dueño en su terminal.
- GitHub: el repositorio es de la cuenta personal `Juferoga` (git por SSH).
