// Mover edificios (mercado y casa) y árboles con la herramienta ✋ de la hotbar.
// Con la mano seleccionada, mantén el clic sobre el elemento y arrástralo.
// Los edificios no cubren la granja ni la hotbar; los árboles se quedan en la zona izquierda.
(function () {
    let arrastre = null;

    // Devuelve cuánto hay que empujar el elemento para que quede dentro de los límites
    function correccion(el) {
        const zona = document.getElementById("zona-central").getBoundingClientRect();
        const hotbar = document.getElementById("hotbar").getBoundingClientRect();
        const r = el.getBoundingClientRect();
        let minX, maxX, maxY;
        if (el.classList.contains("arbol")) {
            // Los árboles viven en la zona izquierda: sólo se limitan a esa columna
            const izq = document.getElementById("zona-izquierda").getBoundingClientRect();
            minX = izq.left + 4;
            maxX = izq.right - 4;
            maxY = zona.bottom - 8;
        } else {
            minX = zona.left + 8;
            maxX = document.getElementById("granja").getBoundingClientRect().left - 16;
            maxY = hotbar.top - 8;
        }
        let dx = 0, dy = 0;
        if (r.left < minX) dx = minX - r.left;
        if (r.right > maxX && maxX - minX >= r.width) dx = maxX - r.right;
        if (r.top < zona.top + 8) dy = zona.top + 8 - r.top;
        if (r.bottom > maxY) dy = maxY - r.bottom;
        return { dx, dy };
    }

    // Delegación: los árboles se crean al subir de nivel, así que escuchamos en el documento
    document.addEventListener("pointerdown", e => {
        const el = e.target.closest("[data-mover]");
        if (!el || semillaSeleccionada !== "mano" || el.hidden) return;
        const id = el.dataset.mover;
        e.preventDefault();
        arrastre = { el, id, startX: e.clientX, startY: e.clientY,
                     dx: posicionesEdificios[id].dx, dy: posicionesEdificios[id].dy };
        el.setPointerCapture(e.pointerId);
        el.classList.add("arrastrando");
    });

    document.addEventListener("pointermove", e => {
        if (!arrastre) return;
        const { el, id } = arrastre;
        const p = posicionesEdificios[id];
        p.dx = arrastre.dx + (e.clientX - arrastre.startX);
        p.dy = arrastre.dy + (e.clientY - arrastre.startY);
        aplicarPosicionesEdificios();
        const c = correccion(el);
        if (c.dx || c.dy) {
            p.dx += c.dx;
            p.dy += c.dy;
            aplicarPosicionesEdificios();
        }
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
