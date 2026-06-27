/**
 * @file alignmentController.js
 * @description Orquestra comandos de alinhamento via CommandManager.
 */
var PMAlignmentController = (function () {
    "use strict";

    /**
     * @param {string} cmdId
     * @param {string} successMsg
     */
    function run(cmdId, successMsg) {
        PMCommandManager.execute(cmdId, {}, function (res) {
            if (!res.ok) {
                PMUtils.setStatus(res.error || "Operação falhou.", "error");
                return;
            }
            PMUtils.setStatus(successMsg, "success");
            PMSelectionMonitor.refresh();
        });
    }

    /**
     * @param {string} method
     * @param {Function} formatter
     */
    function runInfo(method, formatter) {
        PM.executeJSX(method, [], {}, function (res) {
            if (res.ok) {
                PMUtils.setStatus(formatter(res.data), "info", 6000);
            } else {
                PMUtils.setStatus(res.error || "Operação falhou.", "warning");
            }
        });
    }

    return {
        centerMask: function () { run("align.mask", "Máscara centralizada."); },
        centerCutContour: function () { run("align.cutContour", "CutContour centralizado."); },
        centerHorizontal: function () { run("move.centerH", "Centralizado H."); },
        centerVertical: function () { run("move.centerV", "Centralizado V."); },
        centerBoth: function () { run("move.centerBoth", "Centralizado."); },
        moveToArtboardCenter: function () { run("move.artboardCenter", "Centro da prancheta."); },
        copyPosition: function () {
            PM.executeJSX("copyPosition", [], {}, function (res) {
                if (res.ok) {
                    PMUtils.setStatus("Copiado X:" + PMUtils.formatMm(res.data.xMm) +
                        " Y:" + PMUtils.formatMm(res.data.yMm), "info");
                } else {
                    PMUtils.setStatus(res.error || "Falha.", "error");
                }
            });
        },
        pastePosition: function () { run("align.pastePosition", "Posição colada."); },
        swapXY: function () { run("align.swapXY", "X/Y trocados."); },
        equalizeBounds: function () { run("align.equalizeBounds", "BB igualados."); },
        distanceBetween: function () {
            runInfo("distanceBetween", function (d) {
                return "Distância: " + PMUtils.formatMm(d.distanceMm) + " mm";
            });
        },
        snapCenter: function () { run("align.snapCenter", "Snap centro."); },
        snapCorner: function () { run("align.snapCorner", "Snap canto."); },
        distributeHorizontal: function () { run("align.distributeH", "Distribuído H."); },
        distributeVertical: function () { run("align.distributeV", "Distribuído V."); },
        alignVisualCenter: function () { run("align.visualCenter", "Centro visual."); },
        alignToArtboard: function () { run("align.toArtboard", "Alinhado à prancheta."); },
        alignToSelection: function () { run("align.toSelection", "Alinhado à seleção."); },
        alignToBounds: function () { run("align.toBounds", "Alinhado à BB."); }
    };
})();
