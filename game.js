 const SEMILLAS = {
    semilla_basica: { nombre: "Básica", coste: 10, tiempo: 10000, ganancia: 25, xp: 10, emoji: "🌱" },
    semilla_rapida: { nombre: "Rápida", coste: 20, tiempo: 5000, ganancia: 40, xp: 15, emoji: "🌿" },
    semilla_lenta: { nombre: "Lenta", coste: 50, tiempo: 30000, ganancia: 100, xp: 30, emoji: "🌳" }
};

let dinero = 50;
let nivel = 1;
let xp = 0;
let xpMax = 150;
let energia = 100;
let energiaMax = 100;
let parcelas = [];
let inventarioSemillas = { semilla_basica: 5, semilla_rapida: 0, semilla_lenta: 0 };
let semillaSeleccionada = "semilla_basica";

const granjaDiv = document.getElementById("granja");
const dineroSpan = document.getElementById("dinero");
const nivelSpan = document.getElementById("nivel");
const xpSpan = document.getElementById("xp");
const xpMaxSpan = document.getElementById("xp-max");
const energiaSpan = document.getElementById("energia");
const energiaMaxSpan = document.getElementById("energia-max");
const btnGuardar = document.getElementById("btnGuardar");

function initParcelas() {
    parcelas = [];
    for (let i = 0; i < 25; i++) {
        parcelas.push({ estado: "vacia", tiempoFin: 0, tipo: null });
    }
}

function renderGranja() {
    granjaDiv.innerHTML = "";
    parcelas.forEach((p, index) => {
        const div = document.createElement("div");
        div.classList.add("parcela");
        if (p.estado === "creciendo") div.classList.add("creciendo");
        if (p.estado === "lista") div.classList.add("lista");
        
        if (p.estado === "creciendo") {
            div.textContent = SEMILLAS[p.tipo].emoji;
        } else if (p.estado === "lista") {
            // Si está lista, mostramos el emoji de la semilla original
            div.textContent = p.tipo ? SEMILLAS[p.tipo].emoji : "🌾";
        }
        
        div.addEventListener("click", () => clickParcela(index));
        granjaDiv.appendChild(div);
    });
}

function renderHotbar() {
    Object.keys(SEMILLAS).forEach(tipo => {
        const cantSpan = document.getElementById(`cant-${tipo}`);
        if (cantSpan) cantSpan.textContent = inventarioSemillas[tipo];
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
    
    // Si está vacía, plantar
    if (p.estado === "vacia") {
        if (inventarioSemillas[semillaSeleccionada] > 0 && energia >= 10) {
            inventarioSemillas[semillaSeleccionada]--;
            energia -= 10;
            p.estado = "creciendo";
            p.tipo = semillaSeleccionada;
            p.tiempoFin = Date.now() + SEMILLAS[semillaSeleccionada].tiempo;
            renderGranja();
            renderHotbar();
            actualizarHUD();
            guardarPartida();
        } else {
            alert("No tienes semillas o energía suficiente.");
        }
    } 
    // Si está lista, cosechar
    else if (p.estado === "lista") {
        // Verificamos que tipo existe antes de usarlo
        if (!p.tipo || !SEMILLAS[p.tipo]) {
            // Si no hay tipo, reseteamos la parcela por seguridad
            p.estado = "vacia";
            p.tipo = null;
            renderGranja();
            return;
        }
        
        const ganancia = SEMILLAS[p.tipo].ganancia;
        const xpGanada = SEMILLAS[p.tipo].xp;
        
        p.estado = "vacia";
        p.tipo = null;
        dinero += ganancia;
        ganarXP(xpGanada);
        renderGranja();
        actualizarHUD();
        guardarPartida();
    }
}

function tick() {
    let cambios = false;
    parcelas.forEach((p) => {
        if (p.estado === "creciendo" && Date.now() >= p.tiempoFin) {
            p.estado = "lista";
            cambios = true;
        }
    });
    if (cambios) { renderGranja(); guardarPartida(); }
}

function guardarPartida() {
    const estado = { dinero, nivel, xp, xpMax, energia, energiaMax, parcelas, inventarioSemillas, semillaSeleccionada };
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
        parcelas = estado.parcelas;
        inventarioSemillas = estado.inventarioSemillas || { semilla_basica: 5, semilla_rapida: 0, semilla_lenta: 0 };
        semillaSeleccionada = estado.semillaSeleccionada || "semilla_basica";
    } else {
        initParcelas();
    }
    renderGranja();
    renderHotbar();
    actualizarHUD();
}

document.querySelectorAll(".slot").forEach(slot => {
    slot.addEventListener("click", () => {
        semillaSeleccionada = slot.dataset.tipo;
        renderHotbar();
    });
});

document.getElementById("btnComprarBasica").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_basica.coste) {
        dinero -= SEMILLAS.semilla_basica.coste;
        inventarioSemillas.semilla_basica++;
        actualizarHUD(); renderHotbar(); guardarPartida();
    }
});

document.getElementById("btnComprarRapida").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_rapida.coste) {
        dinero -= SEMILLAS.semilla_rapida.coste;
        inventarioSemillas.semilla_rapida++;
        actualizarHUD(); renderHotbar(); guardarPartida();
    }
});

document.getElementById("btnComprarLenta").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_lenta.coste) {
        dinero -= SEMILLAS.semilla_lenta.coste;
        inventarioSemillas.semilla_lenta++;
        actualizarHUD(); renderHotbar(); guardarPartida();
    }
});

btnGuardar.addEventListener("click", guardarPartida);

cargarPartida();
setInterval(tick, 1000);
