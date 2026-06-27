/**
 * Precision Move - Utilitários ExtendScript centralizados
 * geometricBounds do Illustrator: [top, left, bottom, right]
 * Formato interno padronizado: { left, top, right, bottom }
 */

var PM = PM || {};

PM.MM_TO_PT = 2.834645669;
PM.PT_TO_MM = 1 / PM.MM_TO_PT;

PM.MOVABLE_TYPES = {
    GroupItem: true,
    PathItem: true,
    CompoundPathItem: true,
    SymbolItem: true,
    TextFrame: true,
    PlacedItem: true,
    RasterItem: true,
    PluginItem: true,
    MeshItem: true
};

PM.mmToPt = function (mm) { return mm * PM.MM_TO_PT; };
PM.ptToMm = function (pt) { return pt * PM.PT_TO_MM; };

PM.round = function (value, decimals) {
    var d = decimals !== undefined ? decimals : 3;
    var p = Math.pow(10, d);
    return Math.round(value * p) / p;
};

PM.roundMm = function (mm, decimals) {
    return PM.round(PM.ptToMm(mm), decimals);
};

PM.escapeJson = function (str) {
    if (str === null || str === undefined) { return ""; }
    return String(str)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r")
        .replace(/\t/g, "\\t");
};

/**
 * Converte geometricBounds de um item para { left, top, right, bottom }.
 * ÚNICA função autorizada a acessar geometricBounds.
 * @param {PageItem} item
 * @returns {Object|null}
 */
PM.getUnifiedBounds = function (item) {
    if (!item) { return null; }
    try {
        var gb = item.geometricBounds;
        return {
            left: gb[1],
            top: gb[0],
            right: gb[3],
            bottom: gb[2]
        };
    } catch (e) {
        return null;
    }
};

/**
 * Union bounds de múltiplos itens.
 * @param {Array} items
 * @returns {Object|null}
 */
PM.getUnionBounds = function (items) {
    if (!items || items.length === 0) { return null; }
    var left = Infinity;
    var top = -Infinity;
    var right = -Infinity;
    var bottom = Infinity;
    var i;
    var b;
    for (i = 0; i < items.length; i++) {
        b = PM.getUnifiedBounds(items[i]);
        if (!b) { continue; }
        if (b.left < left) { left = b.left; }
        if (b.top > top) { top = b.top; }
        if (b.right > right) { right = b.right; }
        if (b.bottom < bottom) { bottom = b.bottom; }
    }
    if (left === Infinity) { return null; }
    return { left: left, top: top, right: right, bottom: bottom };
};

PM.getBoundsWidth = function (b) { return b.right - b.left; };
PM.getBoundsHeight = function (b) { return b.top - b.bottom; };

PM.getActiveArtboardRect = function (doc) {
    var rect = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;
    return {
        left: Math.min(rect[0], rect[2]),
        top: Math.max(rect[1], rect[3]),
        right: Math.max(rect[0], rect[2]),
        bottom: Math.min(rect[1], rect[3])
    };
};

PM.isMovable = function (item) {
    if (!item || item.typename === "TextRange") { return false; }
    if (PM.MOVABLE_TYPES[item.typename]) { return true; }
    try {
        return typeof item.translate === "function";
    } catch (e2) {
        return false;
    }
};

PM.getActiveSelection = function () {
    if (app.documents.length === 0) {
        return { ok: false, error: "Nenhum documento aberto." };
    }
    var doc = app.activeDocument;
    var sel = doc.selection;
    if (!sel || sel.length === 0) {
        return { ok: false, error: "Nenhum objeto selecionado." };
    }
    var items = [];
    var i;
    for (i = 0; i < sel.length; i++) {
        if (PM.isMovable(sel[i])) { items.push(sel[i]); }
    }
    if (items.length === 0) {
        return { ok: false, error: "Seleção não contém objetos movíveis." };
    }
    return { ok: true, doc: doc, items: items };
};

PM.capturePositions = function (items) {
    var positions = [];
    var i;
    var b;
    for (i = 0; i < items.length; i++) {
        b = PM.getUnifiedBounds(items[i]);
        if (b) { positions.push(b); }
    }
    return positions;
};

PM.restorePositions = function (items, positions) {
    var i;
    var current;
    var dx;
    var dy;
    var count = Math.min(items.length, positions.length);
    for (i = 0; i < count; i++) {
        current = PM.getUnifiedBounds(items[i]);
        if (!current) { continue; }
        dx = positions[i].left - current.left;
        dy = positions[i].top - current.top;
        if (dx !== 0 || dy !== 0) { items[i].translate(dx, dy); }
    }
};

PM.translateItems = function (items, dxPt, dyPt) {
    if (!items || items.length === 0) { return; }
    var prev = app.redraw;
    app.redraw = false;
    var i;
    try {
        for (i = 0; i < items.length; i++) {
            items[i].translate(dxPt, dyPt);
        }
    } finally {
        app.redraw = prev;
    }
};

PM.positionsToJson = function (positions) {
    var parts = [];
    var i;
    for (i = 0; i < positions.length; i++) {
        parts.push('{"left":' + positions[i].left +
            ',"top":' + positions[i].top +
            ',"bottom":' + positions[i].bottom +
            ',"right":' + positions[i].right + "}");
    }
    return "[" + parts.join(",") + "]";
};

PM.itemSummary = function (items) {
    var names = [];
    var map = {};
    var i;
    var t;
    for (i = 0; i < items.length; i++) {
        t = items[i].typename;
        if (!map[t]) {
            map[t] = true;
            names.push(t);
        }
    }
    return names.join(", ");
};
