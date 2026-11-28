// Exportar la presentación a PDF: una página de 1600 × 900 por marco, con todos los pasos a la vista.
//
// - Botón «⤓ PDF» o tecla P: arma la versión imprimible y abre el diálogo de impresión («Guardar como PDF»).
// - glitch.html?pdf o index.html?pdf: la arma al cargar, para exportar desde la terminal con Chrome sin interfaz:
//     chrome --headless --print-to-pdf=presentacion.pdf --virtual-time-budget=15000 "http://localhost:4173/index.html?pdf"
//
// Cada marco se copia tal cual (marca, folio, programa al pie); los <canvas> (retratos del Sabio, hipsómetro,
// gráficos) se convierten en imagen y los pasos ocultos se muestran. Los estilos de impresión están en style.css.

export function prepararImpresion() {
  document.getElementById("impresion")?.remove();
  const cont = document.createElement("div");
  cont.id = "impresion";
  cont.setAttribute("aria-hidden", "true");
  for (const marco of document.querySelectorAll("#world > .frame")) {
    const copia = marco.cloneNode(true);
    copia.removeAttribute("id");
    copia.classList.remove("glitch-entra");
    copia.style.cssText = "";
    // Pasos y entradas: todo visible y en su sitio.
    for (const el of copia.querySelectorAll("[style]")) {
      if (el.tagName === "CANVAS") continue;
      el.style.removeProperty("visibility");
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
      el.style.removeProperty("translate");
    }
    for (const n of copia.querySelectorAll(".nota, .como-navegar")) n.remove(); // notas y ayuda de teclas: no van en papel
    for (const n of copia.querySelectorAll(".glitch-meta span")) n.textContent = "SINC 100 %";
    // Canvas → imagen (el clon de un canvas sale vacío).
    const originales = marco.querySelectorAll("canvas");
    copia.querySelectorAll("canvas").forEach((c, i) => {
      const o = originales[i];
      const img = document.createElement("img");
      try { img.src = o.toDataURL("image/png"); } catch (e) { return; }
      img.className = c.className;
      // Misma caja que el canvas: posición calculada (las reglas de CSS apuntan a «canvas.sabio» y no a la imagen).
      const cs = getComputedStyle(o);
      for (const k of ["position", "left", "top", "right", "bottom", "zIndex", "justifySelf", "alignSelf", "gridColumn", "gridRow", "maxHeight"]) img.style[k] = cs[k];
      img.style.width = `${o.clientWidth}px`;
      img.style.height = `${o.clientHeight}px`;
      img.style.display = "block";
      img.style.objectFit = "fill";
      c.replaceWith(img);
    });
    cont.append(copia);
  }
  document.body.append(cont);
  addEventListener("afterprint", () => { if (!new URLSearchParams(location.search).has("pdf")) cont.remove(); }, { once: true });
  return cont;
}

export function imprimir() {
  prepararImpresion();
  // Un cuadro para que las imágenes de los canvas terminen de decodificarse.
  requestAnimationFrame(() => setTimeout(() => window.print(), 120));
}
