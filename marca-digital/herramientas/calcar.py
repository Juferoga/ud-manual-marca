"""Calca a SVG el contenedor de la marca a partir de un ráster de la guía.

La guía 2026 (exportada desde Canva) trae la marca solo como imagen. Este script recorta la
marca, la amplía, la suaviza y la vectoriza con potrace: el contenedor queda como relleno y las
letras como huecos (regla evenodd).

    python calcar.py IMAGEN MASCARA|- X0,Y0,X1,Y1 SALIDA.svg [alphamax] [opttolerance]

Uso típico: ver el Makefile de esta carpeta.
"""
import sys

import numpy as np
import potrace
from PIL import Image, ImageFilter

ESCALA = 8


def main():
    img, mascara, caja, salida = sys.argv[1:5]
    alphamax = float(sys.argv[5]) if len(sys.argv) > 5 else 1.1
    tolerancia = float(sys.argv[6]) if len(sys.argv) > 6 else 0.4
    x0, y0, x1, y1 = map(int, caja.split(","))

    im = Image.open(img).convert("RGB")
    if mascara != "-":  # componer sobre blanco con la máscara de transparencia
        fondo = Image.new("RGB", im.size, "white")
        fondo.paste(im, (0, 0), Image.open(mascara).convert("L"))
        im = fondo
    c = im.crop((x0, y0, x1, y1)).convert("L")
    c = c.resize((c.width * ESCALA, c.height * ESCALA), Image.LANCZOS)
    c = c.filter(ImageFilter.GaussianBlur(ESCALA * 0.6))

    claro = ~(np.array(c) < 128)
    trazo = potrace.Bitmap(claro).trace(
        turdsize=50, alphamax=alphamax, opticurve=True, opttolerance=tolerancia
    )

    p = lambda q: f"{q.x / ESCALA:.2f} {q.y / ESCALA:.2f}"
    d = []
    for curva in trazo:
        d.append("M" + p(curva.start_point))
        for s in curva.segments:
            if s.is_corner:
                d.append(f"L{p(s.c)} L{p(s.end_point)}")
            else:
                d.append(f"C{p(s.c1)} {p(s.c2)} {p(s.end_point)}")
        d.append("Z")
    with open(salida, "w") as f:
        f.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x1 - x0} {y1 - y0}">'
            f'<path fill-rule="evenodd" d="{" ".join(d)}"/></svg>\n'
        )
    print(salida, len(trazo), "curvas")


if __name__ == "__main__":
    main()
