// Mover edificios (mercado y casa) y árboles con la herramienta ✋ de la hotbar.
// Con la mano seleccionada, mantén el clic sobre el elemento y arrástralo.
// Los edificios no cubren la granja ni la hotbar; los árboles se quedan en la zona izquierda.
(function () {
    let arrastre = null;

    // Devuelve cuánto hay que empujar el edificio para que quede dentro de los límites
    function correccion(el) {
        const zona = document.getElementById("zona-central").getBoundingClientRect();
        const hotbar = document.getElementById("hotbar").getBoundingClientRect();
        const r = el.getBoundingClientRect();
        let minX, maxX;
        if (el.classList.contains("arbol")) {
            const izq = document.getElementById("zona-izquierda").getBoundingClientRect();
            minX = izq.left + 4;
            maxX = izq.right - 4;
        } else {
            minX = zona.left + 8;
            maxX = document.getElementById("granja").getBoundingClientRect().left - 16;
        }
        let dx = 0, dy = 0;
        if (r.left < minX) dx = minX - r.left;
        if (r.right > maxX && maxX - minX >= r.width) dx = maxX - r.right;
        if (r.top < zona.top + 8) dy = zona.top + 8 - r.top;
        if (r.bottom > hotbar.top - 8) dy = hotbar.top - 8 - r.bottom;
        return { dx, dy };
    }

    document.querySelectorAll("[data-mover]").forEach(el => {
        const id = el.dataset.mover;

        el.addEventListener("pointerdown", e => {
            if (semillaSeleccionada !== "mano") return;
            e.preventDefault();
            arrastre = { el, startX: e.clientX, startY: e.clientY,
                         dx: posicionesEdificios[id].dx, dy: posicionesEdificios[id].dy };
            el.setPointerCapture(e.pointerId);
            el.classList.add("arrastrando");
        });

        el.addEventListener("pointermove", e => {
            if (!arrastre || arrastre.el !== el) return;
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
            if (!arrastre || arrastre.el !== el) return;
            arrastre = null;
            el.classList.remove("arrastrando");
            guardarPartida();
        };
        el.addEventListener("pointerup", terminar);
        el.addEventListener("pointercancel", terminar);
    });
})();
