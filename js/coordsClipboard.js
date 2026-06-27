/**
 * @file coordsClipboard.js
 * @description Copiar/colar coordenadas da seleção.
 */
var PMCoordsClipboard = (function () {
    "use strict";

    var stored = null;

    /**
     * @param {Object} info - dados da seleção
     */
    function copyField(field, info) {
        if (!info || !info.ok || info.count === 0) {
            PMUtils.setStatus("Nada para copiar.", "warning");
            return;
        }
        var val;
        switch (field) {
            case "x": val = info.x; break;
            case "y": val = info.y; break;
            case "w": val = info.width; break;
            case "h": val = info.height; break;
            default: return;
        }
        stored = stored || {};
        stored[field] = val;
        PMUtils.setStatus(field.toUpperCase() + " copiado: " + PMUtils.formatMm(val), "info", 2500);
    }

    function copyAll(info) {
        if (!info || !info.ok || info.count === 0) {
            PMUtils.setStatus("Nada para copiar.", "warning");
            return;
        }
        stored = {
            x: info.x, y: info.y, width: info.width, height: info.height
        };
        PMUtils.setStatus("Posição completa copiada.", "success", 2500);
    }

    function pastePosition() {
        if (!stored || stored.x === undefined || stored.y === undefined) {
            PMUtils.setStatus("Copie a posição primeiro.", "warning");
            return;
        }
        PMMoveController.moveToXY(stored.x, stored.y);
    }

    function pasteToFields(els) {
        if (!stored) { return; }
        if (stored.x !== undefined && els.coordX) { els.coordX.value = PMUtils.formatMm(stored.x); }
        if (stored.y !== undefined && els.coordY) { els.coordY.value = PMUtils.formatMm(stored.y); }
    }

    function getStored() { return stored; }

    return {
        copyField: copyField,
        copyAll: copyAll,
        pastePosition: pastePosition,
        pasteToFields: pasteToFields,
        getStored: getStored
    };
})();
