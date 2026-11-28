"""Exporta retratos del Sabio a PNG con el mismo sabio-glitch.js de la web (Chrome sin interfaz).

    python3 exportar_png.py                     # genera el juego de la plantilla Beamer glitch
    python3 exportar_png.py salida.png 'retrato=rodriguez&fondo=%23000000&ms=2600&modo=glitch'

Sirve la carpeta identidad-complementaria/ en un puerto local, abre exportar.html con los parámetros y guarda el
PNG que la página escribe en <pre id="png">. Con modo=glitch y un ms posterior a la sincronización (por ejemplo
2600) sale un cuadro con ráfaga; con modo=guia, la composición quieta.
"""
import base64
import functools
import http.server
import os
import re
import subprocess
import sys
import tempfile
import threading

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
BEAMER = os.path.join(RAIZ, "..", "plantillas-latex", "assets", "sabio")

# Juego para \usetheme[glitch]{UD}: oscuro (fondo negro) y claro (fondo transparente).
JUEGO = {
    "portada": "retrato=espinosa&ancho=840&alto=1050&semilla=1816&modo=glitch&ms=2600&intensidad=0.7",
    "capitulo": "retrato=sabio&ancho=675&alto=750&celdas=7&bloques=9&semilla=7&datos=no&hud=no&modo=guia",
    "cierre": "retrato=rodriguez&ancho=840&alto=1050&semilla=42&modo=guia",
}


class Silencioso(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def servir():
    h = functools.partial(Silencioso, directory=RAIZ)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def exportar(puerto, salida, params):
    url = f"http://127.0.0.1:{puerto}/herramientas/exportar.html?{params}"
    with tempfile.TemporaryDirectory() as perfil:
        dom = subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", f"--user-data-dir={perfil}", "--virtual-time-budget=15000", "--dump-dom", url],
            capture_output=True, text=True, timeout=120,
        ).stdout
    m = re.search(r"data:image/png;base64,([A-Za-z0-9+/=]+)", dom)
    if not m:
        raise SystemExit(f"No salió el PNG de {url}")
    with open(salida, "wb") as f:
        f.write(base64.b64decode(m.group(1)))
    print(salida)


def main():
    srv = servir()
    puerto = srv.server_address[1]
    if len(sys.argv) == 3:
        exportar(puerto, sys.argv[1], sys.argv[2])
        return
    os.makedirs(BEAMER, exist_ok=True)
    for nombre, p in JUEGO.items():
        exportar(puerto, os.path.join(BEAMER, f"{nombre}-oscuro.png"), p + "&fondo=%23000000")
        exportar(puerto, os.path.join(BEAMER, f"{nombre}-claro.png"), p + "&fondo=transparent")


if __name__ == "__main__":
    main()
