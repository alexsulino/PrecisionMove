/**
 * @file compat.jsx
 * @description Fallbacks de API para Illustrator CC 2020–2022.
 */
var PM = PM || {};

PM.DEBUG = false;
PM.extensionPath = "";

/**
 * Executa fn dentro de suspendHistory ou direto (fallback).
 * @param {string} label
 * @param {Function} fn
 */
PM._withHistory = function (label, fn) {
    var doc = app.activeDocument;
    try {
        if (doc && typeof doc.suspendHistory === "function") {
            doc.suspendHistory(label, fn);
            return;
        }
    } catch (e1) { PM.logError("suspendHistory: " + e1.message); }
    fn();
};

/**
 * Desfazer nativo com fallback.
 * @returns {boolean}
 */
PM._undoNative = function () {
    try {
        app.executeMenuCommand("undo");
        return true;
    } catch (e) {
        try {
            app.executeMenuCommand("Undo");
            return true;
        } catch (e2) { return false; }
    }
};

/**
 * Registra erro em logs/error.log (modo debug).
 * @param {string} msg
 */
PM.logError = function (msg) {
    if (!PM.DEBUG || !PM.extensionPath) { return; }
    try {
        var folder = new Folder(PM.extensionPath + "/logs");
        if (!folder.exists) { folder.create(); }
        var f = new File(folder.fsName + "/error.log");
        f.open("a");
        f.writeln(new Date().toUTCString() + " | " + msg);
        f.close();
    } catch (e) { /* silencioso */ }
};

PM.logPanelError = function (msg) {
    PM.logError(msg);
    return '{"ok":true}';
};

/**
 * Wrapper seguro para métodos PM — nunca lança exceção.
 * @param {Function} fn
 * @returns {string} JSON
 */
PM.safeCall = function (fn) {
    try {
        return fn();
    } catch (e) {
        PM.logError(e.message + " line:" + e.line);
        return '{"ok":false,"error":"' + PM.escapeJson(e.message) + '"}';
    }
};
