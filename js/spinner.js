/**
 * @file spinner.js
 * @description Indicador de carregamento para operações longas.
 */
var PMSpinner = (function () {
    "use strict";

    var el = null;
    var depth = 0;

    function init() {
        el = document.getElementById("globalSpinner");
    }

    function show() {
        depth++;
        if (el) { el.classList.remove("spinner--hidden"); }
    }

    function hide() {
        depth = Math.max(0, depth - 1);
        if (depth === 0 && el) { el.classList.add("spinner--hidden"); }
    }

    /**
     * Executa operação assíncrona com spinner.
     * @param {Function} fn - recebe callback done
     */
    function wrap(fn) {
        show();
        fn(function () { hide(); });
    }

    return { init: init, show: show, hide: hide, wrap: wrap };
})();
