# Transmisión en OBS

Escenas de 1920 × 1080 con la marca U. Distrital para OBS Studio, en tres estilos (serio, glitch y glitch claro).
Cada escena es una página web que OBS muestra como **fuente de navegador**. Catálogo con vistas previas y URLs para
copiar: [`index.html`](index.html) (publicado en https://juferoga.github.io/ud-manual-marca/transmision/).

| Escena | Tipo | Qué es |
|---|---|---|
| `inicio` | completa | «Empezamos en mm:ss» con el título del evento y el retrato del Sabio (glitch) |
| `pausa` | completa | «Volvemos en un momento» con cuenta regresiva y el recorrido de Caldas |
| `cierre` | completa | Gracias, con la versión estándar de la marca |
| `marco` | superpuesta | Marca arriba a la izquierda y etiqueta «EN VIVO» |
| `credito` | superpuesta | Nombre y cargo en el tercio inferior |
| `presentador` | superpuesta | Huecos transparentes para la pantalla y la cámara, con el título abajo |
| `cintillo` | superpuesta | Mensajes que desfilan abajo |
| `pregunta` | superpuesta | Pregunta del público en una tarjeta abajo (se maneja desde el panel) |
| [`../hipsometro/`](../hipsometro/index.html) | completa | El hipsómetro de Caldas (`?estilo=glitch&recorrido=1`): para charlas de divulgación |

URL: `escena.html?escena=inicio&estilo=glitch&titulo=...`. Otros parámetros: `antetitulo`, `subtitulo`, `pie`,
`nombre`, `cargo`, `color` (recuadro del nombre: `%23E4032E`, `%23000000`, `%231291C0`, `%2300A859`, `%237F0087`,
`%23FFDF05`), `mensajes` (separados por `|`), `cuenta` (minutos) u `hora` (`18:30`), `retrato`, `marca`
(`marcacion` o `estandar`), `envivo=0`.

## Montaje en OBS

1. **Fuentes → + → Navegador**. URL de la escena, ancho 1920, alto 1080. Marcar *Actualizar el navegador cuando la
   escena se active*. Las superpuestas tienen fondo transparente: van encima de la cámara o de la captura.
2. Escenas sugeridas:
   - **Inicio**: `inicio` (con `cuenta=10` o `hora=18:00`).
   - **En vivo**: cámara a pantalla completa + `marco` + `credito` + `cintillo`.
   - **Presentación**: captura de pantalla en x 500, y 150, 1350 × 760 y cámara en x 70, y 560, 380 × 214, **debajo**
     de `presentador`.
   - **Pausa**: `pausa`. **Cierre**: `cierre`.
3. **Panel de control**: *Docks → Docks de navegador personalizados*, nombre «Control UD», URL de
   [`control.html`](control.html). Desde ahí se cambian en vivo el crédito (mostrar u ocultar), los títulos, la cuenta
   regresiva, el cintillo y el estilo de todas las escenas.
4. El crédito entra cada vez que la fuente se hace visible (el ojo de OBS) o con **Mostrar** en el panel, y sale sin
   animación, como pide la guía. La pregunta del público funciona igual: se pegan en la cola del panel y se pasan una a
   una.
5. **Control de OBS desde el panel**: en OBS, *Herramientas → Ajustes del servidor WebSocket* (OBS 28 o posterior),
   activar el servidor y copiar la contraseña; en el panel, **Conectar con OBS**. Aparecen las escenas como botones.
6. **Atajos** (con el panel enfocado): `1`–`9` escena de OBS, `C` mostrar crédito, `X` ocultarlo, `P` siguiente pregunta,
   `Q` quitarla, `R` iniciar la cuenta regresiva. Con OBS en primer plano: *Ajustes → Atajos de teclado* de OBS para
   mostrar u ocultar cada fuente y cambiar de escena; el crédito y la pregunta entran solos al hacerse visibles.

El panel habla con las escenas por `BroadcastChannel` y `localStorage` del mismo sitio. En OBS los docks y las fuentes
de navegador comparten el navegador interno, así que debería funcionar directo; si en su versión de OBS no llega, los
mismos valores se pueden fijar en la URL de cada fuente. También funciona en un navegador normal: el panel en una
pestaña y las escenas en otras.

## Reglas de la guía que ya cumplen

- La marca va arriba a la izquierda durante toda la transmisión, sin efectos, con márgenes de al menos 70 px.
- Créditos en el tercio inferior: nombre en un recuadro de color con texto blanco o negro, arriba y ligeramente
  superpuesto al recuadro del cargo, que es blanco con texto negro; entrada progresiva y sin animación de salida.
- Con aliados externos se siguen las reglas de cobranding de la guía (la escena `marco` no las resuelve sola).
- Todo video publicado en los canales oficiales cierra con la **cortinilla institucional**, que entrega el Grupo de
  Comunicaciones; la escena `cierre` es para la transmisión en vivo, no la reemplaza.

El estilo glitch usa la identidad complementaria del Sabio Caldas: para eventos, charlas y divulgación. Para actos
protocolarios, el estilo serio.
