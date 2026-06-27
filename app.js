/**
 * @file app.js
 * @description Bootstrap Precision Move v3.0
 */
(function () {
    "use strict";

    function bootstrap() {
        PMErrorHandler.installGlobal();
        PM.executeJSX.init();
        PMConfigurationManager.load();
        PMRegisterCommands.init();

        PMStatusBar.init();
        PMSpinner.init();
        PMDebug.load();
        PMHistory.init();
        PMTabs.init();
        PMUI.init();
        PMFavorites.init();
        PMPreferences.init();
        PMPrepressController.init();
        PMBenchmark.init();

        if (PMConfig.get("debugMode")) {
            PMLogger.setLevelByName("DEBUG");
            PMDebug.setEnabled(true);
        }

        PMStatusBar.setDefaultTimeout(PMConfig.get("statusTimeoutMs"));
        PMHistory.setMaxItems(PMConfig.get("historyMaxItems"));

        if (PMConfig.get("keyboardShortcutsEnabled")) {
            PMKeyboardShortcuts.bind();
        }

        PM.executeJSX.ping(function (res) {
            PMUtils.setStatus(
                res.ok ? "Precision Move v" + PMConstants.VERSION + " pronto." :
                    "Aguardando Illustrator...",
                res.ok ? "success" : "warning", res.ok ? 3000 : 6000);
            PMLogger.info("Ping host", res.ok ? "ok" : "fail");
        });

        PMSelectionMonitor.start(function (info) {
            PMUI.updateCoordinates(info);
        });

        PMConfigurationManager.onChange(function () {
            PMUI.renderIncrements();
            PMUI.renderMultipliers();
            PMUI.renderRecentIncrements();
            PMBenchmark.updateVisibility();
        });

        PMLogger.info("Bootstrap v" + PMConstants.VERSION + " completo");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bootstrap);
    } else {
        bootstrap();
    }
})();
