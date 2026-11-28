// Cliente mínimo de obs-websocket 5 (incluido en OBS Studio 28 o posterior: Herramientas → Ajustes del servidor
// WebSocket). Sirve para cambiar de escena y mostrar u ocultar fuentes desde el panel de control.
//
//   const obs = await conectarObs("ws://127.0.0.1:4455", "contraseña");
//   const { scenes, currentProgramSceneName } = await obs.pedir("GetSceneList");
//   await obs.pedir("SetCurrentProgramScene", { sceneName: "En vivo" });
//   obs.al("CurrentProgramSceneChanged", (d) => ...);
//
// La conexión es local (la computadora donde corre OBS). La contraseña solo viaja como respuesta al reto del
// servidor (SHA-256), nunca en claro.

async function sha256b64(texto) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return btoa(String.fromCharCode(...new Uint8Array(h)));
}

export function conectarObs(url = "ws://127.0.0.1:4455", contrasena = "") {
  return new Promise((listo, fallo) => {
    const ws = new WebSocket(url);
    const pendientes = new Map();
    const oyentes = new Map();
    let n = 0;
    const api = {
      pedir(requestType, requestData = {}) {
        const requestId = `r${++n}`;
        ws.send(JSON.stringify({ op: 6, d: { requestType, requestId, requestData } }));
        return new Promise((ok, mal) => pendientes.set(requestId, { ok, mal }));
      },
      al(evento, fn) { oyentes.set(evento, [...(oyentes.get(evento) || []), fn]); },
      cerrar() { ws.close(); },
      get abierto() { return ws.readyState === WebSocket.OPEN; },
    };
    ws.onerror = () => fallo(new Error("No se pudo conectar con OBS (¿servidor WebSocket activo?)"));
    ws.onclose = (e) => { if (e.code === 4009) fallo(new Error("Contraseña incorrecta")); for (const fn of oyentes.get("cerrado") || []) fn(e); };
    ws.onmessage = async (m) => {
      const { op, d } = JSON.parse(m.data);
      if (op === 0) { // Hello: identificarse (con autenticación si el servidor la pide)
        const identify = { rpcVersion: 1, eventSubscriptions: 4 | 1 }; // Scenes + General
        if (d.authentication) {
          const secreto = await sha256b64(contrasena + d.authentication.salt);
          identify.authentication = await sha256b64(secreto + d.authentication.challenge);
        }
        ws.send(JSON.stringify({ op: 1, d: identify }));
      } else if (op === 2) listo(api); // Identified
      else if (op === 5) for (const fn of oyentes.get(d.eventType) || []) fn(d.eventData || {}); // Event
      else if (op === 7) { // RequestResponse
        const p = pendientes.get(d.requestId);
        if (!p) return;
        pendientes.delete(d.requestId);
        d.requestStatus?.result ? p.ok(d.responseData || {}) : p.mal(new Error(d.requestStatus?.comment || "Error de OBS"));
      }
    };
  });
}
