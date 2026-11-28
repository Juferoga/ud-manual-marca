import { FONDOS, html, marcacion } from "../marca.js";

/**
 * **Marcaciones** (pp. 21-24): siglas UD + nombre de la unidad en Montserrat, sin líneas divisorias. Separación igual
 * a **x** (del final de la D al borde del contenedor); la denominación genérica en Regular al **60 %** del nombre
 * propio; el nombre propio en **Bold y mayúsculas**, partido en líneas si pasa de **20 caracteres**; interlínea x/2.
 *
 * Este generador sirve para ver una marcación nueva. Para usarla, genere el archivo vectorial agregando la unidad a
 * `MARCACIONES` en `marca-digital/herramientas/construir.py` (el texto queda en trazos).
 *
 * Solo llevan marcación las unidades de la estructura organizacional: vicerrectorías, facultades, oficinas,
 * direcciones, centros e institutos.
 */
export default {
  title: "Marca U. Distrital/Marcaciones",
  tags: ["autodocs"],
  argTypes: {
    generica: { control: "text", name: "Denominación genérica" },
    nombre: { control: "text", name: "Nombre propio" },
    fondo: { control: "select", options: Object.keys(FONDOS) },
    alto: { control: { type: "range", min: 30, max: 200, step: 2 } },
  },
  args: { generica: "Facultad de", nombre: "Ingeniería", fondo: "Blanco", alto: 110 },
  render: ({ generica, nombre, fondo, alto }) => {
    const f = FONDOS[fondo];
    const { el, lineas } = marcacion({ generica, nombre, uso: f.uso, alto });
    const cont = html(`<div><div class="ud-escena" style="background:${f.bg}"></div>
      <p class="ud-pie">${lineas.length > 1 ? `Nombre de más de 20 caracteres: ${lineas.length} líneas` : "Una línea"} · uso ${f.uso}</p></div>`);
    cont.firstElementChild.append(el);
    return cont;
  },
};

export const FacultadDeIngenieria = { name: "Facultad de Ingeniería" };
export const EnNegativo = { name: "En negativo", args: { fondo: "Rojo" } };
export const NombreLargo = { name: "Nombre largo (dos líneas)", args: { generica: "Facultad de", nombre: "Ciencias Matemáticas y Naturales" } };
export const Oficina = { args: { generica: "Oficina de", nombre: "Investigaciones", fondo: "Negro" } };

/**
 * Un **programa académico** no tiene marcación ni logo propio: usa la de su facultad y se identifica en texto, en
 * mayúsculas, en la parte inferior de la pieza (p. 24). Así quedan las plantillas de la maestría.
 */
export const ProgramaAcademico = {
  name: "Programa académico: correcto e incorrecto",
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => {
    const pieza = (correcto) => {
      const { el } = correcto
        ? marcacion({ generica: "Facultad de", nombre: "Ingeniería", uso: "color", alto: 34 })
        : marcacion({ generica: "Maestría en", nombre: "Ciencias de la Información", uso: "color", alto: 34 });
      const p = html(`<div class="${correcto ? "" : "ud-prohibido"}" style="width:480px">
        <div style="aspect-ratio:16/9;background:#fff;border:1px solid #e2e2e2;border-radius:6px;position:relative;padding:22px 26px;box-sizing:border-box">
          <div class="m"></div>
          <div style="font:800 26px Montserrat;margin-top:30px">Título de la presentación</div>
          <div style="font:600 14px Montserrat;color:#E4032E;margin-top:4px">Subtítulo</div>
          ${correcto ? `<div style="position:absolute;left:26px;bottom:14px;font:600 9px Montserrat;letter-spacing:.04em;color:#666">MAESTRÍA EN CIENCIAS DE LA INFORMACIÓN Y LAS COMUNICACIONES</div>` : ""}
        </div>
        <p class="ud-pie">${correcto ? "Correcto: marcación de la facultad y el programa en texto al pie" : "Incorrecto: marcación inventada para un programa"}</p></div>`);
      p.querySelector(".m").append(el);
      return p;
    };
    const fila = html(`<div style="display:flex;gap:32px;flex-wrap:wrap"></div>`);
    fila.append(pieza(true), pieza(false));
    return fila;
  },
};
