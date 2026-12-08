 // Semillas que se compran y venden en el mercado (el duende).
// coste: precio de compra; tiempo: ms para crecer; ganancia: precio de venta de la cosecha;
// xp: experiencia al cosechar; arte: nombre base de las imágenes (assets/semillas/celdas).
const SEMILLAS = {
    // Normales
    semilla_basica:   { nombre: "Zanahoria", cosecha: "Zanahorias", coste: 10,  tiempo: 10000, ganancia: 25,  xp: 10, arte: "zanahoria" },
    semilla_rapida:   { nombre: "Lechuga",   cosecha: "Lechugas",   coste: 20,  tiempo: 5000,  ganancia: 40,  xp: 15, arte: "lechuga" },
    semilla_cebolla:  { nombre: "Cebolla",   cosecha: "Cebollas",   coste: 15,  tiempo: 9000,  ganancia: 30,  xp: 12, arte: "cebolla" },
    semilla_tomate:   { nombre: "Tomate",    cosecha: "Tomates",    coste: 25,  tiempo: 12000, ganancia: 50,  xp: 18, arte: "tomate" },
    semilla_patata:   { nombre: "Patata",    cosecha: "Patatas",    coste: 25,  tiempo: 15000, ganancia: 55,  xp: 18, arte: "patata" },
    semilla_guisante: { nombre: "Guisante",  cosecha: "Guisantes",  coste: 30,  tiempo: 10000, ganancia: 60,  xp: 20, arte: "guisante" },
    semilla_pimiento: { nombre: "Pimiento",  cosecha: "Pimientos",  coste: 30,  tiempo: 14000, ganancia: 60,  xp: 20, arte: "pimiento" },
    semilla_trigo:    { nombre: "Trigo",     cosecha: "Trigo",      coste: 30,  tiempo: 16000, ganancia: 60,  xp: 20, arte: "trigo" },
    semilla_fresa:    { nombre: "Fresa",     cosecha: "Fresas",     coste: 35,  tiempo: 12000, ganancia: 70,  xp: 22, arte: "fresa" },
    semilla_arandano: { nombre: "Arándano",  cosecha: "Arándanos",  coste: 40,  tiempo: 15000, ganancia: 80,  xp: 24, arte: "arandano" },
    semilla_lenta:    { nombre: "Manzano",   cosecha: "Manzanas",   coste: 50,  tiempo: 30000, ganancia: 100, xp: 30, arte: "manzano" },
    semilla_uva:      { nombre: "Uva",       cosecha: "Uvas",       coste: 60,  tiempo: 35000, ganancia: 130, xp: 35, arte: "uva" },
    semilla_calabaza: { nombre: "Calabaza",  cosecha: "Calabazas",  coste: 70,  tiempo: 38000, ganancia: 150, xp: 38, arte: "calabaza" },
    semilla_sandia:   { nombre: "Sandía",    cosecha: "Sandías",    coste: 80,  tiempo: 40000, ganancia: 170, xp: 40, arte: "sandia" },
    semilla_melon:    { nombre: "Melón",     cosecha: "Melones",    coste: 80,  tiempo: 40000, ganancia: 170, xp: 40, arte: "melon" },
    semilla_maiz:     { nombre: "Maíz",      cosecha: "Maíz",       coste: 100, tiempo: 45000, ganancia: 200, xp: 50, arte: "maiz" },
    // Mágicas
    semilla_musgo_luminoso:   { nombre: "Musgo luminoso",    cosecha: "Musgos luminosos",    coste: 130, tiempo: 34000, ganancia: 280, xp: 52, arte: "musgo_luminoso", magica: true },
    semilla_baya_dorada:      { nombre: "Baya dorada",       cosecha: "Bayas doradas",       coste: 140, tiempo: 36000, ganancia: 300, xp: 55, arte: "baya_dorada", magica: true },
    semilla_baya_luz:         { nombre: "Baya de luz",       cosecha: "Bayas de luz",        coste: 150, tiempo: 38000, ganancia: 320, xp: 58, arte: "baya_luz", magica: true },
    semilla_baya_fuego:       { nombre: "Baya de fuego",     cosecha: "Bayas de fuego",      coste: 150, tiempo: 38000, ganancia: 310, xp: 58, arte: "baya_fuego", magica: true },
    semilla_seta_azul:        { nombre: "Seta azul",         cosecha: "Setas azules",        coste: 150, tiempo: 40000, ganancia: 320, xp: 60, arte: "seta_azul", magica: true },
    semilla_granada_morada:   { nombre: "Granada morada",    cosecha: "Granadas moradas",    coste: 160, tiempo: 42000, ganancia: 340, xp: 62, arte: "granada_morada", magica: true },
    semilla_coral_bosque:     { nombre: "Coral de bosque",   cosecha: "Corales de bosque",   coste: 170, tiempo: 44000, ganancia: 360, xp: 66, arte: "coral_bosque", magica: true },
    semilla_flor_sol:         { nombre: "Flor de sol",       cosecha: "Flores de sol",       coste: 180, tiempo: 42000, ganancia: 370, xp: 68, arte: "flor_sol", magica: true },
    semilla_trebol_morado:    { nombre: "Trébol morado",     cosecha: "Tréboles morados",    coste: 180, tiempo: 45000, ganancia: 380, xp: 70, arte: "trebol_morado", magica: true },
    semilla_lirio_hadas:      { nombre: "Lirio de hadas",    cosecha: "Lirios de hadas",     coste: 190, tiempo: 48000, ganancia: 400, xp: 72, arte: "lirio_hadas", magica: true },
    semilla_helecho_hadas:    { nombre: "Helecho de hadas",  cosecha: "Helechos de hadas",   coste: 200, tiempo: 50000, ganancia: 430, xp: 75, arte: "helecho_hadas", magica: true },
    semilla_cardo_fuego:      { nombre: "Cardo de fuego",    cosecha: "Cardos de fuego",     coste: 210, tiempo: 52000, ganancia: 440, xp: 78, arte: "cardo_fuego", magica: true },
    semilla_raiz_retorcida:   { nombre: "Raíz retorcida",    cosecha: "Raíces retorcidas",   coste: 220, tiempo: 55000, ganancia: 460, xp: 80, arte: "raiz_retorcida", magica: true },
    semilla_mandragora_dorada:{ nombre: "Mandrágora dorada", cosecha: "Mandrágoras doradas", coste: 240, tiempo: 58000, ganancia: 500, xp: 85, arte: "mandragora_dorada", magica: true },
    semilla_cristal_runa:     { nombre: "Cristal rúnico",    cosecha: "Cristales rúnicos",   coste: 250, tiempo: 60000, ganancia: 520, xp: 90, arte: "cristal_runa", magica: true },
    semilla_tuberculo_oro:    { nombre: "Tubérculo de oro",  cosecha: "Tubérculos de oro",   coste: 260, tiempo: 62000, ganancia: 540, xp: 95, arte: "tuberculo_oro", magica: true }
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
    mano: { nombre: "Mano", icono: "✋", titulo: "Mano: arrastra mercado, casa y árboles" },
    hacha: { nombre: "Hacha", icono: "🪓", titulo: "Hacha: selecciónala y haz clic tres veces en un árbol para talarlo" }
};
function defaultHotbar() {
    return ["semilla_basica", "regadera", "cesta", "mano", "hacha", null, null];
}
let hotbar = defaultHotbar();
let cofreSeleccionado = null;
let cofreAbierto = false;
let mercadoAbierto = false;
let mercadoPestana = "comprar";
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
            else if (p.estado === "lista") {
                div.innerHTML = imgSemilla(p.tipo, 3, "sprite-semilla");
                // El brillo de contorno usa la misma imagen madura (variable CSS --sprite)
                div.style.setProperty("--sprite", `url("${rutaSemilla(p.tipo, 3)}")`);
            }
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
    document.body.classList.toggle("modo-hacha", semillaSeleccionada === "hacha");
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
    const tile = (id, icono, nombre, detalle) => {
        const sel = cofreSeleccionado === id ? " seleccionado" : "";
        const tag = estaEquipado(id) ? `<span class="tile-tag">En barra</span>` : "";
        return `<button class="tile${sel}" data-id="${id}">${tag}${icono}<span class="tile-nombre">${nombre}</span><small>${detalle}</small></button>`;
    };
    const semillas = Object.keys(SEMILLAS)
        .filter(id => inventarioSemillas[id] > 0)
        .map(id => tile(id, imgSemilla(id, 1, "tile-img"), SEMILLAS[id].nombre, `x${inventarioSemillas[id]}`))
        .join("");
    const herramientas = Object.keys(HERRAMIENTAS)
        .map(id => tile(id, `<span class="tile-emoji">${HERRAMIENTAS[id].icono}</span>`, HERRAMIENTAS[id].nombre, ""))
        .join("");
    const cosechas = Object.keys(inventarioCosechas)
        .map(id => `<div class="tile tile-fija">${imgSemilla(id, 3, "tile-img")}<span class="tile-nombre">${SEMILLAS[id].cosecha}</span><small>x${inventarioCosechas[id]}</small></div>`)
        .join("");

    const sel = cofreSeleccionado;
    const barraLlena = !hotbar.includes(null);
    const puedeEquipar = Boolean(sel) && !estaEquipado(sel) && !barraLlena && (!esSemilla(sel) || inventarioSemillas[sel] > 0);
    const puedeDesequipar = Boolean(sel) && estaEquipado(sel);
    let info = "Selecciona un objeto para equiparlo o desequiparlo.";
    if (sel) {
        const nombre = esSemilla(sel) ? `Semilla ${SEMILLAS[sel].nombre}` : HERRAMIENTAS[sel].nombre;
        info = `${nombre} · ${estaEquipado(sel) ? "en la barra" : "en el cofre"}`;
        if (!estaEquipado(sel) && barraLlena) info += " · la barra está llena";
    }

    return `
        <div class="columnas cofre-columnas">
            <section class="columna"><h4>Semillas</h4><div class="rejilla">${semillas || '<p class="vacio-texto">Compra semillas en el mercado.</p>'}</div></section>
            <section class="columna"><h4>Herramientas</h4><div class="rejilla">${herramientas}</div></section>
            <section class="columna"><h4>Cosechas</h4><div class="rejilla">${cosechas || '<p class="vacio-texto">Aún no tienes cosechas.</p>'}</div></section>
        </div>
        <div class="barra-accion">
            <span class="info-accion">${info}</span>
            <div class="botones-accion">
                <button data-accion="equipar" ${puedeEquipar ? "" : "disabled"}>Equipar</button>
                <button data-accion="desequipar" ${puedeDesequipar ? "" : "disabled"}>Desequipar</button>
            </div>
        </div>`;
}

function actualizarHUD() {
    dineroSpan.textContent = dinero;
    nivelSpan.textContent = nivel;
    xpSpan.textContent = xp;
    xpMaxSpan.textContent = xpMax;
    energiaSpan.textContent = energia;
    energiaMaxSpan.textContent = energiaMax;
    document.getElementById("madera").textContent = madera;
    
    renderCofre();
    renderMercadoPanel();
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
    panel.classList.toggle("panel-ventana", cofreAbierto || titulo === "Mercado");
    contenidoEl.innerHTML = contenidoHTML;
    // El mercado usa los cuadros del PNG; las misiones usan el texto
    // El mercado y el cofre muestran su contenido en lista; las casillas de imagen ya no se usan
    contenidoEl.classList.remove("oculto");
    document.getElementById("mercado-slots").classList.add("oculto");
    document.getElementById("pedidos-slots").classList.add("oculto");
    mercadoAbierto = titulo === "Mercado";
    btnCerrar.classList.remove("oculto");

    // Mostrar la ventana centrada
    panel.classList.add("abierto");
}

// Precio fijo por cosecha (antes cambiaba cada vez que se abría el mercado)
function precioVenta(tipo) {
    return SEMILLAS[tipo].ganancia;
}

// --- MERCADO (el duende): compra semillas; vende cosechas y semillas ---
// Precio fijo por cosecha
function precioVenta(tipo) { return SEMILLAS[tipo].ganancia; }
// Vender una semilla devuelve la mitad de lo que costó
function precioSemilla(tipo) { return Math.floor(SEMILLAS[tipo].coste / 2); }

function abrirMercado() {
    abrirPanel("Mercado", htmlMercado());
}

function renderMercadoPanel() {
    if (!mercadoAbierto) return;
    document.getElementById("contenido-panel").innerHTML = htmlMercado();
}

function htmlMercado() {
    const pestana = (id, texto) => `<button data-accion="pestana" data-id="${id}" class="${mercadoPestana === id ? "activa" : ""}">${texto}</button>`;
    const cabecera = `<div class="pestanas">${pestana("comprar", "Comprar")}${pestana("vender", "Vender")}<span class="saldo">${dinero}💰</span></div>`;
    const ids = Object.keys(SEMILLAS);

    if (mercadoPestana === "vender") {
        const cosechas = Object.keys(inventarioCosechas).map(id => `
            <div class="tile tile-fija">${imgSemilla(id, 3, "tile-img")}<span class="tile-nombre">${SEMILLAS[id].cosecha}</span><small>x${inventarioCosechas[id]}</small><button class="tile-precio" data-accion="vender-cosecha" data-id="${id}">+${precioVenta(id)}💰</button></div>`).join("");
        const semillas = ids.filter(id => inventarioSemillas[id] > 0).map(id => `
            <div class="tile tile-fija">${imgSemilla(id, 1, "tile-img")}<span class="tile-nombre">Semilla ${SEMILLAS[id].nombre}</span><small>x${inventarioSemillas[id]}</small><button class="tile-precio" data-accion="vender-semilla" data-id="${id}">+${precioSemilla(id)}💰</button></div>`).join("");
        return cabecera + `
            <div class="columnas mercado-columnas">
                <section class="columna"><h4>Cosechas</h4><div class="rejilla">${cosechas || '<p class="vacio-texto">No tienes cosechas para vender.</p>'}</div></section>
                <section class="columna"><h4>Semillas de tu cofre</h4><div class="rejilla">${semillas || '<p class="vacio-texto">No tienes semillas para vender.</p>'}</div></section>
            </div>`;
    }

    const compra = (id) => {
        const s = SEMILLAS[id];
        return `<div class="tile tile-fija">${imgSemilla(id, 1, "tile-img")}<span class="tile-nombre">${s.nombre}</span><button class="tile-precio" data-accion="comprar" data-id="${id}" ${dinero >= s.coste ? "" : "disabled"}>${s.coste}💰</button></div>`;
    };
    const normales = ids.filter(id => !SEMILLAS[id].magica).map(compra).join("");
    const magicas = ids.filter(id => SEMILLAS[id].magica).map(compra).join("");
    return cabecera + `
        <div class="columnas mercado-columnas">
            <section class="columna"><h4>Semillas normales</h4><div class="rejilla">${normales}</div></section>
            <section class="columna"><h4>Semillas mágicas</h4><div class="rejilla">${magicas}</div></section>
        </div>`;
}

function comprarSemilla(id) {
    const s = SEMILLAS[id];
    if (!s || dinero < s.coste) return;
    dinero -= s.coste;
    inventarioSemillas[id] = (inventarioSemillas[id] || 0) + 1;
    actualizarHUD(); renderHotbar(); guardarPartida();
}

function venderCosecha(id) {
    if (!(inventarioCosechas[id] > 0)) return;
    inventarioCosechas[id]--;
    if (inventarioCosechas[id] === 0) delete inventarioCosechas[id];
    dinero += precioVenta(id);
    actualizarHUD(); guardarPartida();
}

function venderSemilla(id) {
    if (!(inventarioSemillas[id] > 0)) return;
    inventarioSemillas[id]--;
    dinero += precioSemilla(id);
    if (inventarioSemillas[id] === 0) quitarDeBarra(id);
    renderHotbar(); actualizarHUD(); guardarPartida();
}

function cerrarPanel() {
    document.getElementById("panel-derecho").classList.remove("abierto");
    document.getElementById("contenido-panel").classList.remove("oculto");
    document.getElementById("mercado-slots").classList.add("oculto");
    document.getElementById("pedidos-slots").classList.add("oculto");
    document.getElementById("contenido-panel").innerHTML = "<p>Bienvenido. Selecciona una opción.</p>";
    document.getElementById("titulo-panel").textContent = "Panel";
    cofreAbierto = false;
    mercadoAbierto = false;
    document.getElementById("btnCerrarPanel").classList.add("oculto");
}

function guardarPartida() {
    const estado = { version: VERSION_GUARDADO, dinero, nivel, xp, xpMax, energia, energiaMax, parcelas, inventarioSemillas, inventarioCosechas, hotbar, semillaSeleccionada, posicionesEdificios, madera, arboles: estadoArboles };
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
            el.addEventListener("click", () => { if (semillaSeleccionada === "hacha") talarArbol(a); });
            escenaDiv.appendChild(el);
        }
        const st = estadoArbol(a.id);
        el.classList.toggle("bloqueado", nivel < a.nivel);
        el.classList.toggle("talado", st.talado);
        const imgArbol = el.querySelector("img");
        const ruta = st.talado ? `assets/arboles/tocon-tier${a.tier}.png` : `assets/arboles/tier${a.tier}.png`;
        if (imgArbol && !imgArbol.src.endsWith(ruta)) imgArbol.src = ruta;
        if (st.golpes > 0 && !st.talado) el.dataset.golpes = st.golpes; else delete el.dataset.golpes;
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
        const st = estadoArbol(a.id);
        // Talado: el tocón empieza en la mitad exacta del árbol y llega hasta la base
        const inicio = st.talado ? TOCON_INICIO_PX[a.tier] / ARTE_PX * a.h : 0;
        const alto = (st.talado ? BASE_ARTE_PX - TOCON_INICIO_PX[a.tier] : ARTE_PX) / ARTE_PX * a.h;
        colocar(el, p.x, p.y + inicio);
        const img = el.querySelector("img");
        if (img) img.style.height = `${alto * e.s}px`;
    }
}
window.addEventListener("resize", aplicarPosicionesEdificios);

// --- MADERA Y ÁRBOLES TALABLES ---
// Con el hacha seleccionada, haz clic tres veces en un árbol desbloqueado para talarlo.
// Suelta madera según su tier y se queda como tocón; vuelve a crecer en 60 segundos.
const GOLPES_PARA_TALAR = 3;
const MADERA_POR_TIER = { 1: 10, 2: 5, 3: 8 };
const TIEMPO_CRECER_ARBOL = 60000;
// Tocón: mitad inferior del dibujo (assets/arboles/tocon-tierN.png), desde la mitad exacta
// de la altura visible del árbol hasta la base. Filas en píxeles de la imagen 1024x1024.
const ARTE_PX = 1024;
const BASE_ARTE_PX = 908;
const TOCON_INICIO_PX = { 1: 538, 2: 543, 3: 540 };
let madera = 0;
// Estado de cada árbol: talado, golpes dados y hora (ms) en que vuelve a crecer
let estadoArboles = {};

function estadoArbol(id) {
    if (!estadoArboles[id]) estadoArboles[id] = { talado: false, golpes: 0, crecerEn: 0 };
    return estadoArboles[id];
}

function talarArbol(a) {
    if (nivel < a.nivel) { alert(`Este árbol se desbloquea en el nivel ${a.nivel}.`); return; }
    const st = estadoArbol(a.id);
    if (st.talado) return;
    st.golpes++;
    const el = document.querySelector(`[data-mover="${a.id}"]`);
    if (el) { el.classList.remove("golpeado"); void el.offsetWidth; el.classList.add("golpeado"); }
    if (st.golpes < GOLPES_PARA_TALAR) { renderArboles(); return; }
    madera += MADERA_POR_TIER[a.tier];
    st.talado = true;
    st.golpes = 0;
    st.crecerEn = Date.now() + TIEMPO_CRECER_ARBOL;
    renderArboles(); actualizarHUD(); guardarPartida();
}

// Los tocones vuelven a crecer cuando llega su hora; la hora se guarda, así que sigue al recargar
function revisarArboles() {
    let cambio = false;
    for (const a of ARBOLES) {
        const st = estadoArbol(a.id);
        if (st.talado && Date.now() >= st.crecerEn) { st.talado = false; st.crecerEn = 0; cambio = true; }
    }
    if (cambio) { renderArboles(); guardarPartida(); }
}
setInterval(revisarArboles, 1000);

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
        madera = estado.madera || 0;
        estadoArboles = estado.arboles || {};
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

// Clics dentro de los paneles: pestañas, compra y venta del mercado, equipar y desequipar del cofre
document.getElementById("contenido-panel").addEventListener("click", (e) => {
    const accion = e.target.closest("[data-accion]");
    if (accion && !accion.disabled) {
        const id = accion.dataset.id;
        switch (accion.dataset.accion) {
            case "pestana": mercadoPestana = id; renderMercadoPanel(); break;
            case "comprar": comprarSemilla(id); break;
            case "vender-cosecha": venderCosecha(id); break;
            case "vender-semilla": venderSemilla(id); break;
            case "equipar": if (cofreAbierto && cofreSeleccionado) equipar(cofreSeleccionado); break;
            case "desequipar": if (cofreAbierto && cofreSeleccionado) desequipar(cofreSeleccionado); break;
        }
        return;
    }
    const item = e.target.closest(".tile[data-id]");
    if (item && cofreAbierto) { cofreSeleccionado = item.dataset.id; renderCofre(); }
});

// Las semillas ya no se compran abajo: se compran en el mercado (el duende)

cargarPartida();
setInterval(tick, 1000);