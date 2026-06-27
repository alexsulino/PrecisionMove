/**
 * @file constants.js
 * @description Constantes globais — Precision Move v3.0
 */
var PMConstants = (function () {
    "use strict";

    return {
        VERSION: "3.0.0",
        MM_TO_PT: 2.834645669,
        PT_TO_MM: 1 / 2.834645669,
        INCREMENTS_MM: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
        MULTIPLIERS: [1, 5, 10, 20, 50, 100],
        DIRECTIONS: {
            up:    { dx: 0, dy: 1,  label: "Cima" },
            down:  { dx: 0, dy: -1, label: "Baixo" },
            left:  { dx: -1, dy: 0, label: "Esquerda" },
            right: { dx: 1,  dy: 0, label: "Direita" }
        },
        KEY_STEP: { normal: 1, alt: 5, shift: 10, ctrl: 20, ctrlShift: 100 },
        STORAGE_KEY: "precisionMove_config_v3",
        HISTORY_KEY: "precisionMove_history_v3",
        HISTORY_MAX: 100,
        RECENT_INCREMENTS_MAX: 8,
        FAVORITES_MAX: 8,
        Events: {
            SELECTION_CHANGED: "SelectionChanged",
            SETTINGS_CHANGED: "SettingsChanged",
            HISTORY_CHANGED: "HistoryChanged",
            STATUS_CHANGED: "StatusChanged",
            PREFLIGHT_FINISHED: "PreflightFinished",
            MOVE_STARTED: "MoveStarted",
            MOVE_FINISHED: "MoveFinished"
        },
        PrepressCategories: {
            OUTPUT: "output",
            COLOR: "color",
            STRUCTURE: "structure",
            LAYERS: "layers"
        },
        DEFAULT_SETTINGS: {
            configVersion: 3,
            incrementMm: 0.01,
            multiplier: 1,
            theme: "dark",
            continuousSpeedMs: 50,
            accelerationEnabled: true,
            accelerationDelayMs: 2000,
            recentIncrements: [0.01, 0.05, 0.1],
            favorites: [0.001, 0.01, 0.1],
            prepressFavorites: ["CutContour", "Overprint", "Fora da prancheta"],
            keyboardShortcutsEnabled: true,
            selectionPollIdleMs: 5000,
            statusTimeoutMs: 4000,
            historyMaxItems: 100,
            activeTab: "move",
            debugMode: false,
            panelWidth: 320,
            panelHeight: 620
        }
    };
})();
