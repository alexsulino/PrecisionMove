/**
 * @file debug.js
 * @description Modo debug — métricas de execução e log.
 */
var PMDebug = (function () {
    "use strict";

    var enabled = false;
    var lastMetrics = {};
    var logBuffer = [];

    function isEnabled() { return enabled; }

    function setEnabled(val) {
        enabled = !!val;
        PMConfig.set("debugMode", enabled);
        if (typeof PMCSBridge !== "undefined") {
            PMCSBridge.call("setDebugMode", [enabled ? "true" : "false"]);
        }
        updatePanel();
    }

    function logError(msg) {
        var entry = PMUtils.fullTimeStamp() + " | " + msg;
        logBuffer.unshift(entry);
        if (logBuffer.length > 100) { logBuffer.length = 100; }
        if (enabled) {
            PMCSBridge.call("logError", ['"' + PMUtils.escapeForScript(msg) + '"']);
        }
    }

    /**
     * @param {string} label
     * @param {number} cepMs
     * @param {number} jsxMs
     * @param {number} count
     */
    function record(label, cepMs, jsxMs, count) {
        lastMetrics = {
            label: label,
            cepMs: cepMs,
            jsxMs: jsxMs || cepMs,
            totalMs: cepMs,
            count: count || 0,
            memory: window.performance && performance.memory ?
                Math.round(performance.memory.usedJSHeapSize / 1048576) : 0,
            time: PMUtils.timeStamp()
        };
        if (enabled) { updatePanel(); }
    }

    function updatePanel() {
        var el = document.getElementById("debugPanel");
        if (!el || !enabled) { return; }
        var m = lastMetrics;
        el.innerHTML =
            "<div>CEP: " + (m.cepMs || "—") + " ms</div>" +
            "<div>JSX: " + (m.jsxMs || "—") + " ms</div>" +
            "<div>Objetos: " + (m.count || "—") + "</div>" +
            "<div>Memória: " + (m.memory || "—") + " MB</div>" +
            "<div>Último: " + (m.label || "—") + "</div>";
    }

    function load() {
        enabled = PMConfig.get("debugMode") === true;
        updatePanel();
    }

    return {
        isEnabled: isEnabled,
        setEnabled: setEnabled,
        logError: logError,
        record: record,
        updatePanel: updatePanel,
        load: load,
        getMetrics: function () { return lastMetrics; },
        getLog: function () { return logBuffer.slice(); }
    };
})();
