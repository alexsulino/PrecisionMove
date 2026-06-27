/**
 * @file continuousMove.js
 * @description Movimento contínuo — 1 undo ao soltar via finalizeContinuousSession.
 */
var PMContinuousMove = (function () {
    "use strict";

    var activeDirection = null;
    var rafId = null;
    var pressStartTime = 0;
    var isRunning = false;
    var sessionBefore = null;
    var sessionTotalDx = 0;
    var sessionTotalDy = 0;
    var stepInFlight = false;
    var lastStepTime = 0;
    var keyStepMult = 1;
    var finalizePending = false;

    function getSpeedMs() {
        return Math.max(16, (PMConfig.get("continuousSpeedMs") || 50) / getAccelMultiplier());
    }

    function getAccelMultiplier() {
        if (!PMConfig.get("accelerationEnabled") || !pressStartTime) { return 1; }
        var elapsed = Date.now() - pressStartTime;
        if (elapsed >= (PMConfig.get("accelerationDelayMs") || 2000)) { return 4; }
        if (elapsed >= 1000) { return 2; }
        return 1;
    }

    function getStepDelta() {
        var dir = PMConstants.DIRECTIONS[activeDirection];
        if (!dir) { return { dx: 0, dy: 0 }; }
        var inc = PMConfig.get("incrementMm") || 0.01;
        var mult = (PMConfig.get("multiplier") || 1) * keyStepMult * getAccelMultiplier();
        return { dx: dir.dx * inc * mult, dy: dir.dy * inc * mult };
    }

    function commitUndoStep() {
        if (!sessionBefore || (sessionTotalDx === 0 && sessionTotalDy === 0)) {
            resetSession();
            return;
        }
        finalizePending = true;
        PMEventBus.emit(PMConstants.Events.MOVE_FINISHED, { continuous: true });
        var enc = encodeURIComponent(JSON.stringify(sessionBefore));
        PM.executeJSX.evalRaw(
            'PM.finalizeContinuousSession("' + enc + '",' +
            sessionTotalDx + "," + sessionTotalDy + ")",
            {},
            function (res) {
                finalizePending = false;
                if (res.ok && res.data) {
                    PMHistory.push(res.data, { incrementMm: PMConfig.get("incrementMm") });
                    PMEventBus.emit(PMConstants.Events.HISTORY_CHANGED, null);
                    PMCache.invalidateSelection();
                    PMSelectionMonitor.refresh();
                } else if (res.error) {
                    PMUtils.setStatus(res.error, "error");
                }
                resetSession();
            }
        );
    }

    function resetSession() {
        sessionBefore = null;
        sessionTotalDx = 0;
        sessionTotalDy = 0;
        keyStepMult = 1;
    }

    function doStep() {
        if (!activeDirection || stepInFlight) { return; }
        var delta = getStepDelta();
        if (delta.dx === 0 && delta.dy === 0) { return; }
        stepInFlight = true;
        PM.executeJSX("moveByDeltaRaw", [delta.dx, delta.dy], { silent: true }, function (res) {
            stepInFlight = false;
            if (res.ok) {
                sessionTotalDx += delta.dx;
                sessionTotalDy += delta.dy;
            }
        });
    }

    function loop(now) {
        if (!isRunning) { return; }
        if (!lastStepTime || now - lastStepTime >= getSpeedMs()) {
            lastStepTime = now;
            doStep();
        }
        rafId = requestAnimationFrame(loop);
    }

    function start(direction, stepMultiplier) {
        if (isRunning && activeDirection === direction) { return; }
        stop(false);
        activeDirection = direction;
        keyStepMult = stepMultiplier || 1;
        pressStartTime = Date.now();
        lastStepTime = 0;
        isRunning = true;
        PMEventBus.emit(PMConstants.Events.MOVE_STARTED, { continuous: true, direction: direction });

        PM.executeJSX("captureSelectionPositions", [], {}, function (res) {
            if (res.ok && res.data) { sessionBefore = res.data.before; }
            doStep();
            rafId = requestAnimationFrame(loop);
        });
    }

    function stop(commit) {
        if (!isRunning) { return; }
        isRunning = false;
        activeDirection = null;
        pressStartTime = 0;
        stepInFlight = false;
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (commit !== false && !finalizePending) { commitUndoStep(); }
    }

    function isActive() { return isRunning; }

    return { start: start, stop: stop, isActive: isActive };
})();
