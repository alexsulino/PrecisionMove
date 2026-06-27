/**
 * @file prepress.jsx
 * @description Orquestrador de verificações de pré-impressão.
 */
if (typeof PM === "undefined") { var PM = {}; }

PM._serializeChecks = function (checks) {
    var parts = [];
    var allOk = true;
    var i;
    for (i = 0; i < checks.length; i++) {
        if (!checks[i].ok) { allOk = false; }
        parts.push('{"name":"' + PM.escapeJson(checks[i].name) +
            '","ok":' + checks[i].ok +
            ',"count":' + checks[i].count +
            ',"category":"' + PM.escapeJson(checks[i].category || "output") +
            '","message":"' + PM.escapeJson(checks[i].message) + '"}');
    }
    return { allOk: allOk, json: parts.join(",") };
};

PM.runPrepressChecks = function () {
    return PM.safeCall(function () {
        if (app.documents.length === 0) {
            return '{"ok":false,"error":"Nenhum documento aberto."}';
        }
        var doc = app.activeDocument;
        var checks = [
            PM._checkCutContour(doc),
            PM._checkOverprint(doc),
            PM._checkOutsideArtboard(doc),
            PM._checkNoFill(doc),
            PM._checkNoStroke(doc),
            PM._checkThinStroke(doc),
            PM._checkColorMode(doc),
            PM._checkMissingFonts(doc),
            PM._checkBrokenLinks(doc),
            PM._checkBleed(doc),
            PM._checkTransparency(doc),
            PM._checkLocked(doc),
            PM._checkHidden(doc),
            PM._checkLayers(doc),
            PM._checkEmptyMasks(doc),
            PM._checkCompoundPaths(doc)
        ];
        var r = PM._serializeChecks(checks);
        return '{"ok":true,"allOk":' + r.allOk + ',"checks":[' + r.json + "]}";
    });
};
