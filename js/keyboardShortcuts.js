/**
 * Precision Move - Atalhos de teclado com modificadores
 */
var PMKeyboardShortcuts = (function () {
    "use strict";

    var bound = false;
    var keyMap = { 38: "up", 40: "down", 37: "left", 39: "right" };
    var activeKey = null;

    function isPanelFocused() {
        var active = document.activeElement;
        if (!active || active === document.body) { return true; }
        return document.getElementById("app").contains(active);
    }

    function getStepMultiplier(e) {
        if (e.ctrlKey && e.shiftKey) { return PMConstants.KEY_STEP.ctrlShift; }
        if (e.ctrlKey) { return PMConstants.KEY_STEP.ctrl; }
        if (e.altKey) { return PMConstants.KEY_STEP.alt; }
        if (e.shiftKey) { return PMConstants.KEY_STEP.shift; }
        return PMConstants.KEY_STEP.normal;
    }

    function onKeyDown(e) {
        if (!PMConfig.get("keyboardShortcutsEnabled")) { return; }
        if (!isPanelFocused()) { return; }
        var direction = keyMap[e.keyCode];
        if (!direction) { return; }

        e.preventDefault();
        e.stopPropagation();

        var mult = getStepMultiplier(e);
        if (!PMContinuousMove.isActive()) {
            activeKey = e.keyCode;
            PMContinuousMove.start(direction, mult);
        }
    }

    function onKeyUp(e) {
        var direction = keyMap[e.keyCode];
        if (direction && (PMContinuousMove.isActive() || activeKey === e.keyCode)) {
            PMContinuousMove.stop();
            activeKey = null;
        }
    }

    function bind() {
        if (bound) { return; }
        document.addEventListener("keydown", onKeyDown, true);
        document.addEventListener("keyup", onKeyUp, true);
        bound = true;
    }

    function unbind() {
        if (!bound) { return; }
        document.removeEventListener("keydown", onKeyDown, true);
        document.removeEventListener("keyup", onKeyUp, true);
        bound = false;
    }

    return { bind: bind, unbind: unbind };
})();
