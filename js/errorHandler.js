/**
 * @file errorHandler.js
 * @description Tratamento global de erros — nunca interrompe o plugin.
 */
var PMErrorHandler = (function () {
    "use strict";

    /**
     * Registra e exibe erro de forma segura.
     * @param {string} context
     * @param {Error|string} err
     */
    function handle(context, err) {
        var msg = err && err.message ? err.message : String(err || "Erro desconhecido");
        var full = context + ": " + msg;
        try {
            if (typeof PMUtils !== "undefined") {
                PMUtils.setStatus(full, "error", 6000);
            }
            if (typeof PMDebug !== "undefined") {
                PMDebug.logError(full);
            }
        } catch (e) { /* último recurso */ }
    }

    /**
     * Executa fn com try/catch.
     * @param {string} context
     * @param {Function} fn
     * @returns {*}
     */
    function wrap(context, fn) {
        try {
            return fn();
        } catch (e) {
            handle(context, e);
            return null;
        }
    }

    /**
     * Envolve callback de bridge CEP.
     * @param {string} context
     * @param {Function} fn
     * @param {Function} callback
     */
    function wrapAsync(context, fn, callback) {
        try {
            fn(function (status, data) {
                try {
                    if (callback) { callback(status, data); }
                } catch (cbErr) {
                    handle(context + " callback", cbErr);
                }
            });
        } catch (e) {
            handle(context, e);
            if (callback) { callback("error", null); }
        }
    }

    /**
     * Instala handlers globais de erro.
     */
    function installGlobal() {
        window.onerror = function (msg, url, line) {
            handle("Global", msg + " (" + line + ")");
            return true;
        };
    }

    return { handle: handle, wrap: wrap, wrapAsync: wrapAsync, installGlobal: installGlobal };
})();
