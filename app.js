// ==========================================
//     CONFIGURACIÓN DE PREFIJOS DE COMANDO
// ==========================================
const PREFIJO_ATAQUE = "!a ";   // Cambia a "¡A " si tu bot usa signo invertido
const PREFIJO_CANCION = "!r ";  // Cambia a "¡R " si tu bot usa signo invertido
const PREFIJO_REACCION = "";    // Tal como comentaste, envía solo el nombre de la imagen

// Lista de ataques permitidos (puedes editar, agregar o quitar los que uses en tu client)
const ATAQUES_PERMITIDOS = [
  { nombre: "boost", icono: "🚀", desc: "Acelera las flechas justo antes de llegar arriba." },
  { nombre: "brake", icono: "🛑", desc: "Frena las flechas de golpe antes de los receptores." },
  { nombre: "wave", icono: "🌊", desc: "Las flechas suben acelerando y frenando en ondas." },
  { nombre: "expand", icono: "↔️", desc: "Expande y contrae el ritmo de desplazamiento." },
  { nombre: "boomerang", icono: "🪃", desc: "Las flechas suben, regresan y vuelven a subir." },
  { nombre: "vanish", icono: "👻", desc: "Las flechas desaparecen antes de llegar arriba." },
  { nombre: "flash", icono: "⚡", desc: "Las flechas parpadean rápidamente en pantalla." },
  { nombre: "drunk", icono: "🍺", desc: "Las columnas se tambalean de izquierda a derecha." },
  { nombre: "dizzy", icono: "💫", desc: "Las flechas giran sobre su propio eje mientras suben." },
  { nombre: "confusion", icono: "😵‍💫", desc: "Tanto flechas como receptores giran sin parar." },
  { nombre: "mini", icono: "🔍", desc: "Reduce el tamaño de las flechas a la mitad." },
  { nombre: "tiny", icono: "🔬", desc: "Hace las flechas diminutas y difíciles de leer." },
  { nombre: "flip", icono: "🔀", desc: "Invierte las columnas en espejo (izquierda por derecha)." },
  { nombre: "invert", icono: "🔄", desc: "Intercambia las flechas de los extremos con las del centro." },
  { nombre: "tornado", icono: "🌪️", desc: "Las flechas se cruzan en espiral de lado a lado." },
  { nombre: "tipsy", icono: "🥴", desc: "Los receptores superiores suben y bajan desnivelados." },
  { nombre: "bumpy", icono: "🎢", desc: "Las flechas saltan en profundidad acercándose y alejándose." },
  { nombre: "beat", icono: "💓", desc: "Las flechas dan sacudidas al ritmo de cada golpe." },
  { nombre: "twirl", icono: "🌀", desc: "Las flechas rotan en 3D sobre el eje vertical." },
  { nombre: "roll", icono: "🎡", desc: "Las flechas dan vueltas verticales mientras suben." },
  { nombre: "rise", icono: "⬆️", desc: "Invierte el sentido: las flechas caen de arriba hacia abajo." },
  { nombre: "hidden", icono: "🙈", desc: "Oculta las flechas en la mitad superior de la pantalla." },
  { nombre: "hiddenoffset", icono: "🫥", desc: "Oculta las flechas en una franja intermedia." },
  { nombre: "sudden", icono: "❗", desc: "Las flechas aparecen de golpe cerca de los receptores." },
  { nombre: "suddenoffset", icono: "‼️", desc: "Las flechas aparecen repentinamente a media pantalla." },
  { nombre: "blink", icono: "👁️", desc: "Parpadeo intenso que oculta las flechas por instantes." },
  { nombre: "randomvanish", icono: "🎲", desc: "Las flechas desaparecen y cambian de columna al azar." },
  { nombre: "centered", icono: "🎯", desc: "Coloca los receptores justo en el centro de la pantalla." },
  { nombre: "dark", icono: "🌑", desc: "Oculta por completo los receptores fijos de referencia." },
  { nombre: "hidejudge", icono: "🚫", desc: "Oculta los avisos de juicio (Perfect, Great, Miss)." }
];

const REACCIONES_LISTA = (typeof DATA_REACCIONES !== "undefined") ? DATA_REACCIONES : [];
const CANCIONES_LISTA = (typeof DATA_CANCIONES !== "undefined") ? DATA_CANCIONES : [];

// Contadores en pestañas
document.getElementById("count-ataques").textContent = ATAQUES_PERMITIDOS.length;
document.getElementById("count-reacciones").textContent = REACCIONES_LISTA.length;
document.getElementById("count-canciones").textContent = CANCIONES_LISTA.length;

// Sistema de pestañas
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// Copiar al portapapeles + Toast
let toastTimer;
async function copiarComando(texto) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const input = document.createElement("textarea");
    input.value = texto;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
  }

  const toast = document.getElementById("toast");
  document.getElementById("toast-cmd").textContent = texto;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// Render 1: Ataques
function renderAtaques(filtro = "") {
  const grid = document.getElementById("grid-ataques");
  const q = filtro.toLowerCase().trim();
  const filtrados = ATAQUES_PERMITIDOS.filter(a =>
    a.nombre.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q)
  );

  if (!filtrados.length) {
    grid.innerHTML = `<div class="empty-state">No se encontraron ataques con "${filtro}"</div>`;
    return;
  }

  grid.innerHTML = filtrados.map(a => {
    const cmd = `${PREFIJO_ATAQUE}${a.nombre}`;
    return `
      <div class="card" onclick="copiarComando('${cmd.replace(/'/g, "\\'")}')">
        <div>
          <div class="attack-top">
            <span class="attack-icon">${a.icono}</span>
            <span class="copy-pill">TOCAR PARA COPIAR</span>
          </div>
          <h3>${a.nombre}</h3>
          <p>${a.desc}</p>
        </div>
        <div class="cmd-preview">${cmd}</div>
      </div>
    `;
  }).join("");
}

// Render 2: Reacciones
function renderReacciones(filtro = "") {
  const grid = document.getElementById("grid-reacciones");
  const q = filtro.toLowerCase().trim();
  const filtradas = REACCIONES_LISTA.filter(r => r.nombre.toLowerCase().includes(q));

  if (!filtradas.length) {
    grid.innerHTML = `<div class="empty-state">No hay reacciones disponibles${filtro ? ` para "${filtro}"` : ""}. Ejecuta <code>generar_datos.py</code> para cargarlas.</div>`;
    return;
  }

  grid.innerHTML = filtradas.map(r => {
    const cmd = `${PREFIJO_REACCION}${r.nombre}`;
    return `
      <div class="card react-card" onclick="copiarComando('${cmd.replace(/'/g, "\\'")}')">
        <div class="react-img-wrap">
          <img src="${r.imagen}" alt="${r.nombre}" loading="lazy">
        </div>
        <div class="react-name">${r.nombre}</div>
        <span class="copy-pill" style="margin-top:8px;">Copiar</span>
      </div>
    `;
  }).join("");
}

// Render 3: Canciones
function poblarCanales() {
  const select = document.getElementById("filter-canal");
  const canales = [...new Set(CANCIONES_LISTA.map(c => c.canal))].sort();
  canales.forEach(canal => {
    const opt = document.createElement("option");
    opt.value = canal;
    opt.textContent = canal;
    select.appendChild(opt);
  });
}

function renderCanciones() {
  const list = document.getElementById("list-canciones");
  const q = document.getElementById("search-canciones").value.toLowerCase().trim();
  const canalSel = document.getElementById("filter-canal").value;

  const filtradas = CANCIONES_LISTA.filter(c => {
    const matchCanal = canalSel === "ALL" || c.canal === canalSel;
    const matchTexto = c.nombre.toLowerCase().includes(q) || c.canal.toLowerCase().includes(q);
    return matchCanal && matchTexto;
  });

  if (!filtradas.length) {
    list.innerHTML = `<div class="empty-state">No se encontraron canciones${q ? ` con "${q}"` : ""}.</div>`;
    return;
  }

  // Renderizamos hasta 300 resultados visibles a la vez para mantener fluidez instantánea en móviles
  const limite = filtradas.slice(0, 300);
  list.innerHTML = limite.map(c => {
    const cmd = `${PREFIJO_CANCION}${c.nombre}`;
    return `
      <div class="song-item" onclick="copiarComando('${cmd.replace(/'/g, "\\'")}')">
        <div class="song-info">
          <div class="song-title" title="${c.nombre}">${c.nombre}</div>
          <div class="song-channel">${c.canal}</div>
        </div>
        <span class="song-action">Pedir</span>
      </div>
    `;
  }).join("");

  // ==========================================
//     DETECCIÓN DE DIRECTO Y CHAT EN VIVO
// ==========================================
const CHANNEL_ID = "UCDeMn-kD0eTISO_h9w2FAAg";
let estadoActualVideoId = null;
let estadoActualIsLive = null;

async function sincronizarTransmision() {
  const badge = document.getElementById("live-badge");
  const badgeText = document.getElementById("live-badge-text");
  const statusLabel = document.getElementById("stream-status-label");
  const layout = document.getElementById("stream-layout");
  const chatBox = document.getElementById("chat-box");
  const player = document.getElementById("yt-player");
  const chatFrame = document.getElementById("yt-chat");

  try {
    const res = await fetch("/api/live-status");
    const data = await res.json();

    console.group("📡 [PIU LIVE DEBUG] Estado de transmisión");
    console.log("¿Está en vivo?:", data.isLive);
    console.log("Video ID detectado:", data.videoId);
    console.log("Detalle técnico de Vercel:", data.debug);
    console.groupEnd();


    // Evitar recargar iframes si el estado y el video no cambiaron
    if (data.videoId === estadoActualVideoId && data.isLive === estadoActualIsLive) {
      return;
    }
    estadoActualVideoId = data.videoId;
    estadoActualIsLive = data.isLive;

    if (data.isLive && data.videoId) {
      // MODO EN VIVO: Reproductor + Chat en vivo
      badge.classList.remove("offline");
      badgeText.textContent = "EN VIVO AHORA";
      statusLabel.textContent = "🔴 Transmitiendo en directo — ¡Manda tus ataques!";
      layout.classList.remove("offline-mode");
      chatBox.classList.remove("hidden");

      player.src = `https://www.youtube.com/embed/${data.videoId}?autoplay=1&mute=1`;

      // YouTube exige el parámetro embed_domain exactamente igual al dominio de Vercel
      const dominioActual = window.location.hostname;
      chatFrame.src = `https://www.youtube.com/live_chat?v=${data.videoId}&embed_domain=${dominioActual}`;
    } else {
      // MODO OFFLINE: Última transmisión / playlist de subidas del canal
      badge.classList.add("offline");
      badgeText.textContent = "OFFLINE • ÚLTIMA TRANSMISIÓN";
      statusLabel.textContent = "📼 Fuera de línea — Revive la última transmisión";
      layout.classList.add("offline-mode");
      chatBox.classList.add("hidden");
      chatFrame.src = "";

      if (data.videoId) {
        player.src = `https://www.youtube.com/embed/${data.videoId}`;
      } else {
        // Respaldo automático: lista de videos recientes del canal (UU + ID sin UC)
        const uploadsPlaylist = "UU" + CHANNEL_ID.slice(2);
        player.src = `https://www.youtube.com/embed/videoseries?list=${uploadsPlaylist}`;
      }
    }
  } catch (err) {
    // Si se abre localmente sin Vercel, carga el embed directo del canal
    badge.classList.add("offline");
    badgeText.textContent = "CANAL DE YOUTUBE";
    statusLabel.textContent = "📺 Transmisiones de Pump It Up";
    player.src = `https://www.youtube.com/embed/live_stream?channel=${CHANNEL_ID}`;
  }
}

sincronizarTransmision();
setInterval(sincronizarTransmision, 60000);

}

// Eventos de búsqueda
document.getElementById("search-ataques").addEventListener("input", e => renderAtaques(e.target.value));
document.getElementById("search-reacciones").addEventListener("input", e => renderReacciones(e.target.value));
document.getElementById("search-canciones").addEventListener("input", renderCanciones);
document.getElementById("filter-canal").addEventListener("change", renderCanciones);

// Inicializar
renderAtaques();
renderReacciones();
poblarCanales();
renderCanciones();