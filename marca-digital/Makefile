# Kit vectorial de la marca U. Distrital (Guía de imagen digital 2026).
# make            -> regenera svg/, pdf/ y png/ desde los trazos de fuente/
# make calcar     -> vuelve a calcar los trazos desde el PDF de la guía (solo si cambia la guía)
.PHONY: todo construir exportar calcar

GUIA := ../guia-imagen-digital-2026.pdf
PY   := uv run --no-project --with pillow --with numpy --with potracer --with fonttools --with uharfbuzz python

todo: construir exportar

construir:
	$(PY) herramientas/construir.py

# PDF para LaTeX y PNG a dos alturas (120 px para firmas y documentos, 480 px para piezas)
exportar:
	mkdir -p pdf png
	for f in svg/*.svg; do n=$$(basename $$f .svg); \
	  inkscape $$f --export-type=pdf --export-filename=pdf/$$n.pdf 2>/dev/null; \
	  for h in 120 480; do inkscape $$f --export-type=png --export-height=$$h --export-filename=png/$$n-$${h}px.png 2>/dev/null; done; \
	done

# Página 13: versión estándar en negro (1741 px); página 8: siglas UD (945 px).
# Las imágenes extraídas quedan en .calco/ (ignorado por git).
calcar:
	mkdir -p .calco
	pdfimages -f 13 -l 13 -png $(GUIA) .calco/p13
	pdfimages -f 8 -l 8 -png $(GUIA) .calco/p8
	$(PY) herramientas/calcar.py .calco/p13-000.png .calco/p13-001.png 118,1421,1551,1776 fuente/trazo-udistrital.svg
	$(PY) herramientas/calcar.py .calco/p8-000.png - 252,340,692,608 fuente/trazo-ud.svg 1.3 1.5
