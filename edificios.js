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
        const esA = el.classList.contains("arbol");
        const ix = r.width * (esA ? 0.22 : 0.12);
        const iy = r.height * (esA ? 0.15 : 0.08);
        return { l: r.left + ix, r: r.right - ix, t: r.top + iy, b: r.bottom - iy };
    }
    function caja(el) {
        const r = el.getBoundingClientRect();
        return { l: r.left, r: r.right, t: r.top, b: r.bottom };
    }
    function solapa(a, b) {
        return a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    }

    // Obstáculos: granja, hotbar y el resto de edificios y árboles
    function obstaculos(el) {
        const lista = [
            { clave: "granja", c: caja(document.getElementById("granja")) },
            { clave: "hotbar", c: caja(document.getElementById("hotbar")) }
        ];
        document.querySelectorAll(".edificio, .arbol").forEach(o => {
            if (o === el) return;
            lista.push({ clave: o.dataset.mover || o.id, c: cajaVisible(o) });
        });
        return lista;
    }
    function dentroDeZona(c) {
        const z = caja(document.getElementById("zona-central"));
        return c.l >= z.l + 8 && c.r <= z.r - 8 && c.t >= z.t + 8 && c.b <= z.b - 8;
    }
    // Claves de los obstáculos que tocan la caja c, salvo los permitidos
    function choques(el, c, permitidos) {
        return obstaculos(el).filter(o => !permitidos.has(o.clave) && solapa(c, o.c)).map(o => o.clave);
    }

    document.addEventListener("pointerdown", e => {
        const el = e.target.closest("[data-mover]");
        if (!el || semillaSeleccionada !== "mano") return;
        const id = el.dataset.mover;
        e.preventDefault();
        const base = posicionPx(id);
        // Lo que ya toca este elemento al empezar no lo bloquea (para no quedar atascado)
        const permitidos = new Set(choques(el, cajaVisible(el), new Set()));
        arrastre = { el, id, permitidos, sx: e.clientX, sy: e.clientY,
                     ox: base.x, oy: base.y, ultX: base.x, ultY: base.y };
        el.setPointerCapture(e.pointerId);
        el.classList.add("arrastrando");
    });

    document.addEventListener("pointermove", e => {
        if (!arrastre) return;
        const { el, id, permitidos } = arrastre;
        const nx = arrastre.ox + (e.clientX - arrastre.sx);
        const ny = arrastre.oy + (e.clientY - arrastre.sy);
        // Primero el movimiento completo; si choca, se prueba sólo en X o sólo en Y (deslizar)
        const intentos = [[nx, ny], [nx, arrastre.ultY], [arrastre.ultX, ny]];
        for (const [x, y] of intentos) {
            fijarPosicionPx(id, x, y);
            aplicarPosicionesEdificios();
            const c = cajaVisible(el);
            if (dentroDeZona(c) && choques(el, c, permitidos).length === 0) {
                arrastre.ultX = x; arrastre.ultY = y;
                return;
            }
        }
        fijarPosicionPx(id, arrastre.ultX, arrastre.ultY);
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
})();
