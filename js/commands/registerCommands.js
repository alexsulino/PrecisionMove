/**
 * @file registerCommands.js
 * @description Registra todos os comandos no CommandManager.
 */
var PMRegisterCommands = (function () {
    "use strict";

    function init() {
        PMMoveCommands.registerAll();
        PMAlignCommands.registerAll();
        PMSystemCommands.registerAll();
        PMLogger.info("Comandos registrados: " + PMCommandManager.listIds().length);
    }

    return { init: init };
})();
