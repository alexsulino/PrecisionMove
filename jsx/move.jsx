/**
 * @file move.jsx
 * @description Movimento, undo contínuo e benchmark.
 */
if (typeof PM === "undefined") { var PM = {}; }

PM._result = function (type, ctx, before, extra) {
    var count = ctx.items ? ctx.items.length : 0;
    var json = '{"ok":true,"type":"' + type + '","count":' + count +
        ',"summary":"' + PM.escapeJson(PM.itemSummary(ctx.items)) +
        '","before":' + PM.positionsToJson(before);
    if (extra) { json += extra; }
    return json + "}";
};

PM.moveByDeltaRaw = function (dxMm, dyMm) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        PM.translateItems(ctx.items, PM.mmToPt(dxMm), PM.mmToPt(dyMm));
        return '{"ok":true,"type":"delta","count":' + ctx.items.length + '}';
    });
};

PM.moveByDelta = function (dxMm, dyMm) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var before = PM.capturePositions(ctx.items);
        PM._withHistory("Precision Move", function () {
            PM.translateItems(ctx.items, PM.mmToPt(dxMm), PM.mmToPt(dyMm));
        });
        return PM._result("delta", ctx, before,
            ',"dxMm":' + dxMm + ',"dyMm":' + dyMm + ',"nativeUndo":true');
    });
};

PM.finalizeContinuousSession = function (encodedBefore, totalDxMm, totalDyMm) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var before = JSON.parse(decodeURIComponent(encodedBefore));
        if (!before || before.length !== ctx.items.length) {
            return '{"ok":false,"error":"Sessão contínua inválida."}';
        }
        PM.restorePositions(ctx.items, before);
        if (totalDxMm !== 0 || totalDyMm !== 0) {
            PM._withHistory("Precision Move", function () {
                PM.translateItems(ctx.items, PM.mmToPt(totalDxMm), PM.mmToPt(totalDyMm));
            });
        }
        return PM._result("delta", ctx, before,
            ',"dxMm":' + totalDxMm + ',"dyMm":' + totalDyMm +
            ',"continuous":true,"nativeUndo":true');
    });
};

PM.moveToX = function (targetXMm) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var bounds = PM.getUnionBounds(ctx.items);
        var dxPt = PM.mmToPt(targetXMm) - bounds.left;
        var before = PM.capturePositions(ctx.items);
        PM._withHistory("Precision Move to X", function () {
            PM.translateItems(ctx.items, dxPt, 0);
        });
        return PM._result("moveToX", ctx, before,
            ',"targetXMm":' + targetXMm + ',"nativeUndo":true');
    });
};

PM.moveToY = function (targetYMm) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var bounds = PM.getUnionBounds(ctx.items);
        var dyPt = PM.mmToPt(targetYMm) - bounds.top;
        var before = PM.capturePositions(ctx.items);
        PM._withHistory("Precision Move to Y", function () {
            PM.translateItems(ctx.items, 0, dyPt);
        });
        return PM._result("moveToY", ctx, before,
            ',"targetYMm":' + targetYMm + ',"nativeUndo":true');
    });
};

PM.moveToXY = function (xMm, yMm) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var bounds = PM.getUnionBounds(ctx.items);
        var dxPt = PM.mmToPt(xMm) - bounds.left;
        var dyPt = PM.mmToPt(yMm) - bounds.top;
        var before = PM.capturePositions(ctx.items);
        PM._withHistory("Precision Move", function () {
            PM.translateItems(ctx.items, dxPt, dyPt);
        });
        return PM._result("moveToXY", ctx, before,
            ',"targetXMm":' + xMm + ',"targetYMm":' + yMm + ',"nativeUndo":true');
    });
};

PM._centerOnArtboard = function (centerH, centerV, label) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var ab = PM.getActiveArtboardRect(ctx.doc);
        var sel = PM.getUnionBounds(ctx.items);
        var dxPt = centerH ? ((ab.left + ab.right) - (sel.left + sel.right)) / 2 : 0;
        var dyPt = centerV ? ((ab.top + ab.bottom) - (sel.top + sel.bottom)) / 2 : 0;
        var before = PM.capturePositions(ctx.items);
        var opType = label || (centerH && centerV ? "centerBoth" : (centerH ? "centerH" : "centerV"));
        PM._withHistory("Precision Move Center", function () {
            PM.translateItems(ctx.items, dxPt, dyPt);
        });
        return PM._result(opType, ctx, before, ',"nativeUndo":true');
    });
};

PM.centerHorizontal = function () { return PM._centerOnArtboard(true, false); };
PM.centerVertical = function () { return PM._centerOnArtboard(false, true); };
PM.centerBoth = function () { return PM._centerOnArtboard(true, true); };
PM.moveToArtboardCenter = function () { return PM._centerOnArtboard(true, true, "artboardCenter"); };

PM.undoNative = function () {
    return PM.safeCall(function () {
        return PM._undoNative() ?
            '{"ok":true,"type":"nativeUndo"}' :
            '{"ok":false,"error":"Desfazer nativo indisponível."}';
    });
};

PM.undoMove = function (encodedBefore) {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var before = JSON.parse(decodeURIComponent(encodedBefore));
        if (!before || before.length !== ctx.items.length) {
            return '{"ok":false,"error":"Selecione os mesmos objetos."}';
        }
        PM._withHistory("Precision Move Undo", function () {
            PM.restorePositions(ctx.items, before);
        });
        return '{"ok":true,"type":"internalUndo","count":' + ctx.items.length + "}";
    });
};

PM.runBenchmark = function () {
    return PM.safeCall(function () {
        var ctx = PM.getActiveSelection();
        if (!ctx.ok) {
            return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
        }
        var count = ctx.items.length;
        var t0 = new Date().getTime();
        PM.translateItems(ctx.items, PM.mmToPt(0.001), 0);
        PM.translateItems(ctx.items, PM.mmToPt(-0.001), 0);
        var ms = new Date().getTime() - t0;
        return '{"ok":true,"count":' + count + ',"ms":' + ms +
            ',"perFrame":' + (ms / Math.max(count, 1)).toFixed(3) + "}";
    });
};

PM.setDebugMode = function (enabled) {
    PM.DEBUG = enabled === true || enabled === "true";
    return '{"ok":true,"debug":' + PM.DEBUG + "}";
};
