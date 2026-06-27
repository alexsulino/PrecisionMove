/**
 * @file moveController.js
 * @description Orquestra comandos de movimentação via CommandManager.
 */
var PMMoveController = (function () {
    "use strict";

    /**
     * @param {PM.executeJSX~JSXResult} res
     * @param {string} msg
     */
    function onResult(res, msg) {
        if (!res.ok) {
            PMUtils.setStatus(res.error || "Erro ao mover.", "error");
            return;
        }
        PMUtils.setStatus(msg, "success");
        PMEventBus.emit(PMConstants.Events.SELECTION_CHANGED, null);
        PMSelectionMonitor.refresh();
    }

    /** @param {number} dxMm @param {number} dyMm */
    function moveDelta(dxMm, dyMm) {
        PMConfig.addRecentIncrement(PMConfig.get("incrementMm"));
        PMCommandManager.execute("move.delta", { dxMm: dxMm, dyMm: dyMm }, function (res) {
            onResult(res, "Movido ΔX " + PMUtils.formatMm(dxMm) + " / ΔY " + PMUtils.formatMm(dyMm) + " mm");
        });
    }

    /** @param {string} direction @param {number} [stepMult] */
    function moveDirection(direction, stepMult) {
        var dir = PMConstants.DIRECTIONS[direction];
        if (!dir) { return; }
        var inc = PMConfig.get("incrementMm") || 0.01;
        var mult = (PMConfig.get("multiplier") || 1) * (stepMult || 1);
        moveDelta(dir.dx * inc * mult, dir.dy * inc * mult);
    }

    function moveToX(xMm) {
        if (isNaN(xMm)) { PMUtils.setStatus("X inválido.", "warning"); return; }
        PMCommandManager.execute("move.toX", { xMm: xMm }, function (res) {
            onResult(res, "X: " + PMUtils.formatMm(xMm) + " mm");
        });
    }

    function moveToY(yMm) {
        if (isNaN(yMm)) { PMUtils.setStatus("Y inválido.", "warning"); return; }
        PMCommandManager.execute("move.toY", { yMm: yMm }, function (res) {
            onResult(res, "Y: " + PMUtils.formatMm(yMm) + " mm");
        });
    }

    function moveToXY(xMm, yMm) {
        if (isNaN(xMm) || isNaN(yMm)) { PMUtils.setStatus("X/Y inválidos.", "warning"); return; }
        PMCommandManager.execute("move.toXY", { xMm: xMm, yMm: yMm }, function (res) {
            onResult(res, "X:" + PMUtils.formatMm(xMm) + " Y:" + PMUtils.formatMm(yMm));
        });
    }

    function runCmd(id, msg) {
        PMCommandManager.execute(id, {}, function (res) { onResult(res, msg); });
    }

    return {
        moveDelta: moveDelta,
        moveDirection: moveDirection,
        moveToX: moveToX,
        moveToY: moveToY,
        moveToXY: moveToXY,
        centerHorizontal: function () { runCmd("move.centerH", "Centralizado H."); },
        centerVertical: function () { runCmd("move.centerV", "Centralizado V."); },
        centerBoth: function () { runCmd("move.centerBoth", "Centralizado."); },
        moveToArtboardCenter: function () { runCmd("move.artboardCenter", "Centro da prancheta."); },
        undoLast: function () {
            PMCommandManager.undoLast(function (res) {
                if (res.ok) {
                    PMUtils.setStatus("Desfeito.", "info");
                    PMSelectionMonitor.refresh();
                } else {
                    PMUtils.setStatus(res.error || "Falha ao desfazer.", "warning");
                }
            });
        }
    };
})();
