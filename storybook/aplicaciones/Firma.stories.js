import { html } from "../marca.js";

const PUBLICO = "https://juferoga.github.io/ud-manual-marca/";

/**
 * **Firma de correo** (Guía 2026, p. 36): la versión abreviada UD en rojo a la izquierda y los datos en Montserrat
 * (con Arial de respaldo, porque muchos clientes de correo no cargan fuentes web). El botón copia el HTML, con la
 * imagen servida desde la página publicada del manual, para pegarlo en la configuración de firma del correo.
 */
export default {
  title: "Aplicaciones/Firma de correo",
  argTypes: {
    nombre: { control: "text" },
    cargo: { control: "text" },
    dependencia: { control: "text" },
    telefono: { control: "text" },
    correo: { control: "text" },
    direccion: { control: "text" },
  },
  args: {
    nombre: "NOMBRE APELLIDO",
    cargo: "Estudiante",
    dependencia: "Maestría en Ciencias de la Información y las Comunicaciones",
    telefono: "(601) 323 9300",
    correo: "usuario@udistrital.edu.co",
    direccion: "Carrera 7 # 40B - 53, Bogotá D.C.",
  },
  render: (a) => {
    const firma = (base) => `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Montserrat,Arial,sans-serif;color:#000000;border-collapse:collapse">
  <tr>
    <td style="padding:0 16px 0 0;vertical-align:middle">
      <img src="${base}marca/png/ud-color-120px.png" alt="UD" width="102" height="60" style="display:block;border:0" />
    </td>
    <td style="padding:0 0 0 0;vertical-align:middle;font-size:11px;line-height:15px">
      <b style="font-size:12px">${a.nombre}</b><br />
      ${a.cargo}<br />
      ${a.dependencia}<br />
      ${a.telefono} · <a href="mailto:${a.correo}" style="color:#E4032E;text-decoration:none">${a.correo}</a><br />
      ${a.direccion}<br />
      <b>UNIVERSIDAD DISTRITAL</b>
      <div style="border-top:2px solid #E4032E;margin-top:6px;width:260px"></div>
    </td>
  </tr>
</table>`;
    const el = html(`<div><div style="background:#fff;border:1px solid #e2e2e2;border-radius:8px;padding:24px">${firma("")}</div>
      <button class="ud-copiar">Copiar HTML de la firma</button></div>`);
    const b = el.querySelector("button");
    b.onclick = async () => {
      await navigator.clipboard.writeText(firma(PUBLICO));
      b.textContent = "Copiado ✓";
      setTimeout(() => (b.textContent = "Copiar HTML de la firma"), 1800);
    };
    return el;
  },
};

export const Firma = {};
