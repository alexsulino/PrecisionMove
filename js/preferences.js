/**
 * @file preferences.js
 * @description Preferências persistentes v2.1.
 */
var PMPreferences = (function () {
    "use strict";

    var overlay = null;
    var fields = {};

    function cacheElements() {
        overlay = document.getElementById("prefsOverlay");
        fields = {
            increment: document.getElementById("prefIncrement"),
            multiplier: document.getElementById("prefMultiplier"),
            theme: document.getElementById("prefTheme"),
            speed: document.getElementById("prefSpeed"),
            accelDelay: document.getElementById("prefAccelDelay"),
            keyboard: document.getElementById("prefKeyboard"),
            debug: document.getElementById("prefDebug"),
            pollIdle: document.getElementById("prefPollIdle")
        };
    }

    function loadFields() {
        var c = PMConfig.getAll();
        fields.increment.value = c.incrementMm;
        fields.multiplier.value = c.multiplier;
        fields.theme.value = c.theme || "dark";
        fields.speed.value = c.continuousSpeedMs;
        fields.accelDelay.value = c.accelerationDelayMs;
        fields.keyboard.checked = c.keyboardShortcutsEnabled;
        fields.debug.checked = c.debugMode === true;
        fields.pollIdle.value = c.selectionPollIdleMs;
    }

    function applyTheme(theme) {
        document.body.className = theme === "dark" ? "theme-dark" : "theme-dark";
    }

    function open() {
        loadFields();
        overlay.classList.remove("overlay--hidden");
        overlay.setAttribute("aria-hidden", "false");
    }

    function close() {
        overlay.classList.add("overlay--hidden");
        overlay.setAttribute("aria-hidden", "true");
    }

    function save() {
        PMConfig.update({
            incrementMm: parseFloat(fields.increment.value, 10),
            multiplier: parseInt(fields.multiplier.value, 10),
            theme: fields.theme.value,
            continuousSpeedMs: parseInt(fields.speed.value, 10),
            accelerationDelayMs: parseInt(fields.accelDelay.value, 10),
            keyboardShortcutsEnabled: fields.keyboard.checked,
            debugMode: fields.debug.checked,
            selectionPollIdleMs: parseInt(fields.pollIdle.value, 10)
        });
        applyTheme(fields.theme.value);
        PMDebug.setEnabled(fields.debug.checked);
        fields.keyboard.checked ? PMKeyboardShortcuts.bind() : PMKeyboardShortcuts.unbind();
        PMStatusBar.setDefaultTimeout(PMConfig.get("statusTimeoutMs"));
        close();
        PMUtils.setStatus("Preferências salvas.", "success");
    }

    function bindEvents() {
        document.getElementById("btnPreferences").addEventListener("click", open);
        document.getElementById("btnClosePrefs").addEventListener("click", close);
        document.getElementById("btnCancelPrefs").addEventListener("click", close);
        document.getElementById("btnSavePrefs").addEventListener("click", save);
        overlay.addEventListener("click", function (e) {
            if (e.target === overlay) { close(); }
        });
    }

    function init() {
        cacheElements();
        bindEvents();
        applyTheme(PMConfig.get("theme"));
    }

    return { init: init, open: open, close: close };
})();
