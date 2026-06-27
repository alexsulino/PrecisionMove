/**
 * @file moveCommands.js
 * @description Comandos de movimentação.
 */
var PMMoveCommands = (function () {
    "use strict";

    /**
     * @param {string} id
     * @param {string} label
     * @param {string} desc
     * @param {string} method
     * @param {Function} argsFn
     */
    function reg(id, label, desc, method, argsFn) {
        PMCommandManager.register({
            id: id,
            label: label,
            description: desc,
            canExecute: function () { return true; },
            execute: function (params, cb) {
                PM.executeJSX(method, argsFn(params), {}, cb);
            },
            undo: function (params, cb) { PMCommandManager.undoLast(cb); }
        });
    }

    function registerAll() {
        reg("move.delta", "Mover delta", "Move seleção por delta mm",
            "moveByDelta", function (p) { return [p.dxMm, p.dyMm]; });
        reg("move.toX", "Mover para X", "Posiciona borda esquerda em X mm",
            "moveToX", function (p) { return [p.xMm]; });
        reg("move.toY", "Mover para Y", "Posiciona borda superior em Y mm",
            "moveToY", function (p) { return [p.yMm]; });
        reg("move.toXY", "Mover para XY", "Posiciona em X e Y mm",
            "moveToXY", function (p) { return [p.xMm, p.yMm]; });
        reg("move.centerH", "Centralizar H", "Centraliza horizontalmente na prancheta",
            "centerHorizontal", function () { return []; });
        reg("move.centerV", "Centralizar V", "Centraliza verticalmente na prancheta",
            "centerVertical", function () { return []; });
        reg("move.centerBoth", "Centralizar", "Centraliza em ambos os eixos",
            "centerBoth", function () { return []; });
        reg("move.artboardCenter", "Centro prancheta", "Move para centro da prancheta",
            "moveToArtboardCenter", function () { return []; });
    }

    return { registerAll: registerAll };
})();
