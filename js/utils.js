/**
 * Precision Move - Utilitário global (Utils)
 * Funções compartilhadas entre todos os módulos do painel.
 */
var PMUtils = (function () {
    "use strict";

    var MM_TO_PT = 2.834645669;
    var PT_TO_MM = 1 / MM_TO_PT;

    function mmToPt(mm) { return mm * MM_TO_PT; }
    function ptToMm(pt) { return pt * PT_TO_MM; }

    function round(value, decimals) {
        var d = decimals !== undefined ? decimals : 3;
        var p = Math.pow(10, d);
        return Math.round(value * p) / p;
    }

    function clamp(value, min, max) {
        if (value < min) { return min; }
        if (value > max) { return max; }
        return value;
    }

    function formatMm(value, decimals) {
        if (isNaN(value)) { return "—"; }
        return round(Number(value), decimals !== undefined ? decimals : 3).toFixed(decimals || 3);
    }

    function parseJson(str) {
        if (!str || typeof str !== "string") { return null; }
        try { return JSON.parse(str); } catch (e) { return null; }
    }

    function escapeForScript(str) {
        return String(str)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"')
            .replace(/\n/g, "\\n")
            .replace(/\r/g, "\\r");
    }

    function debounce(fn, delay) {
        var timer = null;
        return function () {
            var ctx = this;
            var args = arguments;
            clearTimeout(timer);
            timer = setTimeout(function () { fn.apply(ctx, args); }, delay);
        };
    }

    function shallowClone(obj) {
        var copy = {};
        var key;
        for (key in obj) {
            if (obj.hasOwnProperty(key)) { copy[key] = obj[key]; }
        }
        return copy;
    }

    function mergeSettings(defaults, partial) {
        var result = shallowClone(defaults);
        var key;
        if (partial) {
            for (key in partial) {
                if (partial.hasOwnProperty(key) && partial[key] !== undefined) {
                    result[key] = partial[key];
                }
            }
        }
        return result;
    }

    function timeStamp() {
        var d = new Date();
        var pad = function (n) { return n < 10 ? "0" + n : String(n); };
        return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    }

    function fullTimeStamp() {
        var d = new Date();
        var pad = function (n) { return n < 10 ? "0" + n : String(n); };
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
            " " + timeStamp();
    }

    function directionLabel(dx, dy) {
        if (Math.abs(dx) >= Math.abs(dy)) {
            return dx >= 0 ? "Direita" : "Esquerda";
        }
        return dy >= 0 ? "Cima" : "Baixo";
    }

    /**
     * Exibe mensagem na barra de status (wrapper unificado).
     */
    function setStatus(message, type, timeoutMs) {
        if (typeof PMStatusBar !== "undefined") {
            PMStatusBar.show(message, type, timeoutMs);
        }
    }

    return {
        MM_TO_PT: MM_TO_PT,
        PT_TO_MM: PT_TO_MM,
        mmToPt: mmToPt,
        ptToMm: ptToMm,
        round: round,
        clamp: clamp,
        formatMm: formatMm,
        parseJson: parseJson,
        escapeForScript: escapeForScript,
        debounce: debounce,
        shallowClone: shallowClone,
        mergeSettings: mergeSettings,
        timeStamp: timeStamp,
        fullTimeStamp: fullTimeStamp,
        directionLabel: directionLabel,
        setStatus: setStatus
    };
})();
