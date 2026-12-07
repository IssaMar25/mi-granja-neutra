// Configuración
const FILAS = 5;
const COLUMNAS = 5;
const TIEMPO_CRECIMIENTO = 10000; // 10 segundos para probar
const COSTE_SEMILLA = 10;
const GANANCIA_COSECHA = 25;

// Estado del juego
let dinero = 50;
let semillas = 5;
let parcelas = [];

// Referencias al DOM
const granjaDiv = document.getElementById("granja");
const dineroSpan = document.getElementById("dinero");
const semillasSpan = document.getElementById("semillas");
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
    semillasSpan.textContent = semillas;
    btnPlantar.disabled = semillas <= 0 || dinero < COSTE_SEMILLA;
}

// Click en una parcela
function clickParcela(index) {
    const p = parcelas[index];
    if (p.estado === "vacia") {
        // Plantar
        if (semillas > 0 && dinero >= COSTE_SEMILLA) {
            semillas--;
            dinero -= COSTE_SEMILLA;
            p.estado = "creciendo";
            p.tiempoFin = Date.now() + TIEMPO_CRECIMIENTO;
            renderGranja();
            actualizarHUD();
            guardarPartida();
        }
    } else if (p.estado === "lista") {
        // Cosechar
        p.estado = "vacia";
        dinero += GANANCIA_COSECHA;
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

// Guardar partida en localStorage
function guardarPartida() {
    const estado = {
        dinero,
        semillas,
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
        semillas = estado.semillas;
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
        semillas++;
        actualizarHUD();
        guardarPartida();
    }
});

// Guardar manual
btnGuardar.addEventListener("click", guardarPartida);

// Iniciar
cargarPartida();
setInterval(tick, 1000);
