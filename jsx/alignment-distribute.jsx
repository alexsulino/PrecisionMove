/**
 * @file alignment-distribute.jsx
 * @description Distribuição e alinhamento avançado.
 */
if (typeof PM === "undefined") { var PM = {}; }

/** @param {Array} items @param {string} axis 'h'|'v' */
PM._distribute = function (items, axis) {
    if (items.length < 3) {
        return '{"ok":false,"error":"Selecione 3 ou mais objetos."}';
    }
    var sorted = [];
    var i, b, key;
    for (i = 0; i < items.length; i++) {
        b = PM.getUnifiedBounds(items[i]);
        key = axis === "h" ? b.left : b.top;
        sorted.push({ item: items[i], bounds: b, key: key });
    }
    sorted.sort(function (a, c) { return a.key - c.key; });
    var first = sorted[0].bounds;
    var last = sorted[sorted.length - 1].bounds;
    var span = axis === "h" ?
        (last.left - first.left) : (first.top - last.top);
    var step = span / (sorted.length - 1);
    var before = PM.capturePositions(items);
    PM._withHistory("PM Distribute", function () {
        var j, target, cx, cy, dx, dy;
        for (j = 1; j < sorted.length - 1; j++) {
            if (axis === "h") {
                target = first.left + step * j;
                cx = (sorted[j].bounds.left + sorted[j].bounds.right) / 2;
                sorted[j].item.translate(target - cx, 0);
            } else {
                target = first.top - step * j;
                cy = (sorted[j].bounds.top + sorted[j].bounds.bottom) / 2;
                sorted[j].item.translate(0, target - cy);
            }
        }
    });
    var type = axis === "h" ? "distributeH" : "distributeV";
    return PM._result(type, { items: items }, before, ',"nativeUndo":true');
};

PM.distributeHorizontal = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    return PM._distribute(ctx.items, "h");
};

PM.distributeVertical = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    return PM._distribute(ctx.items, "v");
};

/**
 * Alinha seleção a referência: artboard|selection|bounds|visual
 * @param {string} target
 * @param {string} axis h|v|both
 */
PM._alignTo = function (target, axis) {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    var refBounds;
    if (target === "artboard") {
        refBounds = PM.getActiveArtboardRect(ctx.doc);
    } else if (target === "selection" && ctx.items.length > 1) {
        refBounds = PM.getUnionBounds([ctx.items[0]]);
    } else {
        refBounds = PM.getUnionBounds(ctx.items);
    }
    var sel = PM.getUnionBounds(ctx.items);
    var refCx = (refBounds.left + refBounds.right) / 2;
    var refCy = (refBounds.top + refBounds.bottom) / 2;
    var selCx = (sel.left + sel.right) / 2;
    var selCy = (sel.top + sel.bottom) / 2;
    var dx = (axis === "h" || axis === "both") ? refCx - selCx : 0;
    var dy = (axis === "v" || axis === "both") ? refCy - selCy : 0;
    var before = PM.capturePositions(ctx.items);
    PM._withHistory("PM Align " + target, function () {
        PM.translateItems(ctx.items, dx, dy);
    });
    return PM._result("align" + target, ctx, before, ',"nativeUndo":true');
};

PM.alignVisualCenter = function () { return PM._alignTo("bounds", "both"); };
PM.alignToArtboard = function () { return PM._alignTo("artboard", "both"); };
PM.alignToSelection = function () { return PM._alignTo("selection", "both"); };
PM.alignToBounds = function () { return PM._alignTo("bounds", "both"); };
