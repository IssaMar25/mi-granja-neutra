 const SEMILLAS = {
    semilla_basica: { nombre: "Básica", coste: 10, tiempo: 10000, ganancia: 25, xp: 10, emoji: "🌱", cosecha: "🥕" },
    semilla_rapida: { nombre: "Rápida", coste: 20, tiempo: 5000, ganancia: 40, xp: 15, emoji: "🌿", cosecha: "🥬" },
    semilla_lenta: { nombre: "Lenta", coste: 50, tiempo: 30000, ganancia: 100, xp: 30, emoji: "🌳", cosecha: "🍎" },
    semilla_maiz: { nombre: "Maíz", coste: 100, tiempo: 45000, ganancia: 200, xp: 50, emoji: "🌽", cosecha: "🌽" }
};

const FILAS = 7;
const COLUMNAS = 7;
const COSTE_DESBLOQUEO_PARCELA = 500; // Coste para desbloquear una parcela

let dinero = 500; // Empezamos con más dinero para probar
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

// Inicializar parcelas (Algunas bloqueadas)
function initParcelas() {
    parcelas = [];
    let totalParcelas = FILAS * COLUMNAS;
    for (let i = 0; i < totalParcelas; i++) {
        // Las primeras 9 parcelas (centro) están desbloqueadas. El resto bloqueadas.
        let bloqueada = i >= 9; 
        parcelas.push({ estado: "vacia", tiempoFin: 0, tipo: null, bloqueada: bloqueada });
    }
}

function renderGranja() {
    granjaDiv.innerHTML = "";
    // Ajustar el grid dinámicamente
    granjaDiv.style.gridTemplateColumns = `repeat(${COLUMNAS}, 1fr)`;
    granjaDiv.style.gridTemplateRows = `repeat(${FILAS}, 1fr)`;
    
    parcelas.forEach((p, index) => {
        const div = document.createElement("div");
        div.classList.add("parcela");
        
        if (p.bloqueada) {
            div.classList.add("bloqueada");
            div.textContent = "🔒";
            div.title = `Desbloquear por ${COSTE_DESBLOQUEO_PARCELA}💰`;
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
    
    // 1. Si la parcela está bloqueada
    if (p.bloqueada) {
        if (dinero >= COSTE_DESBLOQUEO_PARCELA) {
            if (confirm(`¿Desbloquear esta parcela por ${COSTE_DESBLOQUEO_PARCELA}💰?`)) {
                dinero -= COSTE_DESBLOQUEO_PARCELA;
                p.bloqueada = false;
                renderGranja();
                actualizarHUD();
                guardarPartida();
            }
        } else {
            alert("No tienes suficiente dinero para desbloquear esta parcela.");
        }
        return;
    }

    // 2. Si la parcela está vacía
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
    } 
    // 3. Si la parcela está lista
    else if (p.estado === "lista") {
        const tipoCosecha = p.tipo;
        if (!inventarioCosechas[tipoCosecha]) inventarioCosechas[tipoCosecha] = 0;
        inventarioCosechas[tipoCosecha]++;
        
        p.estado = "vacia";
        p.tipo = null;
        renderGranja();
        actualizarHUD();
        guardarPartida();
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

// --- MERCADO EN PANEL DERECHO ---
function abrirMercado() {
    const contenido = document.getElementById("contenido-panel");
    const titulo = document.getElementById("titulo-panel");
    const btnCerrar = document.getElementById("btnCerrarPanel");
    
    titulo.textContent = "Mercado";
    contenido.innerHTML = "";
    btnCerrar.classList.remove("oculto");
    
    if (Object.keys(inventarioCosechas).length === 0) {
        contenido.innerHTML = "<p>No tienes nada que vender.</p>";
    } else {
        Object.keys(inventarioCosechas).forEach(tipo => {
            const cantidad = inventarioCosechas[tipo];
            const semilla = SEMILLAS[tipo];
            const precio = Math.round(semilla.ganancia * (0.8 + Math.random() * 0.4));
            
            const itemDiv = document.createElement("div");
            itemDiv.style.margin = "10px 0";
            itemDiv.style.borderBottom = "1px solid #444";
            itemDiv.style.paddingBottom = "10px";
            itemDiv.innerHTML = `
                <div>${semilla.cosecha} x${cantidad}</div>
                <div>Precio: ${precio}💰</div>
                <button onclick="vender('${tipo}', ${precio})" style="margin-top:5px; width:100%;">Vender</button>
            `;
            contenido.appendChild(itemDiv);
        });
    }
}

function cerrarMercado() {
    document.getElementById("contenido-panel").innerHTML = "<p>Bienvenido. Selecciona una opción.</p>";
    document.getElementById("titulo-panel").textContent = "Panel";
    document.getElementById("btnCerrarPanel").classList.add("oculto");
}

function vender(tipo, precio) {
    if (inventarioCosechas[tipo] > 0) {
        inventarioCosechas[tipo]--;
        dinero += precio;
        if (inventarioCosechas[tipo] === 0) delete inventarioCosechas[tipo];
        
        actualizarHUD();
        guardarPartida();
        abrirMercado(); // Refrescar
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
        // Si la partida guardada no tiene 49 parcelas (porque cambiamos el tamaño), reiniciamos
        if (parcelas.length !== FILAS * COLUMNAS) initParcelas();
        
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

document.getElementById("btnComprarMaiz").addEventListener("click", () => {
    if (dinero >= SEMILLAS.semilla_maiz.coste) {
        dinero -= SEMILLAS.semilla_maiz.coste;
        inventarioSemillas.semilla_maiz++;
        actualizarHUD(); renderHotbar(); guardarPartida();
    }
});

document.getElementById("btnMercado").addEventListener("click", abrirMercado);
document.getElementById("btnCerrarPanel").addEventListener("click", cerrarMercado);
document.getElementById("btnGuardar").addEventListener("click", guardarPartida);

cargarPartida();
setInterval(tick, 1000);