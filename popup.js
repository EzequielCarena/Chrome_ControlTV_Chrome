const ipInput = document.getElementById("ipLast");
const btnConnect = document.getElementById("btnConnect");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");

let ws = null;
let currentIp = "";

// Lista de IDs posibles por app (el programa prueba el primero y si no, podés ver los reales en consola)
const APP_MAP = {
  KEY_NETFLIX: { ids: ["3201907018807", "11101200001"], type: "DEEP_LINK" },
  KEY_PRIME: { ids: ["3201910019365", "3201512006785"], type: "DEEP_LINK" },
  KEY_WEB: { ids: ["org.tizen.browser"], type: "NATIVE_LAUNCH" },
};

function setStatus(connected, text) {
  statusDot.classList.toggle("connected", connected);
  statusText.textContent = text;
}

chrome.storage.local.get(["lastOctet", "tvToken"], (data) => {
  ipInput.value = data.lastOctet || "62";
  connectToTV(data.tvToken || "");
});

btnConnect.addEventListener("click", () => {
  const octet = ipInput.value.trim();
  if (!octet || octet < 1 || octet > 254) {
    setStatus(false, "Número de IP inválido (1-254)");
    return;
  }
  chrome.storage.local.set({ lastOctet: octet }, () => {
    chrome.storage.local.get(["tvToken"], (data) => {
      connectToTV(data.tvToken || "");
    });
  });
});

function connectToTV(token) {
  if (ws) {
    ws.close();
    ws = null;
  }

  const octet = ipInput.value.trim();
  currentIp = `192.168.0.${octet}`;
  const appName = btoa("ChromeControlTV");
  const tokenParam = token ? `&token=${token}` : "";
  const url = `wss://${currentIp}:8002/api/v2/channels/samsung.remote.control?name=${appName}${tokenParam}`;

  setStatus(false, `Conectando a ${currentIp}...`);

  try {
    ws = new WebSocket(url);

    ws.onopen = () => {
      setStatus(true, `Conectado a ${currentIp}`);
      // Pedimos la lista de apps instaladas para ver sus IDs reales en la consola
      ws.send(
        JSON.stringify({
          method: "ms.channel.emit",
          params: {
            event: "ed.installedApp.get",
            to: "host",
          },
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.event === "ms.channel.connect" && msg.data && msg.data.token) {
          chrome.storage.local.set({ tvToken: msg.data.token });
          setStatus(true, `Vinculado con ${currentIp}`);
        }
        // Muestra la lista de apps reales de tu TV en la consola
        if (msg.event === "ed.installedApp.get" && msg.data && msg.data.data) {
          console.log("=== APPS INSTALADAS EN TU TV ===");
          msg.data.data.forEach((app) => {
            console.log(`${app.name} -> appId: "${app.appId}"`);
          });
        }
      } catch (e) {
        // Ignorar mensajes no JSON
      }
    };

    ws.onerror = () => {
      setStatus(false, "Error SSL o TV apagada");
    };

    ws.onclose = () => {
      setStatus(false, "Desconectado");
    };
  } catch (e) {
    setStatus(false, "No se pudo abrir conexión");
  }
}

function sendAppLaunch(appId, actionType) {
  // 1) Intento por WebSocket con metaTag
  ws.send(
    JSON.stringify({
      method: "ms.channel.emit",
      params: {
        event: "ed.apps.launch",
        to: "host",
        data: {
          action_type: actionType,
          appId: appId,
          metaTag: "",
        },
      },
    })
  );

  // 2) Respaldo por API HTTP REST de Samsung (puerto 8001)
  fetch(`http://${currentIp}:8001/api/v2/applications/${appId}`, {
    method: "POST",
  }).catch(() => {});
}

function sendKey(key) {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    setStatus(false, "No conectado. Tocá OK.");
    return;
  }

  if (APP_MAP[key]) {
    const { ids, type } = APP_MAP[key];
    ids.forEach((id) => sendAppLaunch(id, type));
    return;
  }

  ws.send(
    JSON.stringify({
      method: "ms.remote.control",
      params: {
        Cmd: "Click",
        DataOfCmd: key,
        Option: "false",
        TypeOfRemote: "SendRemoteKey",
      },
    })
  );
}

document.querySelectorAll("button[data-key]").forEach((btn) => {
  btn.addEventListener("click", () => {
    sendKey(btn.getAttribute("data-key"));
  });
});

const tvTextInput = document.getElementById("tvText");
const btnSendText = document.getElementById("btnSendText");

function sendTextToTV() {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    setStatus(false, "No conectado. Tocá OK.");
    return;
  }

  const text = tvTextInput.value;
  if (!text) return;

  // Codifica el texto a Base64 soportando acentos y eñes
  const base64Text = btoa(unescape(encodeURIComponent(text)));

  // 1) Envía el texto al cuadro que esté abierto en la TV
  ws.send(
    JSON.stringify({
      method: "ms.remote.control",
      params: {
        Cmd: base64Text,
        DataOfCmd: "base64",
        TypeOfRemote: "SendInputString",
      },
    })
  );

  // 2) Envía Enter para confirmar/buscar en la TV
  setTimeout(() => {
    sendKey("KEY_ENTER");
  }, 200);

  // Limpia el campo de la extensión
  tvTextInput.value = "";
}

btnSendText.addEventListener("click", sendTextToTV);

tvTextInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    sendTextToTV();
  }
});