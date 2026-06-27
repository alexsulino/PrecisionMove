/**
 * Precision Move - Ferramentas de alinhamento
 */
if (typeof PM === "undefined") { var PM = {}; }

PM._storedPosition = null;

PM.findCutContourItems = function (doc) {
    var found = [];
    var pattern = /cut|contour|contorno|die|kiss/i;
    var i;
    var item;
    var swatch;
    for (i = 0; i < doc.pageItems.length; i++) {
        item = doc.pageItems[i];
        try {
            if (item.stroked && item.strokeColor && item.strokeColor.typename === "SpotColor") {
                swatch = item.strokeColor.spot.name;
                if (pattern.test(swatch)) { found.push(item); }
            }
            if (item.filled && item.fillColor && item.fillColor.typename === "SpotColor") {
                swatch = item.fillColor.spot.name;
                if (pattern.test(swatch)) { found.push(item); }
            }
        } catch (e) { /* ignorar */ }
    }
    return found;
};

PM.centerItemsOnArtboard = function (items, doc, centerH, centerV) {
    var ab = PM.getActiveArtboardRect(doc);
    var sel = PM.getUnionBounds(items);
    var dx = centerH ? ((ab.left + ab.right) / 2 - (sel.left + sel.right) / 2) : 0;
    var dy = centerV ? ((ab.top + ab.bottom) / 2 - (sel.top + sel.bottom) / 2) : 0;
    PM.translateItems(items, dx, dy);
};

PM.centerMask = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    var targets = [];
    var i;
    var item;
    for (i = 0; i < ctx.items.length; i++) {
        item = ctx.items[i];
        if (item.typename === "GroupItem" && item.clipped) {
            targets.push(item);
        }
    }
    if (targets.length === 0) {
        return '{"ok":false,"error":"Nenhuma máscara de recorte na seleção."}';
    }
    var before = PM.capturePositions(targets);
    PM._withHistory("PM Center Mask", function () {
        PM.centerItemsOnArtboard(targets, ctx.doc, true, true);
    });
    return PM._result("centerMask", { items: targets }, before, ',"nativeUndo":true');
};

PM.centerCutContour = function () {
    if (app.documents.length === 0) {
        return '{"ok":false,"error":"Nenhum documento aberto."}';
    }
    var doc = app.activeDocument;
    var items = PM.findCutContourItems(doc);
    if (items.length === 0) {
        return '{"ok":false,"error":"Nenhum objeto CutContour encontrado."}';
    }
    doc.selection = null;
    doc.selection = items;
    var before = PM.capturePositions(items);
    PM._withHistory("PM Center CutContour", function () {
        PM.centerItemsOnArtboard(items, doc, true, true);
    });
    return PM._result("centerCutContour", { items: items }, before, ',"nativeUndo":true');
};

PM.copyPosition = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    var b = PM.getUnionBounds(ctx.items);
    PM._storedPosition = {
        left: b.left,
        top: b.top,
        xMm: PM.round(PM.ptToMm(b.left)),
        yMm: PM.round(PM.ptToMm(b.top))
    };
    return '{"ok":true,"type":"copyPosition","xMm":' + PM._storedPosition.xMm +
        ',"yMm":' + PM._storedPosition.yMm + "}";
};

PM.pastePosition = function () {
    if (!PM._storedPosition) {
        return '{"ok":false,"error":"Nenhuma posição copiada."}';
    }
    return PM.moveToXY(PM._storedPosition.xMm, PM._storedPosition.yMm);
};

PM.swapXY = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    var bounds = PM.getUnionBounds(ctx.items);
    var cx = (bounds.left + bounds.right) / 2;
    var cy = (bounds.top + bounds.bottom) / 2;
    var before = PM.capturePositions(ctx.items);
    PM._withHistory("PM Swap XY", function () {
        var i;
        var b;
        var ncx;
        var ncy;
        var dx;
        var dy;
        for (i = 0; i < ctx.items.length; i++) {
            b = PM.getUnifiedBounds(ctx.items[i]);
            ncx = cx + (cy - b.top);
            ncy = cy - (b.left - cx);
            dx = ncx - (b.left + b.right) / 2;
            dy = ncy - (b.top + b.bottom) / 2;
            ctx.items[i].translate(dx, dy);
        }
    });
    return PM._result("swapXY", ctx, before, ',"nativeUndo":true');
};

PM.equalizeBounds = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    if (ctx.items.length < 2) {
        return '{"ok":false,"error":"Selecione pelo menos 2 objetos."}';
    }
    var ref = PM.getUnifiedBounds(ctx.items[0]);
    var before = PM.capturePositions(ctx.items);
    PM._withHistory("PM Equalize Bounds", function () {
        var i;
        var b;
        var sx;
        var sy;
        var cx;
        var cy;
        for (i = 1; i < ctx.items.length; i++) {
            b = PM.getUnifiedBounds(ctx.items[i]);
            sx = PM.getBoundsWidth(ref) / PM.getBoundsWidth(b);
            sy = PM.getBoundsHeight(ref) / PM.getBoundsHeight(b);
            cx = (b.left + b.right) / 2;
            cy = (b.top + b.bottom) / 2;
            ctx.items[i].resize(sx * 100, sy * 100, true, true, true, true, Transformation.CENTER, [cx, cy]);
        }
    });
    return PM._result("equalizeBounds", ctx, before, ',"nativeUndo":true');
};

PM.distanceBetween = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    if (ctx.items.length !== 2) {
        return '{"ok":false,"error":"Selecione exatamente 2 objetos."}';
    }
    var a = PM.getUnifiedBounds(ctx.items[0]);
    var b = PM.getUnifiedBounds(ctx.items[1]);
    var acx = (a.left + a.right) / 2;
    var acy = (a.top + a.bottom) / 2;
    var bcx = (b.left + b.right) / 2;
    var bcy = (b.top + b.bottom) / 2;
    var dx = PM.round(PM.ptToMm(bcx - acx));
    var dy = PM.round(PM.ptToMm(bcy - acy));
    var dist = PM.round(Math.sqrt(dx * dx + dy * dy));
    return '{"ok":true,"type":"distance","dxMm":' + dx + ',"dyMm":' + dy + ',"distanceMm":' + dist + "}";
};

PM.snapCenter = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    if (ctx.items.length !== 2) {
        return '{"ok":false,"error":"Selecione exatamente 2 objetos (referência + alvo)."}';
    }
    var ref = PM.getUnifiedBounds(ctx.items[0]);
    var target = PM.getUnifiedBounds(ctx.items[1]);
    var rcx = (ref.left + ref.right) / 2;
    var rcy = (ref.top + ref.bottom) / 2;
    var tcx = (target.left + target.right) / 2;
    var tcy = (target.top + target.bottom) / 2;
    var before = PM.capturePositions([ctx.items[1]]);
    PM._withHistory("PM Snap Center", function () {
        ctx.items[1].translate(rcx - tcx, rcy - tcy);
    });
    return PM._result("snapCenter", { items: [ctx.items[1]] }, before, ',"nativeUndo":true');
};

PM.snapCorner = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    if (ctx.items.length !== 2) {
        return '{"ok":false,"error":"Selecione exatamente 2 objetos (referência + alvo)."}';
    }
    var ref = PM.getUnifiedBounds(ctx.items[0]);
    var target = PM.getUnifiedBounds(ctx.items[1]);
    var before = PM.capturePositions([ctx.items[1]]);
    PM._withHistory("PM Snap Corner", function () {
        ctx.items[1].translate(ref.left - target.left, ref.top - target.top);
    });
    return PM._result("snapCorner", { items: [ctx.items[1]] }, before, ',"nativeUndo":true');
};
