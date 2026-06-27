/**
 * @file executeJSX.js
 * @description Único ponto de comunicação CEP ↔ ExtendScript.
 */
var PM = window.PM || {};

PM.executeJSX = (function () {
    "use strict";

    var csInterface = null;
    var hostReady = false;
    var DEFAULT_TIMEOUT = 30000;
    var pendingId = 0;

    /**
     * @typedef {Object} JSXResult
     * @property {boolean} ok
     * @property {Object|null} data
     * @property {string|null} error
     * @property {Object} meta
     */

    /**
     * @param {boolean} ok
     * @param {Object|null} data
     * @param {string|null} error
     * @param {Object} meta
     * @returns {JSXResult}
     */
    function result(ok, data, error, meta) {
        return {
            ok: ok,
            data: data || null,
            error: error || null,
            meta: meta || {}
        };
    }

    /** Inicializa CSInterface. */
    function init() {
        csInterface = new CSInterface();
        PMLogger.info("PM.executeJSX inicializado");
    }

    /**
     * Executa script raw com timeout.
     * @param {string} script
     * @param {Object} [options]
     * @param {Function} callback
     */
    function evalRaw(script, options, callback) {
        if (typeof options === "function") {
            callback = options;
            options = {};
        }
        if (!csInterface) {
            callback(result(false, null, "CSInterface não inicializado", {}));
            return;
        }

        var timeoutMs = options.timeout || DEFAULT_TIMEOUT;
        var silent = options.silent === true;
        var t0 = Date.now();
        var id = ++pendingId;
        var done = false;

        var timer = setTimeout(function () {
            if (done) { return; }
            done = true;
            var meta = { cepMs: Date.now() - t0, timedOut: true, id: id };
            PMLogger.error("JSX timeout", script.substring(0, 60));
            callback(result(false, null, "Timeout JSX (" + timeoutMs + "ms)", meta));
        }, timeoutMs);

        try {
            csInterface.evalScript(script, function (raw) {
                if (done) { return; }
                done = true;
                clearTimeout(timer);
                var cepMs = Date.now() - t0;

                if (!raw || raw === "EvalScript error.") {
                    if (!silent) { PMLogger.error("EvalScript error", script.substring(0, 60)); }
                    callback(result(false, null, "EvalScript error.", { cepMs: cepMs, id: id }));
                    return;
                }

                var data = PMUtils.parseJson(raw);
                if (!data) {
                    callback(result(false, null, "Resposta JSX inválida.", { cepMs: cepMs, raw: raw }));
                    return;
                }

                var meta = {
                    cepMs: cepMs,
                    jsxMs: data._jsxMs || cepMs,
                    count: data.count || 0,
                    id: id
                };

                if (PMConfigurationManager && PMConfigurationManager.get("debugMode")) {
                    PMDebug.record(script.substring(0, 40), cepMs, meta.jsxMs, meta.count);
                }

                if (data.ok === false) {
                    callback(result(false, data, data.error || "Erro JSX", meta));
                    return;
                }

                callback(result(true, data, null, meta));
            });
        } catch (e) {
            if (!done) {
                done = true;
                clearTimeout(timer);
                callback(result(false, null, e.message, { cepMs: Date.now() - t0 }));
            }
        }
    }

    /**
     * Invoca PM.metodo(args) no ExtendScript.
     * @param {string} method
     * @param {Array} [args]
     * @param {Object} [options]
     * @param {Function} callback
     */
    function executeJSX(method, args, options, callback) {
        if (typeof options === "function") {
            callback = options;
            options = {};
        }
        args = args || [];
        var argStr = args.join(",");
        evalRaw("PM." + method + "(" + argStr + ")", options, callback);
    }

    /**
     * @param {Function} callback
     */
    function ping(callback) {
        executeJSX("ping", [], {}, function (res) {
            hostReady = res.ok;
            if (callback) { callback(res); }
        });
    }

    /**
     * @param {string} type
     * @param {Function} handler
     */
    function addHostListener(type, handler) {
        if (csInterface) { csInterface.addEventListener(type, handler); }
    }

    /** @returns {boolean} */
    function isHostReady() { return hostReady; }

    /** @returns {CSInterface|null} */
    function getInterface() { return csInterface; }

    executeJSX.init = init;
    executeJSX.evalRaw = evalRaw;
    executeJSX.ping = ping;
    executeJSX.addHostListener = addHostListener;
    executeJSX.isHostReady = isHostReady;
    executeJSX.getInterface = getInterface;
    executeJSX.result = result;

    return executeJSX;
})();
