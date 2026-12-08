 const SEMILLAS = {
    semilla_basica: { nombre: "Básica", coste: 10, tiempo: 10000, ganancia: 25, xp: 10, arte: "zanahoria" },
    semilla_rapida: { nombre: "Rápida", coste: 20, tiempo: 5000, ganancia: 40, xp: 15, arte: "lechuga" },
    semilla_lenta: { nombre: "Lenta", coste: 50, tiempo: 30000, ganancia: 100, xp: 30, arte: "manzano" },
    semilla_maiz: { nombre: "Maíz", coste: 100, tiempo: 45000, ganancia: 200, xp: 50, arte: "maiz" }
};

// Imágenes de cada semilla en sus 3 fases (brote, crecimiento, madura).
// Están en assets/semillas/celdas/<arte>-1.png, -2.png y -3.png.
const RUTA_SEMILLAS = "assets/semillas/celdas/";
function rutaSemilla(tipo, fase) {
    return `${RUTA_SEMILLAS}${SEMILLAS[tipo].arte}-${fase}.png`;
}
function imgSemilla(tipo, fase, clase) {
    return `<img class="${clase} fase-${fase}" src="${rutaSemilla(tipo, fase)}" alt="" draggable="false">`;
}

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

// BARRA (hotbar) Y COFRE. La barra tiene HOTBAR_SLOTS casillas y solo admite semillas
// (con al menos 1 unidad) y herramientas. El cofre guarda todo, equipado o no.
const HOTBAR_SLOTS = 7;
const HERRAMIENTAS = {
    regadera: { nombre: "Regadera", icono: "💧", titulo: "Regadera: haz clic en una semilla sembrada para regarla" },
    cesta: { nombre: "Cesta", icono: "🧺", titulo: "Cesta: haz clic en una planta lista para recogerla" },
    mano: { nombre: "Mano", icono: "✋", titulo: "Mano: arrastra mercado, casa y árboles" }
};
const NOMBRE_COSECHA = { semilla_basica: "Zanahorias", semilla_rapida: "Lechugas", semilla_lenta: "Manzanas", semilla_maiz: "Maíz" };
function defaultHotbar() {
    return ["semilla_basica", "regadera", "cesta", "mano", null, null, null];
}
let hotbar = defaultHotbar();
let cofreSeleccionado = null;
let cofreAbierto = false;
// ESCENA. Todo lo que va sobre el fondo se coloca en coordenadas de la imagen de fondo
// (assets/fondo-bosque.jpg, 1376x768). El fondo se muestra "cover", así que cada punto
// de la imagen se convierte a píxeles de la ventana con escena(). Resultado: cada objeto
// queda sobre el mismo punto del fondo en cualquier pantalla, y las posiciones que mueve
// el jugador se guardan en estas mismas coordenadas: no cambian al recargar.
const FONDO = { w: 1376, h: 768 };
// Versión del formato de guardado. Si no coincide, se usan las posiciones de diseño.
const VERSION_GUARDADO = 4;
const MAX_NIVEL = 20;

const GRANJA = { x: 642, y: 110, w: 487, h: 450 };
const ALTURA_EDIFICIO = 200;
const EDIFICIOS = [
    { id: "mercado", x: 201, y: 330 },
    { id: "casa", x: 413, y: 330 }
];
// Árboles: siempre visibles. Los bloqueados se ven apagados con candado, pero se mueven igual.
// Los tres tienen el mismo tamaño (h = altura del dibujo en coordenadas de la imagen);
// sólo los diferencia su diseño.
const ARBOLES = [
    { id: "arbol1", tier: 1, nivel: 1,  x: 100, y: 227, h: 225 }, // a la izquierda de la tienda
    { id: "arbol2", tier: 2, nivel: 6,  x: 263, y: 110, h: 225 }, // arriba, en medio del lado izquierdo
    { id: "arbol3", tier: 3, nivel: 20, x: 413, y: 100, h: 225 }  // arriba
];

// Posiciones de diseño (coordenadas de la imagen). Edificios y árboles son movibles.
const POSICIONES_INICIALES = {};
for (const e of EDIFICIOS) POSICIONES_INICIALES[e.id] = { x: e.x, y: e.y };
for (const a of ARBOLES) POSICIONES_INICIALES[a.id] = { x: a.x, y: a.y };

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
                div.innerHTML = imgSemilla(p.tipo, 1, "sprite-semilla");
            }
            else if (p.estado === "creciendo") div.innerHTML = imgSemilla(p.tipo, 2, "sprite-semilla");
            else if (p.estado === "lista") div.innerHTML = imgSemilla(p.tipo, 3, "sprite-semilla");
        }
        
        div.addEventListener("click", () => clickParcela(index));
        granjaDiv.appendChild(div);
    });
}

function esSemilla(id) { return Boolean(SEMILLAS[id]); }
function estaEquipado(id) { return hotbar.includes(id); }

// Equipar: pasa un objeto del cofre a la primera casilla libre de la barra
function equipar(id) {
    if (!id || estaEquipado(id)) return;
    if (esSemilla(id) && !(inventarioSemillas[id] > 0)) return;
    const libre = hotbar.indexOf(null);
    if (libre < 0) { alert("La barra está llena: desequipa algo primero."); return; }
    hotbar[libre] = id;
    renderHotbar(); guardarPartida();
}

// Desequipar: quita el objeto de la barra y vuelve al cofre
function desequipar(id) {
    const i = hotbar.indexOf(id);
    if (i < 0) return;
    hotbar[i] = null;
    if (semillaSeleccionada === id) semillaSeleccionada = null;
    renderHotbar(); guardarPartida();
}

// Cuando se acaban las unidades de una semilla, su casilla queda libre
function quitarDeBarra(id) {
    const i = hotbar.indexOf(id);
    if (i >= 0) hotbar[i] = null;
    if (semillaSeleccionada === id) semillaSeleccionada = null;
}

// Al cargar: solo se mantienen las casillas válidas (semillas con unidades y herramientas)
function hotbarGuardada(estado) {
    const h = Array.isArray(estado.hotbar) && estado.hotbar.length === HOTBAR_SLOTS
        ? estado.hotbar
        : defaultHotbar();
    return h.map(id => {
        if (!id) return null;
        if (esSemilla(id)) return inventarioSemillas[id] > 0 ? id : null;
        if (HERRAMIENTAS[id]) return id;
        return null;
    });
}

function renderHotbar() {
    const cont = document.getElementById("hotbar");
    cont.innerHTML = "";
    hotbar.forEach(id => {
        const slot = document.createElement("div");
        slot.className = "slot";
        if (!id) {
            slot.classList.add("vacio");
        } else if (esSemilla(id)) {
            slot.innerHTML = `<span class="icono">${imgSemilla(id, 1, "")}</span><span class="cantidad">${inventarioSemillas[id] || 0}</span>`;
            slot.title = `Semilla ${SEMILLAS[id].nombre}`;
        } else {
            slot.innerHTML = `<span class="icono">${HERRAMIENTAS[id].icono}</span>`;
            slot.title = HERRAMIENTAS[id].titulo;
        }
        if (id && id === semillaSeleccionada) slot.classList.add("selected");
        slot.addEventListener("click", () => {
            if (!id) return;
            semillaSeleccionada = id;
            renderHotbar();
        });
        cont.appendChild(slot);
    });
    document.body.classList.toggle("modo-mano", semillaSeleccionada === "mano");
    renderCofre();
}

// --- COFRE (inventario) ---
function abrirCofre() {
    abrirPanel("Cofre", htmlCofre());
}

function renderCofre() {
    if (!cofreAbierto) return;
    document.getElementById("contenido-panel").innerHTML = htmlCofre();
}

function htmlCofre() {
    const fila = (id, icono, nombre, detalle) => {
        const sel = cofreSeleccionado === id ? " seleccionado" : "";
        const det = detalle ? detalle + " · " : "";
        const estado = estaEquipado(id) ? "En la barra" : "En el cofre";
        return `<button class="item-cofre${sel}" data-id="${id}">${icono}<span class="item-nombre">${nombre}</span><small>${det}${estado}</small></button>`;
    };

    let semillas = "";
    Object.keys(SEMILLAS).forEach(id => {
        const n = inventarioSemillas[id] || 0;
        if (n > 0) semillas += fila(id, imgSemilla(id, 1, "item-img"), `Semilla ${SEMILLAS[id].nombre}`, `x${n}`);
    });
    const herramientas = Object.keys(HERRAMIENTAS)
        .map(id => fila(id, `<span class="item-emoji">${HERRAMIENTAS[id].icono}</span>`, HERRAMIENTAS[id].nombre, ""))
        .join("");
    const cosechas = Object.keys(inventarioCosechas)
        .map(id => `<div class="item-cosecha">${imgSemilla(id, 3, "item-img")}<span class="item-nombre">${NOMBRE_COSECHA[id] || id}</span><small>x${inventarioCosechas[id]}</small></div>`)
        .join("");

    const sel = cofreSeleccionado;
    const barraLlena = !hotbar.includes(null);
    const puedeEquipar = Boolean(sel) && !estaEquipado(sel) && !barraLlena && (!esSemilla(sel) || inventarioSemillas[sel] > 0);
    const puedeDesequipar = Boolean(sel) && estaEquipado(sel);
    let ayuda = "Haz clic en un objeto para equiparlo o desequiparlo.";
    if (sel && !estaEquipado(sel) && barraLlena) ayuda = "La barra está llena: desequipa algo primero.";

    return `
        <p class="ayuda-cofre">${ayuda}</p>
        <div class="grupo-cofre"><h4>Semillas</h4>${semillas || "<small>No tienes semillas. Compra en la tienda de abajo.</small>"}</div>
        <div class="grupo-cofre"><h4>Herramientas</h4>${herramientas}</div>
        <div class="grupo-cofre"><h4>Cosechas</h4>${cosechas || "<small>Aún no tienes cosechas.</small>"}</div>
        <div class="acciones-cofre">
            <button data-accion="equipar" ${puedeEquipar ? "" : "disabled"}>Equipar</button>
            <button data-accion="desequipar" ${puedeDesequipar ? "" : "disabled"}>Desequipar</button>
        </div>`;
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
    renderCofre();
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
            if (inventarioSemillas[herramienta] === 0) quitarDeBarra(herramienta);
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
    cofreAbierto = titulo === "Cofre";
    // El cofre usa su propio diseño de panel (sin las casillas del mercado)
    panel.classList.toggle("panel-cofre", cofreAbierto);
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
            btn.innerHTML = `<span>${imgSemilla(tipo, 3, "icono-cosecha")}</span><small>x${inventarioCosechas[tipo]}</small>`;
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
    cofreAbierto = false;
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
    const estado = { version: VERSION_GUARDADO, dinero, nivel, xp, xpMax, energia, energiaMax, parcelas, inventarioSemillas, inventarioCosechas, hotbar, semillaSeleccionada, posicionesEdificios };
    localStorage.setItem("miGranjaNeutra", JSON.stringify(estado));
}

// Crea los árboles en la zona central. Los bloqueados van fijos en la fila superior.
// Escala y desplazamiento de la imagen de fondo (cover, centrada) para la ventana actual
function escena() {
    const W = window.innerWidth, H = window.innerHeight;
    const s = Math.max(W / FONDO.w, H / FONDO.h);
    return { s, ox: (W - FONDO.w * s) / 2, oy: (H - FONDO.h * s) / 2 };
}

// Posición en píxeles de la ventana de un edificio o árbol (para arrastrar)
function posicionPx(id) {
    const e = escena(), p = posicionesEdificios[id];
    return { x: e.ox + p.x * e.s, y: e.oy + p.y * e.s };
}

// Guarda una posición en píxeles de la ventana como coordenadas de la imagen de fondo
function fijarPosicionPx(id, px, py) {
    const e = escena();
    posicionesEdificios[id] = { x: (px - e.ox) / e.s, y: (py - e.oy) / e.s };
}

// Crea los árboles dentro de la escena y los marca como bloqueados según el nivel
function renderArboles() {
    const escenaDiv = document.getElementById("escena");
    ARBOLES.forEach(a => {
        let el = escenaDiv.querySelector(`[data-mover="${a.id}"]`);
        if (!el) {
            el = document.createElement("button");
            el.className = `arbol arbol-t${a.tier}`;
            el.dataset.mover = a.id;
            const img = document.createElement("img");
            img.src = `assets/arboles/tier${a.tier}.png`;
            img.alt = `Árbol tier ${a.tier}`;
            img.onerror = () => { el.classList.add("sin-imagen"); img.remove(); };
            el.appendChild(img);
            escenaDiv.appendChild(el);
        }
        el.classList.toggle("bloqueado", nivel < a.nivel);
    });
    aplicarPosicionesEdificios();
}

// Coloca granja, edificios y árboles según la ventana actual
function aplicarPosicionesEdificios() {
    const e = escena();
    const colocar = (el, x, y) => {
        el.style.left = `${e.ox + x * e.s}px`;
        el.style.top = `${e.oy + y * e.s}px`;
    };
    const granja = document.getElementById("granja");
    colocar(granja, GRANJA.x, GRANJA.y);
    granja.style.width = `${GRANJA.w * e.s}px`;
    granja.style.height = `${GRANJA.h * e.s}px`;

    for (const id of ["mercado", "casa"]) {
        const el = document.getElementById(`edificio-${id}`);
        const p = posicionesEdificios[id];
        colocar(el, p.x, p.y);
        const img = el.querySelector("img");
        if (img) img.style.height = `${ALTURA_EDIFICIO * e.s}px`;
    }
    for (const a of ARBOLES) {
        const el = document.querySelector(`[data-mover="${a.id}"]`);
        if (!el) continue;
        const p = posicionesEdificios[a.id];
        colocar(el, p.x, p.y);
        const img = el.querySelector("img");
        if (img) img.style.height = `${a.h * e.s}px`;
    }
}
window.addEventListener("resize", aplicarPosicionesEdificios);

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
        hotbar = hotbarGuardada(estado);
        semillaSeleccionada = hotbar.includes(estado.semillaSeleccionada) ? estado.semillaSeleccionada : null;
        // Sólo se usan posiciones guardadas con el formato actual; si no, las de diseño
        posicionesEdificios = JSON.parse(JSON.stringify(POSICIONES_INICIALES));
        if (estado.version === VERSION_GUARDADO && estado.posicionesEdificios) {
            for (const id of Object.keys(POSICIONES_INICIALES)) {
                const p = estado.posicionesEdificios[id];
                if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) posicionesEdificios[id] = { x: p.x, y: p.y };
            }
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
document.getElementById("cofre").addEventListener("click", abrirCofre);

// Botones Equipar / Desequipar y selección de objetos dentro del cofre
document.getElementById("contenido-panel").addEventListener("click", (e) => {
    const item = e.target.closest(".item-cofre");
    if (item) { cofreSeleccionado = item.dataset.id; renderCofre(); return; }
    const accion = e.target.closest("[data-accion]");
    if (!accion || !cofreSeleccionado || !cofreAbierto) return;
    if (accion.dataset.accion === "equipar") equipar(cofreSeleccionado);
    else desequipar(cofreSeleccionado);
});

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