// Mover edificios (mercado y casa) con la herramienta ✋ de la hotbar.
// Con la mano seleccionada, mantén el clic sobre un edificio y arrástralo.
// El edificio se queda dentro de la zona izquierda: no cubre la granja ni la hotbar.
(function () {
    let arrastre = null;

    // Devuelve cuánto hay que empujar el edificio para que quede dentro de los límites
    function correccion(el) {
        const zona = document.getElementById("zona-central").getBoundingClientRect();
        const granja = document.getElementById("granja").getBoundingClientRect();
        const hotbar = document.getElementById("hotbar").getBoundingClientRect();
        const r = el.getBoundingClientRect();
        let dx = 0, dy = 0;
        if (r.left < zona.left + 8) dx = zona.left + 8 - r.left;
        if (r.right > granja.left - 16) dx = granja.left - 16 - r.right;
        if (r.top < zona.top + 8) dy = zona.top + 8 - r.top;
        if (r.bottom > hotbar.top - 8) dy = hotbar.top - 8 - r.bottom;
        return { dx, dy };
    }

    document.querySelectorAll(".edificio").forEach(el => {
        const id = el.id.replace("edificio-", "");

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
