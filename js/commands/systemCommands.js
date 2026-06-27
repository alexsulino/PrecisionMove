/**
 * @file systemCommands.js
 * @description Comandos de sistema: undo, benchmark, prepress.
 */
var PMSystemCommands = (function () {
    "use strict";

    function registerAll() {
        PMCommandManager.register({
            id: "system.undo",
            label: "Desfazer",
            description: "Desfaz último movimento (nativo ou interno)",
            canExecute: function () { return PMHistory.getCount() > 0; },
            execute: function (params, cb) {
                var entry = params.entry || PMHistory.getLast();
                if (!entry) {
                    cb(PM.executeJSX.result(false, null, "Nada para desfazer", {}));
                    return;
                }
                function fallback() {
                    if (!entry.before) {
                        cb(PM.executeJSX.result(false, null, "Undo interno indisponível", {}));
                        return;
                    }
                    PM.executeJSX.evalRaw(
                        'PM.undoMove("' + encodeURIComponent(JSON.stringify(entry.before)) + '")',
                        {},
                        function (res) {
                            if (res.ok) {
                                PMHistory.popLast();
                                PMEventBus.emit(PMConstants.Events.HISTORY_CHANGED, null);
                            }
                            cb(res);
                        }
                    );
                }
                if (entry.nativeUndo) {
                    PM.executeJSX("undoNative", [], {}, function (res) {
                        if (res.ok) {
                            PMHistory.popLast();
                            PMEventBus.emit(PMConstants.Events.HISTORY_CHANGED, null);
                            cb(res);
                        } else { fallback(); }
                    });
                } else { fallback(); }
            }
        });

        PMCommandManager.register({
            id: "system.benchmark",
            label: "Benchmark",
            description: "Mede desempenho de movimentação",
            canExecute: function () {
                return PMConfigurationManager.get("debugMode") === true;
            },
            execute: function (params, cb) {
                PM.executeJSX("runBenchmark", [], {}, cb);
            }
        });

        PMCommandManager.register({
            id: "prepress.run",
            label: "Pré-impressão",
            description: "Executa verificações de pré-impressão",
            canExecute: function () { return true; },
            execute: function (params, cb) {
                PM.executeJSX("runPrepressChecks", [], {}, function (res) {
                    if (res.ok) {
                        PMEventBus.emit(PMConstants.Events.PREFLIGHT_FINISHED, res.data);
                    }
                    cb(res);
                });
            }
        });
    }

    return { registerAll: registerAll };
})();
