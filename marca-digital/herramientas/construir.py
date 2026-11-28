"""Construye el kit vectorial de la marca U. Distrital a partir de los trazos calcados.

Entradas: ../fuente/trazo-udistrital.svg y ../fuente/trazo-ud.svg (salen de calcar.py) y las
fuentes Montserrat de ../../fuentes/. Salidas en ../svg/:

    udistrital-{color,negativo,negro}.svg   versión estándar
    ud-{color,negativo,negro}.svg           versión abreviada (siglas UD)
    ud-<slug>-{color,negativo,negro}.svg    marcaciones de dependencia (UD + nombre)

Reglas de la Guía de imagen digital 2026:
- color: contenedor rojo #e4032e con letras blancas; negativo: contenedor blanco y letras caladas
  (para fondos oscuros, de color o degradados); negro: contenedor negro y letras caladas.
- marcación (pp. 22-23): siglas UD seguidas del nombre en Montserrat, sin líneas divisorias. La
  separación entre la marca y el texto es igual al espacio entre el final de la D y el borde del
  contenedor (x). La denominación genérica va en Montserrat Regular, en minúsculas y al 60 % del
  nombre propio; el nombre propio va en Montserrat Bold y en mayúsculas, partido en líneas si
  pasa de 20 caracteres. Medidas tomadas de la página 22: altura de mayúscula del nombre = 0,28 de
  la altura del contenedor, interlínea = x/2 y el bloque de texto centrado en vertical.
"""
import os
import re

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

AQUI = os.path.dirname(os.path.abspath(__file__))
FUENTE = os.path.join(AQUI, "..", "fuente")
SALIDA = os.path.join(AQUI, "..", "svg")
TIPOS = os.path.join(AQUI, "..", "..", "fuentes")

ROJO, BLANCO, NEGRO = "#e4032e", "#ffffff", "#000000"
ALTO = 100.0  # altura del contenedor en unidades SVG

# Dependencias a generar: (slug, denominación genérica, nombre propio)
MARCACIONES = [
    ("ingenieria", "Facultad de", "INGENIERÍA"),
]


# ---------------------------------------------------------------- trazos calcados
def leer_subtrazos(ruta):
    d = re.search(r' d="([^"]+)"', open(ruta).read()).group(1)
    subtrazos = []
    for parte in re.findall(r"M[^M]+", d):
        cmds = re.findall(r"([MLCZ])([^MLCZ]*)", parte)
        sub = []
        for c, nums in cmds:
            v = [float(n) for n in nums.split()]
            sub.append((c, [(v[i], v[i + 1]) for i in range(0, len(v), 2)]))
        subtrazos.append(sub)
    return subtrazos


def caja(sub):
    """Caja envolvente evaluando las curvas (no solo los puntos de control)."""
    xs, ys, pos = [], [], None
    for c, pts in sub:
        if c in "ML":
            pos = pts[0]
            xs.append(pos[0]); ys.append(pos[1])
        elif c == "C":
            p0, (p1, p2, p3) = pos, pts
            for i in range(21):
                t = i / 20
                a, b, cc, dd = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
                xs.append(a * p0[0] + b * p1[0] + cc * p2[0] + dd * p3[0])
                ys.append(a * p0[1] + b * p1[1] + cc * p2[1] + dd * p3[1])
            pos = p3
    return min(xs), min(ys), max(xs), max(ys)


def a_d(subtrazos, f):
    out = []
    for sub in subtrazos:
        for c, pts in sub:
            out.append(c + " ".join(f"{x:.2f} {y:.2f}" for x, y in map(f, pts)))
    return " ".join(out)


class Marca:
    def __init__(self, ruta):
        subs = leer_subtrazos(ruta)
        cajas = [caja(s) for s in subs]
        i = max(range(len(subs)), key=lambda k: (cajas[k][2] - cajas[k][0]) * (cajas[k][3] - cajas[k][1]))
        x0, y0, x1, y1 = cajas[i]
        k = ALTO / (y1 - y0)
        f = lambda p: ((p[0] - x0) * k, (p[1] - y0) * k)
        self.ancho = (x1 - x0) * k
        self.todo = a_d(subs, f)
        letras = [s for j, s in enumerate(subs) if j != i]
        self.letras = a_d(letras, f)
        # x = espacio entre el final de la última letra (D) y el borde derecho del contenedor
        self.x = (x1 - max(cajas[j][2] for j in range(len(subs)) if j != i)) * k

    def grupo(self, variante, dx=0.0):
        t = f' transform="translate({dx:.2f} 0)"' if dx else ""
        if variante == "color":
            return (f'<g{t}><path fill="{ROJO}" fill-rule="evenodd" d="{self.todo}"/>'
                    f'<path fill="{BLANCO}" fill-rule="evenodd" d="{self.letras}"/></g>')
        color = BLANCO if variante == "negativo" else NEGRO
        return f'<g{t}><path fill="{color}" fill-rule="evenodd" d="{self.todo}"/></g>'


# ---------------------------------------------------------------- texto a trazos
class Tipo:
    def __init__(self, archivo):
        ruta = os.path.join(TIPOS, archivo)
        self.tt = TTFont(ruta)
        self.glifos = self.tt.getGlyphSet()
        self.upm = self.tt["head"].unitsPerEm
        self.cap = self.tt["OS/2"].sCapHeight
        self.hb = hb.Font(hb.Face(hb.Blob.from_file_path(ruta)))
        self.orden = self.tt.getGlyphOrder()

    def forma(self, texto, tam, x, y_base):
        """Devuelve (d, caja) del texto en tamaño `tam` con la línea base en y_base."""
        buf = hb.Buffer()
        buf.add_str(texto)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": True})
        k = tam / self.upm
        pen = SVGPathPen(self.glifos)
        bp = BoundsPen(self.glifos)
        cx = 0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            nombre = self.orden[info.codepoint]
            m = (k, 0, 0, -k, x + (cx + pos.x_offset) * k, y_base - pos.y_offset * k)
            self.glifos[nombre].draw(TransformPen(pen, m))
            self.glifos[nombre].draw(TransformPen(bp, m))
            cx += pos.x_advance
        return pen.getCommands(), bp.bounds


def partir(nombre, maximo=20):
    if len(nombre) <= maximo:
        return [nombre]
    lineas, actual = [], ""
    for palabra in nombre.split():
        if actual and len(actual) + 1 + len(palabra) > maximo:
            lineas.append(actual)
            actual = palabra
        else:
            actual = f"{actual} {palabra}".strip()
    return lineas + [actual]


def marcacion(ud, regular, negrita, generica, nombre, variante):
    tam = 0.28 * ALTO / (negrita.cap / negrita.upm)  # altura de mayúscula = 0,28 H
    tam_gen = 0.6 * tam
    x_txt = ud.ancho + ud.x
    gap = ud.x / 2
    lineas = partir(nombre)
    alto_gen = tam_gen * regular.cap / regular.upm
    alto_nom = tam * negrita.cap / negrita.upm
    bloque = alto_gen + len(lineas) * (gap + alto_nom)
    y = (ALTO - bloque) / 2 + alto_gen  # línea base de la denominación genérica
    partes, x_max = [], x_txt
    d, b = regular.forma(generica, tam_gen, x_txt, y)
    partes.append(d); x_max = max(x_max, b[2])
    for linea in lineas:
        y += gap + alto_nom
        d, b = negrita.forma(linea, tam, x_txt, y)
        partes.append(d); x_max = max(x_max, b[2])
    color = {"color": ROJO, "negro": NEGRO, "negativo": BLANCO}[variante]
    texto = f'<path fill="{color}" d="{" ".join(partes)}"/>'
    return x_max, ud.grupo(variante) + texto


def svg(ancho, cuerpo, titulo):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho:.2f} {ALTO:.0f}" '
            f'width="{ancho * 3:.0f}" height="{ALTO * 3:.0f}" role="img" aria-label="{titulo}">'
            f"<title>{titulo}</title>{cuerpo}</svg>\n")


def main():
    os.makedirs(SALIDA, exist_ok=True)
    std = Marca(os.path.join(FUENTE, "trazo-udistrital.svg"))
    ud = Marca(os.path.join(FUENTE, "trazo-ud.svg"))
    regular, negrita = Tipo("Montserrat-Regular.ttf"), Tipo("Montserrat-Bold.ttf")
    for v in ("color", "negativo", "negro"):
        open(os.path.join(SALIDA, f"udistrital-{v}.svg"), "w").write(svg(std.ancho, std.grupo(v), "U. Distrital"))
        open(os.path.join(SALIDA, f"ud-{v}.svg"), "w").write(svg(ud.ancho, ud.grupo(v), "UD"))
        for slug, gen, nom in MARCACIONES:
            ancho, cuerpo = marcacion(ud, regular, negrita, gen, nom, v)
            open(os.path.join(SALIDA, f"ud-{slug}-{v}.svg"), "w").write(svg(ancho, cuerpo, f"UD {gen} {nom}"))
    print(f"x (separación) = {ud.x:.2f} de {ALTO:.0f}; UD {ud.ancho:.1f}×100; U. Distrital {std.ancho:.1f}×100")


if __name__ == "__main__":
    main()
