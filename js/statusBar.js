/**
 * Precision Move - Barra de status inferior
 */
var PMStatusBar = (function () {
    "use strict";

    var el = null;
    var hideTimer = null;
    var defaultTimeout = 4000;

    /**
     * Inicializa referência DOM.
     */
    function init() {
        el = document.getElementById("statusMessage");
    }

    /**
     * Remove classes de tipo da mensagem.
     */
    function clearClasses() {
        if (!el) {
            return;
        }
        el.classList.remove(
            "status-bar__message--success",
            "status-bar__message--error",
            "status-bar__message--warning",
            "status-bar__message--info"
        );
    }

    /**
     * Exibe mensagem na barra de status.
     * @param {string} message
     * @param {string} [type] - success|error|warning|info
     * @param {number} [timeoutMs]
     */
    function show(message, type, timeoutMs) {
        if (!el) {
            return;
        }
        clearTimeout(hideTimer);
        clearClasses();
        el.textContent = message;
        if (type) {
            el.classList.add("status-bar__message--" + type);
        }
        var timeout = timeoutMs !== undefined ? timeoutMs : defaultTimeout;
        if (timeout > 0) {
            hideTimer = setTimeout(function () {
                el.textContent = "Pronto";
                clearClasses();
                if (typeof PMEventBus !== "undefined") {
                    PMEventBus.emit(PMConstants.Events.STATUS_CHANGED, { message: "Pronto" });
                }
            }, timeout);
        }
        if (typeof PMEventBus !== "undefined") {
            PMEventBus.emit(PMConstants.Events.STATUS_CHANGED, {
                message: message, type: type || "info"
            });
        }
    }

    /**
     * Define timeout padrão a partir das configurações.
     * @param {number} ms
     */
    function setDefaultTimeout(ms) {
        defaultTimeout = ms;
    }

    return {
        init: init,
        show: show,
        setDefaultTimeout: setDefaultTimeout
    };
})();
