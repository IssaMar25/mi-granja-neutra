// Visitantes: personajes que llegan a la granja cada cierto tiempo con un pedido.
// Usa variables y funciones de game.js (dinero, inventarioCosechas, SEMILLAS, abrirPanel, etc.).

const RUTA_NPCS = "assets/npcs/";

// Catálogo de personajes. "pool" son las cosechas que puede pedir.
// Los místicos usan por ahora las cosechas normales: las semillas místicas aún no existen.
const PERSONAJES = [
    { nombre: "Gilberto el Granjero", ruta: "normales/granjero.png", mistico: false, pool: ["semilla_basica", "semilla_rapida"], frase: "Necesito unas buenas cosechas para la feria." },
    { nombre: "Trulk el Troll", ruta: "normales/troll.png", mistico: false, pool: ["semilla_maiz", "semilla_lenta"], frase: "¡Hmph! Dame algo de comer, que tengo hambre." },
    { nombre: "Otto el Tabernero", ruta: "normales/tabernero.png", mistico: false, pool: ["semilla_rapida", "semilla_basica"], frase: "La taberna necesita provisiones para esta noche." },
    { nombre: "Lucía la Mesera", ruta: "normales/mesera.png", mistico: false, pool: ["semilla_lenta", "semilla_rapida"], frase: "Los clientes piden fruta fresca hoy." },
    { nombre: "Barbanegra el Pirata", ruta: "normales/pirata.png", mistico: false, pool: ["semilla_maiz", "semilla_lenta"], frase: "¡Arr! Un buen cargamento para el barco." },
    { nombre: "Samuel el Comerciante", ruta: "normales/comerciante.png", mistico: false, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "Compro lo que sea, pagando bien." },
    { nombre: "Tomi, el niño de las flores", ruta: "normales/nino_corona.png", mistico: false, pool: ["semilla_basica"], frase: "¿Me das zanahorias para mi conejo?" },
    { nombre: "Hierro el Herrero", ruta: "normales/herrero.png", mistico: false, pool: ["semilla_maiz"], frase: "El maíz me da fuerza para la forja." },

    { nombre: "Merlín el Mago", ruta: "misticos/mago.png", mistico: true, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "Mis hechizos necesitan ingredientes del bosque." },
    { nombre: "Lirien el Hada", ruta: "misticos/hada.png", mistico: true, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "¡Las flores del bosque me alegran el día!" },
    { nombre: "Runa el Guardián", ruta: "misticos/guardian_runas.png", mistico: true, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "Las runas piden una ofrenda de la tierra." },
    { nombre: "Brisa la Bruja", ruta: "misticos/bruja.png", mistico: true, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "Mi poción burbujea. Dame ingredientes frescos." },
    { nombre: "Chispo el Duende", ruta: "misticos/duende.png", mistico: true, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "¡Ilumina mi camino con algo bueno!" },
    { nombre: "Flora la Jardinera", ruta: "misticos/jardinera.png", mistico: true, pool: ["semilla_basica", "semilla_rapida", "semilla_lenta", "semilla_maiz"], frase: "Mis plantas mágicas necesitan cuidado." }
];

const MAX_VISITANTES = 3;
const TIEMPO_ESPERA_MS = 120000;          // cuánto espera el visitante antes de irse
const PROB_MISTICO = 0.25;                // probabilidad de que llegue un místico
const SLOTS_LLEGADA = [                   // puntos fijos donde aparecen (a la derecha de la granja)
    { left: "88%", top: "46%" },
    { left: "88%", top: "66%" },
    { left: "88%", top: "84%" }
];

let visitantes = []; // { id, personaje, item, cantidad, recompensa, expira, slot, el, barra }
let ultimaLlegada = 0;

const contenedorVisitantes = document.getElementById("npcs-visitantes");

function intervaloLlegada() {
    // Cada nivel llegan visitantes un poco más seguido (mínimo 20 s)
    return Math.max(20000, 40000 - (nivel - 1) * 3000);
}

function nuevoVisitante() {
    const slot = SLOTS_LLEGADA.findIndex((_, i) => !visitantes.some(v => v.slot === i));
    if (slot === -1) return;

    const esMistico = Math.random() < PROB_MISTICO;
    const grupo = PERSONAJES.filter(p => p.mistico === esMistico);
    const personaje = grupo[Math.floor(Math.random() * grupo.length)];
    const item = personaje.pool[Math.floor(Math.random() * personaje.pool.length)];
    const cantidad = 1 + Math.floor(Math.random() * 3);
    const recompensa = Math.round(SEMILLAS[item].ganancia * cantidad * (esMistico ? 3 : 1.6));

    const v = { id: `${Date.now()}-${Math.random()}`, personaje, item, cantidad, recompensa,
                expira: Date.now() + TIEMPO_ESPERA_MS, slot };
    crearElemento(v);
    visitantes.push(v);
}

function crearElemento(v) {
    const el = document.createElement("div");
    el.className = "visitante" + (v.personaje.mistico ? " mistico" : "");
    el.style.left = SLOTS_LLEGADA[v.slot].left;
    el.style.top = SLOTS_LLEGADA[v.slot].top;
    el.innerHTML = `
        <div class="burbuja">${v.cantidad}× ${SEMILLAS[v.item].cosecha}</div>
        <img src="${RUTA_NPCS + v.personaje.ruta}" alt="${v.personaje.nombre}">
        <div class="barra-tiempo"><div></div></div>`;
    el.addEventListener("click", () => alternarGlobito(v));
    contenedorVisitantes.appendChild(el);
    v.el = el;
    v.globito = null;
    v.barra = el.querySelector(".barra-tiempo div");
}

function quitarVisitante(v) {
    if (v.el) v.el.remove();
    visitantes = visitantes.filter(x => x.id !== v.id);
}

// Globito de diálogo encima del visitante (un clic lo abre, otro lo cierra)
function alternarGlobito(v) {
    if (v.globito) {
        cerrarGlobito(v);
        return;
    }
    visitantes.forEach(otro => { if (otro !== v) cerrarGlobito(otro); });
    abrirGlobito(v);
}

function cerrarGlobito(v) {
    if (v.globito) v.globito.remove();
    v.globito = null;
    if (v.el) v.el.classList.remove("abierto");
}

function abrirGlobito(v) {
    const tiene = (inventarioCosechas[v.item] || 0) >= v.cantidad;
    const g = document.createElement("div");
    g.className = "globito";
    g.innerHTML = `
        <p class="frase">"${v.personaje.frase}"</p>
        <p>Pide: ${v.cantidad}× ${SEMILLAS[v.item].cosecha} (Tienes: ${inventarioCosechas[v.item] || 0})</p>
        <p>Recompensa: ${v.recompensa}💰 y 30 XP</p>
        <button class="btn-entregar" ${tiene ? "" : "disabled"}>${tiene ? "Entregar" : "Faltan cosechas"}</button>
        <button class="btn-despedir">Despedir</button>`;
    // Los clics dentro del globito no deben cerrarlo
    g.addEventListener("click", e => e.stopPropagation());
    const btnEntregar = g.querySelector(".btn-entregar");
    if (btnEntregar) btnEntregar.addEventListener("click", () => entregar(v));
    g.querySelector(".btn-despedir").addEventListener("click", () => quitarVisitante(v));
    v.el.appendChild(g);
    v.globito = g;
    v.el.classList.add("abierto");
}

function entregar(v) {
    if ((inventarioCosechas[v.item] || 0) < v.cantidad) return;
    inventarioCosechas[v.item] -= v.cantidad;
    if (inventarioCosechas[v.item] === 0) delete inventarioCosechas[v.item];

    dinero += v.recompensa;
    quitarVisitante(v);
    ganarXP(30);
    actualizarHUD(); guardarPartida();
}

// Panel 📜: lista de visitantes actuales (sólo lectura)
function abrirMisiones() {
    if (visitantes.length === 0) {
        abrirPanel("Visitantes", "<p>Por ahora no hay nadie en la granja. Vuelve en un momento.</p>");
        return;
    }
    let html = "<p>Haz clic en un visitante de la granja para ver su pedido:</p>";
    visitantes.forEach(v => {
        html += `<p>• ${v.personaje.nombre}: ${v.cantidad}× ${SEMILLAS[v.item].cosecha}</p>`;
    });
    abrirPanel("Visitantes", html);
}

function tickVisitantes() {
    const ahora = Date.now();
    // Quitar a los que ya se fueron y actualizar la barra de tiempo
    [...visitantes].forEach(v => {
        if (ahora >= v.expira) {
            quitarVisitante(v);
        } else {
            v.barra.style.width = ((v.expira - ahora) / TIEMPO_ESPERA_MS * 100) + "%";
        }
    });
    // Llegada de un nuevo visitante
    if (visitantes.length < MAX_VISITANTES && ahora - ultimaLlegada >= intervaloLlegada()) {
        nuevoVisitante();
        ultimaLlegada = ahora;
    }
}

document.getElementById("menu-misiones").addEventListener("click", abrirMisiones);
setInterval(tickVisitantes, 1000);
