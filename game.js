 const SEMILLAS = {
    semilla_basica: { nombre: "Básica", coste: 10, tiempo: 10000, ganancia: 25, xp: 10, emoji: "🌱", cosecha: "🥕" },
    semilla_rapida: { nombre: "Rápida", coste: 20, tiempo: 5000, ganancia: 40, xp: 15, emoji: "🌿", cosecha: "🥬" },
    semilla_lenta: { nombre: "Lenta", coste: 50, tiempo: 30000, ganancia: 100, xp: 30, emoji: "🌳", cosecha: "🍎" },
    semilla_maiz: { nombre: "Maíz", coste: 100, tiempo: 45000, ganancia: 200, xp: 50, emoji: "🌽", cosecha: "🌽" }
};

// Definición de NPCs y sus pedidos
const NPCS = [
    { id: "teodoro", nombre: "Teodoro el Panadero", pedido: "🥕", cantidad: 3, recompensa: 100, dialogo: "Necesito zanahorias para mi pastel." },
    { id: "marta", nombre: "Marta la Cocinera", pedido: "🥬", cantidad: 2, recompensa: 120, dialogo: "Una ensalada fresca sería perfecta." },
    { id: "bruno", nombre: "Bruno el Herrero", pedido: "🌽", cantidad: 1, recompensa: 250, dialogo: "El maíz me da energía para la forja." }
];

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
            
            if (p.estado === "creciendo") div.textContent = SEMILLAS[p.tipo].emoji;
            else if (p.estado === "lista") div.textContent = SEMILLAS[p.tipo].cosecha;
        }
        
        div.addEventListener("click", () => clickParcela(index));
        granjaDiv.appendChild(div);
    });
}

function renderHotbar() {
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
    xp += cantidad;
    if (xp >= xpMax) {
        xp -= xpMax;
        nivel++;
        xpMax = Math.round(150 * Math.pow(nivel, 2.4));
        energia = energiaMax;
        alert(`¡Subiste al nivel ${nivel}!`);
    }
    actualizarHUD();
}

function clickParcela(index) {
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

    if (p.estado === "vacia") {
        if (inventarioSemillas[semillaSeleccionada] > 0 && energia >= 10) {
            inventarioSemillas[semillaSeleccionada]--;
            energia -= 10;
            p.estado = "creciendo";
            p.tipo = semillaSeleccionada;
            p.tiempoFin = Date.now() + SEMILLAS[semillaSeleccionada].tiempo;
            renderGranja(); renderHotbar(); actualizarHUD(); guardarPartida();
        } else {
            alert("No tienes semillas o energía suficiente.");
        }
    } else if (p.estado === "lista") {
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

    // Asegurarse de que el panel sea visible
    panel.style.display = "flex";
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

function abrirMisiones() {
    let html = "<p>Pedidos de los NPCs:</p>";
    NPCS.forEach(npc => {
        const tieneCantidad = inventarioCosechas[npc.pedido] >= npc.cantidad;
        html += `
            <div style="margin: 15px 0; border: 1px solid #555; padding: 10px; border-radius: 5px;">
                <div style="font-weight: bold; color: #ffeb3b;">${npc.nombre}</div>
                <div style="font-size: 14px; margin: 5px 0;">"${npc.dialogo}"</div>
                <div>Pide: ${npc.cantidad}x ${npc.pedido} (Tienes: ${inventarioCosechas[npc.pedido] || 0})</div>
                <div>Recompensa: ${npc.recompensa}💰</div>
                <button onclick="entregar('${npc.id}')" style="margin-top:5px; width:100%;" ${tieneCantidad ? '' : 'disabled'}>
                    ${tieneCantidad ? 'Entregar' : 'Faltan cosechas'}
                </button>
            </div>
        `;
    });
    abrirPanel("Misiones", html);
}

function cerrarPanel() {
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

function entregar(npcId) {
    const npc = NPCS.find(n => n.id === npcId);
    if (!npc) return;
    
    if (inventarioCosechas[npc.pedido] >= npc.cantidad) {
        inventarioCosechas[npc.pedido] -= npc.cantidad;
        if (inventarioCosechas[npc.pedido] === 0) delete inventarioCosechas[npc.pedido];
        
        dinero += npc.recompensa;
        ganarXP(50); // XP extra por completar misión
        alert(`¡Pedido completado! Has ganado ${npc.recompensa}💰 y 50 XP.`);
        
        actualizarHUD(); guardarPartida(); abrirMisiones();
    }
}
// -----------------

function guardarPartida() {
    const estado = { dinero, nivel, xp, xpMax, energia, energiaMax, parcelas, inventarioSemillas, inventarioCosechas, semillaSeleccionada };
    localStorage.setItem("miGranjaNeutra", JSON.stringify(estado));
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
    } else {
        initParcelas();
    }
    renderGranja();
    renderHotbar();
    actualizarHUD();
}

// Eventos
document.querySelectorAll(".slot").forEach(slot => {
    slot.addEventListener("click", () => {
        semillaSeleccionada = slot.dataset.tipo;
        renderHotbar();
    });
});

document.getElementById("menu-mercado").addEventListener("click", abrirMercado);
document.getElementById("menu-misiones").addEventListener("click", abrirMisiones);
document.getElementById("btnCerrarPanel").addEventListener("click", cerrarPanel);
document.getElementById("btnMercado").addEventListener("click", abrirMercado);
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