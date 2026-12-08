// Mover edificios (mercado y casa) y árboles con la herramienta ✋ de la hotbar.
// Con la mano seleccionada, mantén el clic sobre el elemento y arrástralo.
// Colisiones: un edificio o árbol no puede meterse en otro, en la granja ni en la hotbar.
// Si el movimiento choca, el elemento se desliza por el lado libre o se queda donde estaba.
// Excepción: si ya estaba tocando algo al empezar a arrastrarlo, puede seguir moviéndose.
(function () {
    let arrastre = null;

    // Caja que ocupa el dibujo (sin el margen transparente del PNG)
    function cajaVisible(el) {
        const r = el.getBoundingClientRect();
        const esArbol = el.classList.contains("arbol");
        const ix = r.width * (esArbol ? 0.22 : 0.12);
        const iy = r.height * (esArbol ? 0.15 : 0.08);
        return { l: r.left + ix, r: r.right - ix, t: r.top + iy, b: r.bottom - iy };
    }
    function caja(el) {
        const r = el.getBoundingClientRect();
        return { l: r.left, r: r.right, t: r.top, b: r.bottom };
    }
    function solapa(a, b) {
        return a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    }
    function area(a, b) {
        const w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
        const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        return w > 0 && h > 0 ? w * h : 0;
    }

    // Obstáculos: granja, hotbar y el resto de edificios/árboles visibles y ya colocados
    function obstaculos(el) {
        const lista = [
            { clave: "granja", c: caja(document.getElementById("granja")) },
            { clave: "hotbar", c: caja(document.getElementById("hotbar")) }
        ];
        document.querySelectorAll(".edificio, .arbol").forEach(o => {
            if (o === el || o.hidden) return;
            const p = posicionesEdificios[o.dataset.mover];
            // Bloqueados: fijos y siempre bloquean; sin colocar: no bloquean todavía
            if (!o.classList.contains("bloqueado") && p && p.dx === null) return;
            lista.push({ clave: o.dataset.mover || o.id, c: cajaVisible(o) });
        });
        return lista;
    }
    function dentroDeZona(c) {
        const z = caja(document.getElementById("zona-central"));
        return c.l >= z.l + 8 && c.r <= z.r - 8 && c.t >= z.t + 8 && c.b <= z.b - 8;
    }
    // Claves de los obstáculos que tocan la caja c, salvo los permitidos
    function choques(el, c, permitidos = new Set()) {
        return obstaculos(el).filter(o => !permitidos.has(o.clave) && solapa(c, o.c)).map(o => o.clave);
    }

    // Coloca los árboles que aún no tienen sitio, en el hueco con menos solape
    function colocarArbolesPendientes() {
        const z = document.getElementById("zona-central").getBoundingClientRect();
        let cambio = false;
        document.querySelectorAll(".arbol").forEach(el => {
            const p = posicionesEdificios[el.dataset.mover];
            if (el.classList.contains("bloqueado") || !p || p.dx !== null) return;
            let mejor = null;
            for (let y = 8; y < z.height - 40; y += 20) {
                for (let x = 8; x < z.width - 40; x += 20) {
                    p.dx = x; p.dy = y;
                    aplicarPosicionesEdificios();
                    const c = cajaVisible(el);
                    if (!dentroDeZona(c)) continue;
                    const solape = obstaculos(el).reduce((s, o) => s + area(c, o.c), 0);
                    if (!mejor || solape < mejor.solape) mejor = { x, y, solape };
                    if (solape === 0) break;
                }
                if (mejor && mejor.solape === 0) break;
            }
            p.dx = mejor ? mejor.x : 8;
            p.dy = mejor ? mejor.y : 8;
            aplicarPosicionesEdificios();
            cambio = true;
        });
        if (cambio) guardarPartida();
    }
    window.colocarArbolesPendientes = colocarArbolesPendientes;

    document.addEventListener("pointerdown", e => {
        const el = e.target.closest("[data-mover]");
        if (!el || semillaSeleccionada !== "mano" || el.hidden || el.classList.contains("bloqueado")) return;
        const id = el.dataset.mover;
        const p = posicionesEdificios[id];
        if (p.dx === null) return;
        e.preventDefault();
        // Lo que ya toca este elemento al empezar no lo bloquea (para no quedar atascado)
        const permitidos = new Set(choques(el, cajaVisible(el)));
        arrastre = { el, id, permitidos, sx: e.clientX, sy: e.clientY,
                     ox: p.dx, oy: p.dy, ultX: p.dx, ultY: p.dy };
        el.setPointerCapture(e.pointerId);
        el.classList.add("arrastrando");
    });

    document.addEventListener("pointermove", e => {
        if (!arrastre) return;
        const { el, id, permitidos } = arrastre;
        const p = posicionesEdificios[id];
        const nx = arrastre.ox + (e.clientX - arrastre.sx);
        const ny = arrastre.oy + (e.clientY - arrastre.sy);
        // Primero el movimiento completo; si choca, se prueba sólo en X o sólo en Y (deslizar)
        const intentos = [[nx, ny], [nx, arrastre.ultY], [arrastre.ultX, ny]];
        for (const [x, y] of intentos) {
            p.dx = x; p.dy = y;
            aplicarPosicionesEdificios();
            const c = cajaVisible(el);
            if (dentroDeZona(c) && choques(el, c, permitidos).length === 0) {
                arrastre.ultX = x; arrastre.ultY = y;
                return;
            }
        }
        p.dx = arrastre.ultX; p.dy = arrastre.ultY;
        aplicarPosicionesEdificios();
    });

    const terminar = () => {
        if (!arrastre) return;
        arrastre.el.classList.remove("arrastrando");
        arrastre = null;
        guardarPartida();
    };
    document.addEventListener("pointerup", terminar);
    document.addEventListener("pointercancel", terminar);

    colocarArbolesPendientes();
})();
