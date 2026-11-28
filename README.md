# Manual de marca de la Universidad Distrital

Imagen institucional de la **Universidad Distrital Francisco José de Caldas** en un solo repositorio: el escudo del
Manual de Imagen Institucional y la marca **U. Distrital** de la *Guía de imagen para comunicación institucional
digital 2026*, con kit vectorial, plantillas LaTeX y de presentación web, y un Storybook para verlo todo.

**Storybook:** https://juferoga.github.io/ud-manual-marca/

| Carpeta o archivo | Qué hay |
|---|---|
| [`design.md`](design.md) | Reglas y tokens de las dos marcas, y cuál usar en cada caso |
| [`guia-imagen-digital-2026.pdf`](guia-imagen-digital-2026.pdf) | Guía de imagen digital 2026 (marca U. Distrital) |
| [`mii-ud.pdf`](mii-ud.pdf) | Manual de Imagen Institucional (escudo) |
| [`marca-digital/`](marca-digital/README.md) | Kit vectorial U. Distrital: SVG, PDF y PNG, y el generador de marcaciones |
| `UD LOGOS/` | Escudo en todas sus versiones (AI, CDR, TIF, SVG, PNG) |
| [`identidad-complementaria/`](identidad-complementaria/README.md) | Librería `sabio-glitch`: el Sabio Caldas animado, fondo glitch, voz y datos de Caldas |
| [`piezas/`](piezas/index.html) | Generador de piezas para redes, carteleras, banner e intro de video (PNG y WebM) |
| [`transmision/`](transmision/README.md) | Escenas para OBS (inicio, pausa, cierre, marco, crédito, presentador, cintillo) y panel de control |
| [`plantillas-latex/`](plantillas-latex/README.md) | Tema Beamer y estilo de informe, institucional y digital |
| [`plantilla-presentacion-web/`](plantilla-presentacion-web/README.md) | Presentación web tipo Prezi (Vite + GSAP) |
| `Membretes/`, `*.dot`, `*.pot` | Plantillas oficiales de Office |
| `fuentes/` | Montserrat y Lato (OFL). Cambria, Times New Roman y Engravers no se publican |
| `storybook/`, `.storybook/` | Documentación interactiva |

Para trabajar en el repositorio (personas o agentes): [`AGENTS.md`](AGENTS.md). Historia: [`CHANGELOG.md`](CHANGELOG.md).

## Usarlo desde otro proyecto

Como submódulo (así lo usa el repositorio de la maestría, en `.UniversidadDistrital-manual-marca/`):

```bash
git submodule add https://github.com/Juferoga/ud-manual-marca.git .UniversidadDistrital-manual-marca
```

O enlazando los archivos publicados, por ejemplo
`https://juferoga.github.io/ud-manual-marca/marca/svg/udistrital-color.svg`.

Las plantillas LaTeX institucionales necesitan Cambria y Times New Roman en `fuentes/` (`cambria.ttc`, `cambriab.ttf`,
`cambriai.ttf`, `cambriaz.ttf`, `times.ttf`, `timesbd.ttf`, `timesi.ttf`, `timesbi.ttf`), copiadas de una
instalación de Office o de Windows. Las digitales funcionan solo con lo que trae el repositorio.

## Storybook en local

```bash
npm install
(cd plantilla-presentacion-web && npm install && npm run build)   # opcional: para verla dentro del Storybook
npm run storybook                                                  # http://localhost:6006
```

Cada push a `main` lo publica en GitHub Pages (`.github/workflows/pages.yml`).

## Licencia

El código y el contenido propio de este repositorio (plantillas, Storybook, `sabio-glitch`, generador de piezas,
escenas de transmisión, herramientas y documentación) se publican bajo la
[GNU General Public License, versión 2](LICENSE) (GPL-2.0-only).

No cubre, porque no es nuestro:

- **Material de la Universidad Distrital**: el escudo, la marca U. Distrital (también el kit calcado de
  `marca-digital/`), la guía de imagen digital 2026, el Manual de Imagen Institucional, `UD LOGOS/`, `Membretes/` y las
  plantillas de Office. Su uso se rige por las normas de la Universidad.
- **Fuentes** Montserrat y Lato: SIL Open Font License (`fuentes/OFL-*.txt`).
- **Retratos y escenas** de Caldas y la Expedición Botánica: dominio público (`identidad-complementaria/*/CREDITOS.md`).

## Aviso

Repositorio personal de apoyo, no un canal oficial de la Universidad. La marca U. Distrital del kit está calcada de
la guía, que la trae solo como imagen: para piezas de gran formato, el archivo original lo entrega el Grupo de
Comunicaciones.
