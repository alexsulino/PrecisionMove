/**
 * @file eventBus.js
 * @description Barramento de eventos interno desacoplado.
 */
var PMEventBus = (function () {
    "use strict";

    /** @type {Object.<string, Function[]>} */
    var listeners = {};

    /**
     * Registra ouvinte para um evento.
     * @param {string} event
     * @param {Function} handler
     * @returns {Function} unsubscribe
     */
    function on(event, handler) {
        if (!listeners[event]) { listeners[event] = []; }
        listeners[event].push(handler);
        return function () { off(event, handler); };
    }

    /**
     * Remove ouvinte.
     * @param {string} event
     * @param {Function} handler
     */
    function off(event, handler) {
        var list = listeners[event];
        if (!list) { return; }
        var i = list.indexOf(handler);
        if (i >= 0) { list.splice(i, 1); }
    }

    /**
     * Emite evento para todos os ouvintes.
     * @param {string} event
     * @param {*} [payload]
     */
    function emit(event, payload) {
        var list = listeners[event];
        if (!list) { return; }
        var copy = list.slice();
        var i;
        for (i = 0; i < copy.length; i++) {
            try { copy[i](payload); } catch (e) {
                PMLogger.error("EventBus:" + event, e.message || e);
            }
        }
    }

    /**
     * Registra ouvinte único.
     * @param {string} event
     * @param {Function} handler
     */
    function once(event, handler) {
        var wrapper = function (payload) {
            off(event, wrapper);
            handler(payload);
        };
        on(event, wrapper);
    }

    return { on: on, off: off, emit: emit, once: once };
})();
