/**
 * @file csBridge.js
 * @description Facade retrocompatível — delega a PM.executeJSX.
 * @deprecated Use PM.executeJSX ou PMCommandManager diretamente.
 */
var PMCSBridge = (function () {
    "use strict";

    function init() { PM.executeJSX.init(); }

    function wrap(method, args, cb) {
        PM.executeJSX(method, args || [], {}, function (res) {
            if (cb) { cb(res.ok ? "ok" : "error", res.data); }
        });
    }

    function evalScript(script, cb) {
        PM.executeJSX.evalRaw(script, {}, function (res) {
            if (cb) { cb(res.ok ? "ok" : "error", res.data ? JSON.stringify(res.data) : null); }
        });
    }

    function finalizeContinuous(before, dx, dy, cb) {
        var enc = encodeURIComponent(JSON.stringify(before));
        PM.executeJSX.evalRaw(
            'PM.finalizeContinuousSession("' + enc + '",' + dx + "," + dy + ")",
            {},
            function (res) { if (cb) { cb(res.ok ? "ok" : "error", res.data); } }
        );
    }

    function undoMove(before, cb) {
        PM.executeJSX.evalRaw(
            'PM.undoMove("' + encodeURIComponent(JSON.stringify(before)) + '")',
            {},
            function (res) { if (cb) { cb(res.ok ? "ok" : "error", res.data); } }
        );
    }

    return {
        init: init,
        evalScript: evalScript,
        call: wrap,
        ping: function (cb) {
            PM.executeJSX.ping(function (res) {
                if (cb) { cb(res.ok, res.data); }
            });
        },
        getSelectionInfo: function (cb) { wrap("getSelectionInfo", [], cb); },
        moveByDelta: function (dx, dy, cb) { wrap("moveByDelta", [dx, dy], cb); },
        moveByDeltaRaw: function (dx, dy, cb) { wrap("moveByDeltaRaw", [dx, dy], cb); },
        moveToX: function (x, cb) { wrap("moveToX", [x], cb); },
        moveToY: function (y, cb) { wrap("moveToY", [y], cb); },
        moveToXY: function (x, y, cb) { wrap("moveToXY", [x, y], cb); },
        centerHorizontal: function (cb) { wrap("centerHorizontal", [], cb); },
        centerVertical: function (cb) { wrap("centerVertical", [], cb); },
        centerBoth: function (cb) { wrap("centerBoth", [], cb); },
        moveToArtboardCenter: function (cb) { wrap("moveToArtboardCenter", [], cb); },
        centerMask: function (cb) { wrap("centerMask", [], cb); },
        centerCutContour: function (cb) { wrap("centerCutContour", [], cb); },
        copyPosition: function (cb) { wrap("copyPosition", [], cb); },
        pastePosition: function (cb) { wrap("pastePosition", [], cb); },
        swapXY: function (cb) { wrap("swapXY", [], cb); },
        equalizeBounds: function (cb) { wrap("equalizeBounds", [], cb); },
        distanceBetween: function (cb) { wrap("distanceBetween", [], cb); },
        snapCenter: function (cb) { wrap("snapCenter", [], cb); },
        snapCorner: function (cb) { wrap("snapCorner", [], cb); },
        distributeHorizontal: function (cb) { wrap("distributeHorizontal", [], cb); },
        distributeVertical: function (cb) { wrap("distributeVertical", [], cb); },
        alignVisualCenter: function (cb) { wrap("alignVisualCenter", [], cb); },
        alignToArtboard: function (cb) { wrap("alignToArtboard", [], cb); },
        alignToSelection: function (cb) { wrap("alignToSelection", [], cb); },
        alignToBounds: function (cb) { wrap("alignToBounds", [], cb); },
        runPrepressChecks: function (cb) { wrap("runPrepressChecks", [], cb); },
        captureSelectionPositions: function (cb) { wrap("captureSelectionPositions", [], cb); },
        undoNative: function (cb) { wrap("undoNative", [], cb); },
        undoMove: undoMove,
        finalizeContinuous: finalizeContinuous,
        runBenchmark: function (cb) { wrap("runBenchmark", [], cb); },
        setDebugMode: function (on, cb) { wrap("setDebugMode", [on ? "true" : "false"], cb); },
        addEventListener: PM.executeJSX.addHostListener,
        getInterface: PM.executeJSX.getInterface,
        isHostReady: PM.executeJSX.isHostReady
    };
})();
