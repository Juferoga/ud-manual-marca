# Identidad complementaria: el Sabio Caldas

Recurso gráfico de la *Guía de imagen digital 2026* (pp. 10-11): un retrato del Sabio Caldas en semitono negro,
sobre una retícula con cuadros rojos y negros, marcos de línea, celdas caladas y bloques desplazados. La guía lo
destina a eventos culturales y académicos, congresos, bienestar, material POP, campañas y **presentaciones
divulgativas**. Es un recurso gráfico, no la marca: el logo U. Distrital y el escudo nunca se animan.

[`sabio-glitch.js`](sabio-glitch.js) lo dibuja en un `<canvas>`, a partir de retratos antiguos en dominio público
([`retratos/`](retratos/CREDITOS.md)), y lo anima:

- **glitch**: el retrato se sincroniza celda por celda y después tiene ráfagas de interferencia (cortes desplazados,
  eco rojo, bloques que saltan de celda) y datos de Caldas que se escriben solos. Reacciona al puntero.
- **sutil**: sincroniza y los bloques derivan despacio, sin ráfagas.
- **guia**: la composición quieta, como en la guía.

Con `prefers-reduced-motion` siempre se dibuja quieta. Solo usa la paleta digital (rojo `#E4032E`, negro y blanco).

```js
import { crearSabio, RETRATOS } from "https://juferoga.github.io/ud-manual-marca/identidad-complementaria/sabio-glitch.js";

const sabio = await crearSabio(document.querySelector("canvas"), {
  retrato: RETRATOS.espinosa,   // espinosa, grabado1884, rodriguez, sabio, urdaneta
  modo: "glitch",               // glitch | sutil | guia
  intensidad: 0.6,              // 0-1
  celdas: 9,                    // columnas de la retícula
  fondo: "transparent",         // transparent | #FFFFFF | #000000 | #E4032E
});
sabio.recomponer();   // otra composición
sabio.png();          // PNG del cuadro actual
sabio.dibujar(3000);  // dibuja un instante concreto y detiene la animación
sabio.destruir();
```

El canvas toma su tamaño del CSS (si no tiene clase ni estilo, el de sus atributos `width` y `height`). Si el módulo se
empaqueta con Vite u otro bundler, se pasa `base` con la ruta pública de los retratos. En el Storybook (*Identidad
complementaria / Sabio glitch*) se puede probar con controles, descargar PNG y grabar un video WebM de 6 s. La
plantilla web lo trae como módulo de marco: `data-modulo="sabio"`, y su estilo glitch completo (`glitch.html`).

Para usarlo fuera del navegador (PDF, impresos), `herramientas/exportar_png.py` abre `herramientas/exportar.html` en
Chrome sin interfaz y guarda el cuadro como PNG. Sin argumentos genera los retratos de la plantilla Beamer glitch
(`plantillas-latex/assets/sabio/`); con argumentos, cualquier composición:

```bash
python3 herramientas/exportar_png.py sabio.png 'retrato=rodriguez&fondo=%23000000&modo=glitch&ms=2600&ancho=1080&alto=1350'
```
