 // Configuración
const FILAS = 5;
const COLUMNAS = 5;
const TIEMPO_CRECIMIENTO = 10000; // 10 segundos
const COSTE_SEMILLA = 10;
const GANANCIA_COSECHA = 25;
const XP_POR_COSECHA = 10; // XP que ganas al cosechar

// Estado del juego
let dinero = 50;
let semillas = 5;
let nivel = 1;
let xp = 0;
let xpMax = 150; // Fórmula: 150 * nivel^2.4 (simplificada por ahora)
let energia = 100;
let energiaMax = 100;
let parcelas = [];

// Referencias al DOM
const granjaDiv = document.getElementById("granja");
const dineroSpan = document.getElementById("dinero");
const semillasSpan = document.getElementById("semillas"); // Si existe
const nivelSpan = document.getElementById("nivel");
const xpSpan = document.getElementById("xp");
const xpMaxSpan = document.getElementById("xp-max");
const energiaSpan = document.getElementById("energia");
const energiaMaxSpan = document.getElementById("energia-max");
const btnPlantar = document.getElementById("btnPlantar");
const btnGuardar = document.getElementById("btnGuardar");

// Inicializar parcelas
function initParcelas() {
    parcelas = [];
    for (let i = 0; i < FILAS * COLUMNAS; i++) {
        parcelas.push({ estado: "vacia", tiempoFin: 0 });
    }
}

// Renderizar la granja
function renderGranja() {
    granjaDiv.innerHTML = "";
    parcelas.forEach((p, index) => {
        const div = document.createElement("div");
        div.classList.add("parcela");
        if (p.estado === "creciendo") div.classList.add("creciendo");
        if (p.estado === "lista") div.classList.add("lista");
        
        div.textContent = p.estado === "creciendo" ? "🌱" : p.estado === "lista" ? "🌾" : "";
        
        div.addEventListener("click", () => clickParcela(index));
        granjaDiv.appendChild(div);
    });
}

// Actualizar HUD
function actualizarHUD() {
    dineroSpan.textContent = dinero;
    nivelSpan.textContent = nivel;
    xpSpan.textContent = xp;
    xpMaxSpan.textContent = xpMax;
    energiaSpan.textContent = energia;
    energiaMaxSpan.textContent = energiaMax;
    btnPlantar.disabled = dinero < COSTE_SEMILLA || energia < 10;
}

// Añadir XP y comprobar subida de nivel
function ganarXP(cantidad) {
    xp += cantidad;
    if (xp >= xpMax) {
        xp -= xpMax;
        nivel++;
        xpMax = Math.round(150 * Math.pow(nivel, 2.4));
        // Recuperar energía al subir de nivel
        energia = energiaMax;
        alert(`¡Subiste al nivel ${nivel}! Energía restaurada.`);
    }
    actualizarHUD();
}

// Click en una parcela
function clickParcela(index) {
    const p = parcelas[index];
    if (p.estado === "vacia") {
        // Plantar (cuesta 10 de energía)
        if (dinero >= COSTE_SEMILLA && energia >= 10) {
            dinero -= COSTE_SEMILLA;
            energia -= 10;
            p.estado = "creciendo";
            p.tiempoFin = Date.now() + TIEMPO_CRECIMIENTO;
            renderGranja();
            actualizarHUD();
            guardarPartida();
        } else {
            alert("No tienes suficiente dinero o energía.");
        }
    } else if (p.estado === "lista") {
        // Cosechar
        p.estado = "vacia";
        dinero += GANANCIA_COSECHA;
        ganarXP(XP_POR_COSECHA);
        renderGranja();
        actualizarHUD();
        guardarPartida();
    }
}

// Comprobar crecimiento (se ejecuta cada segundo)
function tick() {
    let cambios = false;
    parcelas.forEach((p, index) => {
        if (p.estado === "creciendo" && Date.now() >= p.tiempoFin) {
            p.estado = "lista";
            cambios = true;
        }
    });
    if (cambios) {
        renderGranja();
        guardarPartida();
    }
}

// Guardar partida
function guardarPartida() {
    const estado = {
        dinero,
        nivel,
        xp,
        xpMax,
        energia,
        energiaMax,
        parcelas
    };
    localStorage.setItem("miGranjaNeutra", JSON.stringify(estado));
}

// Cargar partida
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
    } else {
        initParcelas();
    }
    renderGranja();
    actualizarHUD();
}

// Comprar semilla
btnPlantar.addEventListener("click", () => {
    if (dinero >= COSTE_SEMILLA) {
        dinero -= COSTE_SEMILLA;
        semillas++; // Aunque no se muestra, se acumula
        actualizarHUD();
        guardarPartida();
    }
});

// Guardar manual
btnGuardar.addEventListener("click", guardarPartida);

// Iniciar
cargarPartida();
setInterval(tick, 1000);
