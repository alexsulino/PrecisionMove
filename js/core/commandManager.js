/**
 * @file commandManager.js
 * @description Registro centralizado de comandos com execute/undo.
 */
var PMCommandManager = (function () {
    "use strict";

    /** @type {Object.<string, Object>} */
    var registry = {};
    /** @type {Object|null} */
    var lastContext = null;

    /**
     * @typedef {Object} PMCommand
     * @property {string} id
     * @property {string} label
     * @property {string} description
     * @property {Function} canExecute
     * @property {Function} execute
     * @property {Function} [undo]
     */

    /**
     * @param {PMCommand} command
     */
    function register(command) {
        if (!command || !command.id) {
            PMLogger.error("CommandManager.register", "id obrigatório");
            return;
        }
        registry[command.id] = command;
        PMLogger.debug("Comando registrado: " + command.id);
    }

    /**
     * @param {string} id
     * @returns {PMCommand|null}
     */
    function get(id) { return registry[id] || null; }

    /**
     * @param {string} id
     * @param {Object} [params]
     * @returns {boolean}
     */
    function canExecute(id, params) {
        var cmd = get(id);
        if (!cmd) { return false; }
        try { return cmd.canExecute(params || {}) !== false; } catch (e) { return false; }
    }

    /**
     * @param {string} id
     * @param {Object} params
     * @param {Function} callback
     */
    function execute(id, params, callback) {
        var cmd = get(id);
        if (!cmd) {
            callback(PM.executeJSX.result(false, null, "Comando desconhecido: " + id, {}));
            return;
        }
        if (!canExecute(id, params)) {
            callback(PM.executeJSX.result(false, null, "Comando indisponível: " + cmd.label, {}));
            return;
        }

        PMEventBus.emit(PMConstants.Events.MOVE_STARTED, { id: id, params: params });
        PMSpinner.show();

        cmd.execute(params || {}, function (res) {
            PMSpinner.hide();
            lastContext = { id: id, params: params, result: res };

            if (res.ok) {
                PMEventBus.emit(PMConstants.Events.MOVE_FINISHED, res);
                if (res.data && res.data.nativeUndo) {
                    PMHistory.push(res.data, { incrementMm: PMConfig.get("incrementMm") });
                }
                PMCache.invalidateSelection();
                PMEventBus.emit(PMConstants.Events.HISTORY_CHANGED, null);
            }

            if (callback) { callback(res); }
        });
    }

    /**
     * @param {Function} callback
     */
    function undoLast(callback) {
        var entry = PMHistory.getLast();
        if (!entry) {
            callback(PM.executeJSX.result(false, null, "Nada para desfazer", {}));
            return;
        }

        var undoCmd = get("system.undo");
        if (undoCmd) {
            undoCmd.execute({ entry: entry }, callback);
        } else if (callback) {
            callback(PM.executeJSX.result(false, null, "Undo não registrado", {}));
        }
    }

    /** @returns {string[]} */
    function listIds() {
        var ids = [];
        var k;
        for (k in registry) {
            if (registry.hasOwnProperty(k)) { ids.push(k); }
        }
        return ids;
    }

    return {
        register: register,
        get: get,
        canExecute: canExecute,
        execute: execute,
        undoLast: undoLast,
        listIds: listIds
    };
})();
