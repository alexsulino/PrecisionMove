/**
 * @file selectionMonitor.js
 * @description Monitor de seleção via eventos + fallback mínimo.
 */
var PMSelectionMonitor = (function () {
    "use strict";

    var fallbackTimer = null;
    var idlePollMs = 5000;

    function fetchSelection() {
        PM.executeJSX("getSelectionInfo", [], { silent: true }, function (res) {
            if (!res.ok || !res.data) { return; }
            if (PMCache.isSelectionFresh(res.data)) { return; }
            PMCache.setSelection(res.data);
            PMEventBus.emit(PMConstants.Events.SELECTION_CHANGED, res.data);
        });
    }

    function scheduleFallback() {
        if (fallbackTimer) { clearTimeout(fallbackTimer); }
        fallbackTimer = setTimeout(function () {
            fetchSelection();
            scheduleFallback();
        }, idlePollMs);
    }

    function refresh() {
        PMCache.invalidateSelection();
        fetchSelection();
    }

    function bindEvents() {
        var handler = function () { refresh(); };
        var types = [
            "com.adobe.csxs.events.documentSelectionChanged",
            "documentAfterActivate",
            "com.adobe.csxs.events.documentChanged"
        ];
        var i;
        for (i = 0; i < types.length; i++) {
            PM.executeJSX.addHostListener(types[i], handler);
        }
        window.addEventListener("focus", refresh);
    }

    /**
     * @param {Function} onUpdate
     */
    function start(onUpdate) {
        idlePollMs = PMConfig.get("selectionPollIdleMs") || 5000;
        PMEventBus.on(PMConstants.Events.SELECTION_CHANGED, onUpdate);
        bindEvents();
        fetchSelection();
        scheduleFallback();
    }

    function stop() {
        if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = null;
        }
    }

    return { start: start, stop: stop, refresh: refresh, bindEvents: bindEvents };
})();
