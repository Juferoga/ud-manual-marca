// Copia a storybook/.generado/ lo que Storybook sirve como archivos estáticos:
//   marca/    kit vectorial de la marca U. Distrital (svg, pdf, png)
//   escudo/   PNG del escudo (los TIF, AI y RAR de «UD LOGOS» no se publican: son pesados)
//   plantilla-web/  la plantilla de presentación compilada, si existe plantilla-presentacion-web/dist
// Se ejecuta solo antes de `npm run storybook` y `npm run build-storybook`.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = join(RAIZ, "storybook", ".generado");
rmSync(SALIDA, { recursive: true, force: true });

for (const d of ["svg", "pdf", "png"]) cpSync(join(RAIZ, "marca-digital", d), join(SALIDA, "marca", d), { recursive: true });

const ESCUDO = {
  "color.png": "logos_escudo_color/logo color.png",
  "color-vertical.png": "logos_escudo_color_vertical/LOGO CON TEXTO COLOR.png",
  "color-horizontal.png": "logos_escudo_color_horizontal/logo_color_horizontal.png",
  "linea-vertical.png": "logos_escudo_vertical/Logo_Escudo_Vertical.png",
  "linea-horizontal.png": "logos_escudo_horizontal/Logo_Escudo_Horizontal.png",
  "linea-negro.png": "logos_escudo_negro/escudo_linea_negro.png",
  "invertido-vertical.png": "logos_escudo_invertido_vertical/logo_escudo_invertido_vertical/Logo_Escudo_Vertical_Invertido.png",
  "invertido-horizontal.png": "logos_escudo_invertido_horizontal/Logo_Escudo_Horizontal_Invertido.png",
  "circular-color.png": "logos_escudo_circular_color/logo_circular_color.png",
  "circular-negro.png": "logos_escudo_circular_negro/logo_circular_negro.png",
  "acreditacion-vertical.png": "logos_escudo_acreditacion_vertical/Logo_Escudo_Acreditacion_Vertical.png",
  "acreditacion-horizontal.png": "logos_escudo_acreditacion_horizontal/Logo_Escudo_Acreditacion_Horizontal.png",
  "sabio-caldas.png": "logos_sabio_caldas/logo_png_sabio_caldas.png",
};
mkdirSync(join(SALIDA, "escudo"), { recursive: true });
for (const [nombre, origen] of Object.entries(ESCUDO)) cpSync(join(RAIZ, "UD LOGOS", origen), join(SALIDA, "escudo", nombre));

const web = join(RAIZ, "plantilla-presentacion-web", "dist");
if (existsSync(web)) cpSync(web, join(SALIDA, "plantilla-web"), { recursive: true });
else mkdirSync(join(SALIDA, "plantilla-web"), { recursive: true });

console.log("storybook/.generado listo", existsSync(web) ? "(con la plantilla web)" : "(sin la plantilla web: compílela con npm run build en plantilla-presentacion-web)");
