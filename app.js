// ==========================================
//     CONFIGURACIÓN DE PREFIJOS DE COMANDO
// ==========================================
const PREFIJO_ATAQUE = "!a ";   // Cambia a "¡A " si tu bot usa signo invertido
const PREFIJO_CANCION = "!r ";  // Cambia a "¡R " si tu bot usa signo invertido
const PREFIJO_REACCION = "";    // Tal como comentaste, envía solo el nombre de la imagen

// Lista de ataques permitidos (puedes editar, agregar o quitar los que uses en tu client)
const ATAQUES_PERMITIDOS = [
  { nombre: "Reverse", icono: "🔄", desc: "Invierte la dirección de las flechas de abajo hacia arriba." },
  { nombre: "Random", icono: "🎲", desc: "Desordena los pasos de la canción aleatoriamente." },
  { nombre: "Vanish", icono: "👻", desc: "Las flechas desaparecen antes de llegar a los receptores." },
  { nombre: "Appear", icono: "✨", desc: "Las flechas aparecen de golpe casi al llegar arriba." },
  { nombre: "Flash", icono: "⚡", desc: "Las flechas parpadean rápidamente en pantalla." },
  { nombre: "Freedom", icono: "🌀", desc: "Oculta los receptores superiores de referencia." },
  { nombre: "Snake", icono: "🐍", desc: "Las flechas se mueven haciendo ondas de lado a lado." },
  { nombre: "Accel", icono: "🚀", desc: "Acelera las flechas justo antes de pisarlas." },
  { nombre: "Decel", icono: "🐢", desc: "Frena las flechas de golpe antes de llegar." },
  { nombre: "Drop", icono: "⬇️", desc: "Cambia la caída a modo invertido." },
  { nombre: "UnderAttack", icono: "💥", desc: "Activa un combo caótico de modificadores." },
  { nombre: "BGAOff", icono: "🌑", desc: "Apaga el video de fondo (o lo enciende si estaba apagado)." }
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