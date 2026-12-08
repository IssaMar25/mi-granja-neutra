 const SEMILLAS = {
    semilla_basica: { nombre: "Básica", coste: 10, tiempo: 10000, ganancia: 25, xp: 10, emoji: "🌱", cosecha: "🥕" },
    semilla_rapida: { nombre: "Rápida", coste: 20, tiempo: 5000, ganancia: 40, xp: 15, emoji: "🌿", cosecha: "🥬" },
    semilla_lenta: { nombre: "Lenta", coste: 50, tiempo: 30000, ganancia: 100, xp: 30, emoji: "🌳", cosecha: "🍎" },
    semilla_maiz: { nombre: "Maíz", coste: 100, tiempo: 45000, ganancia: 200, xp: 50, emoji: "🌽", cosecha: "🌽" }
};

let dinero = 500; // Empezamos con más para probar
let nivel = 1;
let xp = 0;
let xpMax = 150;
let energia = 100;
let energiaMax = 100;
let parcelas = [];
let inventarioSemillas = { semilla_basica: 5, semilla_rapida: 0, semilla_lenta: 0, semilla_maiz: 0 };
let inventarioCosechas = {};
let semillaSeleccionada = "semilla_basica";
// Desplazamiento de cada edificio (px) respecto a su lugar por defecto
// Edificios y árboles: desplazamiento (px) respecto a su lugar por defecto
const POSICIONES_INICIALES = {
    // Edificios: desplazamiento (px) respecto a su lugar por defecto
    mercado: { dx: 0, dy: 0 }, casa: { dx: 0, dy: 0 },
    // Árboles: posición (px) dentro de la zona central; null = aún sin colocar
    arbol1: { dx: null, dy: null }, arbol2: { dx: null, dy: null }, arbol3: { dx: null, dy: null }
};

// Árboles: siempre visibles, pero bloqueados (con candado y fijos arriba) hasta su nivel
const MAX_NIVEL = 20;
const ARBOLES = [
    { id: "arbol1", tier: 1, nivel: 1 },   // desbloqueado desde el nivel 1
    { id: "arbol2", tier: 2, nivel: 6 },   // se desbloquea en el nivel 6
    { id: "arbol3", tier: 3, nivel: 20 }   // se desbloquea en el nivel 20
];

let posicionesEdificios = JSON.parse(JSON.stringify(POSICIONES_INICIALES));

const granjaDiv = document.getElementById("granja");
const dineroSpan = document.getElementById("dinero");
const nivelSpan = document.getElementById("nivel");
const xpSpan = document.getElementById("xp");
const xpMaxSpan = document.getElementById("xp-max");
const energiaSpan = document.getElementById("energia");
const energiaMaxSpan = document.getElementById("energia-max");

// Inicializar parcelas (7x7, con las primeras 9 desbloqueadas)
function initParcelas() {
    parcelas = [];
    for (let i = 0; i < 49; i++) {
        let bloqueada = i >= 9;
        parcelas.push({ estado: "vacia", tiempoFin: 0, tipo: null, bloqueada: bloqueada });
    }
}

function renderGranja() {
    granjaDiv.innerHTML = "";
    parcelas.forEach((p, index) => {
        const div = document.createElement("div");
        div.classList.add("parcela");
        
        if (p.bloqueada) {
            div.classList.add("bloqueada");
            div.textContent = "🔒";
        } else {
            if (p.estado === "creciendo") div.classList.add("creciendo");
            if (p.estado === "lista") div.classList.add("lista");
            
            if (p.estado === "sembrada") {
                div.classList.add("sembrada");
                div.title = "Necesita agua: usa la regadera 💧";
                div.textContent = SEMILLAS[p.tipo].emoji;
            }
            else if (p.estado === "creciendo") div.textContent = SEMILLAS[p.tipo].emoji;
            else if (p.estado === "lista") div.textContent = SEMILLAS[p.tipo].cosecha;
        }
        
        div.addEventListener("click", () => clickParcela(index));
        granjaDiv.appendChild(div);
    });
}

function renderHotbar() {
    document.body.classList.toggle("modo-mano", semillaSeleccionada === "mano");
    Object.keys(SEMILLAS).forEach(tipo => {
        const cantSpan = document.getElementById(`cant-${tipo}`);
        if (cantSpan) cantSpan.textContent = inventarioSemillas[tipo] || 0;
    });
    document.querySelectorAll(".slot").forEach(slot => {
        if (slot.dataset.tipo === semillaSeleccionada) slot.classList.add("selected");
        else slot.classList.remove("selected");
    });
}

function actualizarHUD() {
    dineroSpan.textContent = dinero;
    nivelSpan.textContent = nivel;
    xpSpan.textContent = xp;
    xpMaxSpan.textContent = xpMax;
    energiaSpan.textContent = energia;
    energiaMaxSpan.textContent = energiaMax;
    
    document.getElementById("btnComprarBasica").disabled = dinero < SEMILLAS.semilla_basica.coste;
    document.getElementById("btnComprarRapida").disabled = dinero < SEMILLAS.semilla_rapida.coste;
    document.getElementById("btnComprarLenta").disabled = dinero < SEMILLAS.semilla_lenta.coste;
    document.getElementById("btnComprarMaiz").disabled = dinero < SEMILLAS.semilla_maiz.coste;
}

function ganarXP(cantidad) {
    if (nivel >= MAX_NIVEL) { xp = xpMax; actualizarHUD(); return; }
    xp += cantidad;
    if (xp >= xpMax) {
        xp -= xpMax;
        nivel++;
        xpMax = Math.round(150 * Math.pow(nivel, 2.4));
        energia = energiaMax;
        alert(`¡Subiste al nivel ${nivel}!`);
        renderArboles();
    }
    actualizarHUD();
}

function clickParcela(index) {
    const herramienta = semillaSeleccionada;
    if (herramienta === "mano") return; // la mano mueve edificios, no toca parcelas
    const p = parcelas[index];
    
    if (p.bloqueada) {
        if (dinero >= 500) {
            if (confirm("¿Desbloquear esta parcela por 500💰?")) {
                dinero -= 500;
                p.bloqueada = false;
                renderGranja(); actualizarHUD(); guardarPartida();
            }
        } else {
            alert("No tienes suficiente dinero.");
        }
        return;
    }

    // 1) Sembrar: con una semilla seleccionada sobre una parcela vacía
    if (p.estado === "vacia") {
        if (!SEMILLAS[herramienta]) return; // regadera y cesta no siembran
        if (inventarioSemillas[herramienta] > 0 && energia >= 10) {
            inventarioSemillas[herramienta]--;
            energia -= 10;
            p.estado = "sembrada"; // aún no crece: necesita agua
            p.tipo = herramienta;
            p.tiempoFin = 0;
            renderGranja(); renderHotbar(); actualizarHUD(); guardarPartida();
        } else {
            alert("No tienes semillas o energía suficiente.");
        }
    }
    // 2) Regar: con la regadera sobre una semilla sembrada; ahí empieza a crecer
    else if (p.estado === "sembrada") {
        if (herramienta !== "regadera") return;
        p.estado = "creciendo";
        p.tiempoFin = Date.now() + SEMILLAS[p.tipo].tiempo;
        renderGranja(); guardarPartida();
    }
    // 3) Cosechar: con la cesta sobre una planta lista
    else if (p.estado === "lista") {
        if (herramienta !== "cesta") return;
        const tipoCosecha = p.tipo;
        if (!inventarioCosechas[tipoCosecha]) inventarioCosechas[tipoCosecha] = 0;
        inventarioCosechas[tipoCosecha]++;

        p.estado = "vacia";
        p.tipo = null;
        renderGranja(); actualizarHUD(); guardarPartida();
    }
}

function tick() {
    let cambios = false;
    parcelas.forEach((p) => {
        if (!p.bloqueada && p.estado === "creciendo" && Date.now() >= p.tiempoFin) {
            p.estado = "lista";
            cambios = true;
        }
    });
    if (cambios) { renderGranja(); guardarPartida(); }
}

// --- SISTEMA DE PANELES (MERCADO Y MISIONES) ---
const MERCADO_SLOTS = 8; // cuadros de arriba en image_9.png

function abrirPanel(titulo, contenidoHTML, esMercado = false) {
    const panel = document.getElementById("panel-derecho");
    const tituloEl = document.getElementById("titulo-panel");
    const contenidoEl = document.getElementById("contenido-panel");
    const btnCerrar = document.getElementById("btnCerrarPanel");

    tituloEl.textContent = titulo;
    contenidoEl.innerHTML = contenidoHTML;
    // El mercado usa los cuadros del PNG; las misiones usan el texto
    contenidoEl.classList.toggle("oculto", esMercado);
    document.getElementById("mercado-slots").classList.toggle("oculto", !esMercado);
    document.getElementById("pedidos-slots").classList.toggle("oculto", !esMercado);
    btnCerrar.classList.remove("oculto");

    // Mostrar la ventana centrada
    panel.classList.add("abierto");
}

// Precio fijo por cosecha (antes cambiaba cada vez que se abría el mercado)
function precioVenta(tipo) {
    return SEMILLAS[tipo].ganancia;
}

function renderMercado() {
    const cont = document.getElementById("mercado-slots");
    const tipos = Object.keys(inventarioCosechas);
    cont.innerHTML = "";
    for (let i = 0; i < MERCADO_SLOTS; i++) {
        const btn = document.createElement("button");
        btn.className = "slot-mercado";
        const tipo = tipos[i];
        if (tipo) {
            const precio = precioVenta(tipo);
            btn.innerHTML = `<span>${SEMILLAS[tipo].cosecha}</span><small>x${inventarioCosechas[tipo]}</small>`;
            btn.title = `Vender 1 por ${precio}💰`;
            btn.addEventListener("click", () => vender(tipo, precio));
        } else {
            btn.disabled = true;
        }
        cont.appendChild(btn);
    }
}

function abrirMercado() {
    abrirPanel("Mercado", "", true);
    renderMercado();
}

function cerrarPanel() {
    document.getElementById("panel-derecho").classList.remove("abierto");
    document.getElementById("contenido-panel").classList.remove("oculto");
    document.getElementById("mercado-slots").classList.add("oculto");
    document.getElementById("pedidos-slots").classList.add("oculto");
    document.getElementById("contenido-panel").innerHTML = "<p>Bienvenido. Selecciona una opción.</p>";
    document.getElementById("titulo-panel").textContent = "Panel";
    document.getElementById("btnCerrarPanel").classList.add("oculto");
}

function vender(tipo, precio) {
    if (inventarioCosechas[tipo] > 0) {
        inventarioCosechas[tipo]--;
        dinero += precio;
        if (inventarioCosechas[tipo] === 0) delete inventarioCosechas[tipo];
        actualizarHUD(); guardarPartida(); abrirMercado();
    }
}

function guardarPartida() {
    const estado = { version: 2, dinero, nivel, xp, xpMax, energia, energiaMax, parcelas, inventarioSemillas, inventarioCosechas, semillaSeleccionada, posicionesEdificios };
    localStorage.setItem("miGranjaNeutra", JSON.stringify(estado));
}

// Crea los árboles en la zona central. Los bloqueados van fijos en la fila superior.
function renderArboles() {
    const zona = document.getElementById("zona-central");
    ARBOLES.forEach((a, i) => {
        let el = zona.querySelector(`[data-mover="${a.id}"]`);
        if (!el) {
            el = document.createElement("button");
            el.className = `arbol arbol-t${a.tier}`;
            el.dataset.mover = a.id;
            const img = document.createElement("img");
            img.src = `assets/arboles/tier${a.tier}.png`;
            img.alt = `Árbol tier ${a.tier}`;
            img.onerror = () => { el.classList.add("sin-imagen"); img.remove(); };
            el.appendChild(img);
            zona.appendChild(el);
        }
        const bloqueado = nivel < a.nivel;
        // Fila superior, juntos: cada árbol tiene su hueco fijo (se puede mover al desbloquearlo)
        // Fila alineada por la base: todas apoyan en la misma línea; copas juntas (~12 px de hueco)
        const ALTURA = [225, 245, 265];   // debe coincidir con style.css
        const BASE_Y = 273;               // línea de apoyo de la fila (px dentro de la zona)
        const POS_X = [120, 251, 394];    // izquierda de cada árbol, según el ancho de su copa
        const hueco = { x: POS_X[i], y: BASE_Y - ALTURA[i] };
        if (el.classList.contains("bloqueado") && !bloqueado) posicionesEdificios[a.id] = { dx: hueco.x, dy: hueco.y };
        if (!bloqueado && posicionesEdificios[a.id].dx === null) posicionesEdificios[a.id] = { dx: hueco.x, dy: hueco.y };
        el.classList.toggle("bloqueado", bloqueado);
        if (bloqueado) {
            el.style.left = `${hueco.x}px`;
            el.style.top = `${hueco.y}px`;
        }
    });
    aplicarPosicionesEdificios();
    if (window.colocarArbolesPendientes) window.colocarArbolesPendientes();
}

function aplicarPosicionesEdificios() {
    for (const id of Object.keys(POSICIONES_INICIALES)) {
        const el = document.querySelector(`[data-mover="${id}"]`);
        const p = posicionesEdificios[id];
        if (!el || !p || p.dx === null) continue;
        if (el.classList.contains("bloqueado")) continue; // fijo arriba, no se mueve
        if (el.classList.contains("arbol")) {
            // Los árboles van con posición absoluta dentro de la zona central
            el.style.left = `${p.dx}px`;
            el.style.top = `${p.dy}px`;
        } else {
            el.style.left = `${p.dx}px`;
            el.style.top = `${p.dy}px`;
        }
    }
}

function cargarPartida() {
    const guardado = localStorage.getItem("miGranjaNeutra");
    if (guardado) {
        const estado = JSON.parse(guardado);
        dinero = estado.dinero;
        nivel = estado.nivel || 1;
        xp = estado.xp || 0;
        xpMax = estado.xpMax || 150;
        energia = estado.energia || 100;
        energiaMax = estado.energiaMax || 100;
        parcelas = estado.parcelas || [];
        if (parcelas.length !== 49) initParcelas(); // Si cambió el tamaño del grid
        
        inventarioSemillas = estado.inventarioSemillas || { semilla_basica: 5, semilla_rapida: 0, semilla_lenta: 0, semilla_maiz: 0 };
        inventarioCosechas = estado.inventarioCosechas || {};
        semillaSeleccionada = estado.semillaSeleccionada || "semilla_basica";
        // Partidas guardadas antes de los árboles no traen sus posiciones: se completan
        posicionesEdificios = { ...JSON.parse(JSON.stringify(POSICIONES_INICIALES)), ...(estado.posicionesEdificios || {}) };
        // Versiones anteriores guardaban los árboles con otro sistema de posiciones: se colocan de nuevo
        if (estado.version !== 2) {
            for (const id of ["arbol1", "arbol2", "arbol3"]) posicionesEdificios[id] = { dx: null, dy: null };
        }
    } else {
        initParcelas();
    }
    renderGranja();
    renderHotbar();
    actualizarHUD();
    renderArboles();
}

// Eventos
document.querySelectorAll(".slot").forEach(slot => {
    slot.addEventListener("click", () => {
        semillaSeleccionada = slot.dataset.tipo;
        renderHotbar();
    });
});

document.getElementById("btnCerrarPanel").addEventListener("click", cerrarPanel);
document.getElementById("btnMercado").addEventListener("click", abrirMercado);
document.getElementById("edificio-mercado").addEventListener("click", () => {
    if (semillaSeleccionada !== "mano") abrirMercado();
});
document.getElementById("edificio-casa").addEventListener("click", () => {
    if (semillaSeleccionada === "mano") return;
    abrirPanel("Casa", "<p>Próximamente: aquí podrás construir tus casitas.</p>");
});
document.getElementById("btnGuardar").addEventListener("click", guardarPartida);

document.getElementById("btnComprarBasica").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_basica.coste) { dinero -= SEMILLAS.semilla_basica.coste; inventarioSemillas.semilla_basica++; actualizarHUD(); renderHotbar(); guardarPartida(); }
});
document.getElementById("btnComprarRapida").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_rapida.coste) { dinero -= SEMILLAS.semilla_rapida.coste; inventarioSemillas.semilla_rapida++; actualizarHUD(); renderHotbar(); guardarPartida(); }
});
document.getElementById("btnComprarLenta").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_lenta.coste) { dinero -= SEMILLAS.semilla_lenta.coste; inventarioSemillas.semilla_lenta++; actualizarHUD(); renderHotbar(); guardarPartida(); }
});
document.getElementById("btnComprarMaiz").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_maiz.coste) { dinero -= SEMILLAS.semilla_maiz.coste; inventarioSemillas.semilla_maiz++; actualizarHUD(); renderHotbar(); guardarPartida(); }
});

cargarPartida();
setInterval(tick, 1000);