/**
 * Precision Move - Seleção e coordenadas
 */
if (typeof PM === "undefined") { var PM = {}; }

PM.getSelectionInfo = function () {
    if (app.documents.length === 0) {
        return '{"ok":false,"error":"Nenhum documento aberto.","count":0}';
    }
    var sel = app.activeDocument.selection;
    if (!sel || sel.length === 0) {
        return '{"ok":true,"count":0,"x":0,"y":0,"width":0,"height":0,"types":[],"summary":""}';
    }

    var items = [];
    var types = [];
    var typeMap = {};
    var i;
    var t;

    for (i = 0; i < sel.length; i++) {
        if (PM.isMovable(sel[i])) {
            items.push(sel[i]);
            t = sel[i].typename;
            if (!typeMap[t]) {
                typeMap[t] = true;
                types.push(t);
            }
        }
    }

    if (items.length === 0) {
        return '{"ok":true,"count":0,"x":0,"y":0,"width":0,"height":0,"types":[],"summary":""}';
    }

    var bounds = PM.getUnionBounds(items);
    if (!bounds) {
        return '{"ok":false,"error":"Não foi possível ler os bounds.","count":' + items.length + "}";
    }

    var xMm = PM.round(PM.ptToMm(bounds.left));
    var yMm = PM.round(PM.ptToMm(bounds.top));
    var wMm = PM.round(PM.ptToMm(PM.getBoundsWidth(bounds)));
    var hMm = PM.round(PM.ptToMm(PM.getBoundsHeight(bounds)));
    var typesJson = '["' + types.join('","') + '"]';
    var summary = PM.escapeJson(PM.itemSummary(items));

    return '{"ok":true,"count":' + items.length +
        ',"x":' + xMm + ',"y":' + yMm +
        ',"width":' + wMm + ',"height":' + hMm +
        ',"types":' + typesJson + ',"summary":"' + summary + '"}';
};

PM.ping = function () {
    return '{"ok":true,"version":"2.1.0","host":"' + PM.escapeJson(app.name) + '"}';
};

PM.captureSelectionPositions = function () {
    var ctx = PM.getActiveSelection();
    if (!ctx.ok) {
        return '{"ok":false,"error":"' + PM.escapeJson(ctx.error) + '"}';
    }
    return '{"ok":true,"count":' + ctx.items.length +
        ',"summary":"' + PM.escapeJson(PM.itemSummary(ctx.items)) +
        '","before":' + PM.positionsToJson(PM.capturePositions(ctx.items)) + "}";
};
