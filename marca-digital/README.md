# Kit vectorial de la marca U. Distrital

Marca gráfica de la *Guía de imagen para comunicación institucional digital 2026*
([`../guia-imagen-digital-2026.pdf`](../guia-imagen-digital-2026.pdf)), en vectores. Las reglas de uso están
en [`../design.md`](../design.md).

| Archivo | Qué es |
|---|---|
| `udistrital-{color,negativo,negro}` | Versión estándar «UDistrital» (mínimo 120 px de ancho) |
| `ud-{color,negativo,negro}` | Versión abreviada «UD» (mínimo 50 px de ancho): avatares y marcaciones |
| `ud-ingenieria-{color,negativo,negro}` | Marcación «UD Facultad de INGENIERÍA», la que corresponde a la maestría |

Cada uno está en `svg/` (web), `pdf/` (LaTeX: `\includegraphics{.../marca-digital/pdf/ud-ingenieria-color.pdf}`)
y `png/` (120 y 480 px de alto).

- **color**: contenedor rojo `#E4032E` con las letras en blanco. Para fondos blancos o claros.
- **negativo**: contenedor blanco con las letras caladas (dejan ver el fondo). Para fondos oscuros, de color de la
  paleta o degradados.
- **negro**: contenedor negro con las letras caladas. Para impresión a una tinta y fondos claros.

## De dónde salen

La guía viene de Canva y trae la marca solo como imagen (unos 1400 px de ancho la estándar y 440 px la abreviada).
Los vectores se calcaron de esas imágenes con potrace y se comprobaron contra la guía: las proporciones coinciden
(4,21:1 la estándar y 1,70:1 la abreviada) y la separación x de la marcación da el 19,7 % de la altura (19,8 % en
la guía). **Son un calco, no el archivo original.** Si hace falta el original para una pieza impresa grande, se pide
al Grupo de Comunicaciones.

La marcación se arma con las reglas de las páginas 22 y 23 de la guía: separación x entre la marca y el texto,
denominación genérica en Montserrat Regular al 60 % del nombre propio (Montserrat Bold, mayúsculas), interlínea x/2 y
bloque centrado en vertical. El texto se convierte en trazos, así que los SVG no dependen de las fuentes instaladas.

## Regenerar

```bash
make            # svg/ desde fuente/ (trazos calcados) y exporta pdf/ y png/ con Inkscape
make calcar     # vuelve a calcar fuente/ desde el PDF de la guía (solo si la guía cambia)
```

Requiere `uv`, `inkscape` y, para `calcar`, `pdfimages` (poppler). Para otra dependencia se agrega una línea a
`MARCACIONES` en [`herramientas/construir.py`](herramientas/construir.py), por ejemplo
`("investigaciones", "Oficina de", "INVESTIGACIONES")`. **Ojo:** la guía solo permite marcaciones a unidades de la
estructura organizacional (vicerrectorías, facultades, oficinas, direcciones, centros e institutos). Un programa,
grupo o semillero no lleva marcación propia: se identifica en texto, en mayúsculas, al pie de la pieza.
