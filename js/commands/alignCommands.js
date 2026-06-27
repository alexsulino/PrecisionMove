/**
 * @file alignCommands.js
 * @description Comandos de alinhamento e distribuição.
 */
var PMAlignCommands = (function () {
    "use strict";

    function reg(id, label, desc, method) {
        PMCommandManager.register({
            id: id,
            label: label,
            description: desc,
            canExecute: function () { return true; },
            execute: function (params, cb) {
                PM.executeJSX(method, [], {}, cb);
            }
        });
    }

    function registerAll() {
        reg("align.mask", "Centralizar máscara", "Centraliza clipping mask", "centerMask");
        reg("align.cutContour", "Centralizar CutContour", "Centraliza contorno de corte", "centerCutContour");
        reg("align.copyPosition", "Copiar posição", "Copia X/Y da seleção", "copyPosition");
        reg("align.pastePosition", "Colar posição", "Cola posição copiada", "pastePosition");
        reg("align.swapXY", "Trocar XY", "Troca coordenadas X/Y", "swapXY");
        reg("align.equalizeBounds", "Igualar BB", "Iguala bounding boxes", "equalizeBounds");
        reg("align.snapCenter", "Snap centro", "Alinha centros (2 obj.)", "snapCenter");
        reg("align.snapCorner", "Snap canto", "Alinha cantos (2 obj.)", "snapCorner");
        reg("align.distributeH", "Distribuir H", "Distribui 3+ objetos horizontalmente", "distributeHorizontal");
        reg("align.distributeV", "Distribuir V", "Distribui 3+ objetos verticalmente", "distributeVertical");
        reg("align.visualCenter", "Centro visual", "Alinha centro visual", "alignVisualCenter");
        reg("align.toArtboard", "Alinhar prancheta", "Alinha à prancheta", "alignToArtboard");
        reg("align.toSelection", "Alinhar seleção", "Alinha à seleção de referência", "alignToSelection");
        reg("align.toBounds", "Alinhar BB", "Alinha bounding box", "alignToBounds");
    }

    return { registerAll: registerAll };
})();
