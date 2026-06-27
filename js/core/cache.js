/**
 * @file cache.js
 * @description Cache de conversões, bounds e seleção.
 */
var PMCache = (function () {
    "use strict";

    var mmPtCache = {};
    var ptMmCache = {};
    var selectionCache = null;
    var selectionKey = "";

    /**
     * @param {number} mm
     * @returns {number}
     */
    function mmToPt(mm) {
        var key = String(mm);
        if (mmPtCache[key] !== undefined) { return mmPtCache[key]; }
        mmPtCache[key] = mm * PMConstants.MM_TO_PT;
        return mmPtCache[key];
    }

    /**
     * @param {number} pt
     * @returns {number}
     */
    function ptToMm(pt) {
        var key = String(pt);
        if (ptMmCache[key] !== undefined) { return ptMmCache[key]; }
        ptMmCache[key] = pt * PMConstants.PT_TO_MM;
        return ptMmCache[key];
    }

    /**
     * @param {Object} info
     * @returns {Object}
     */
    function setSelection(info) {
        selectionKey = snapshot(info);
        selectionCache = info;
        return info;
    }

    /**
     * @returns {Object|null}
     */
    function getSelection() {
        return selectionCache;
    }

    /**
     * @param {Object} info
     * @returns {string}
     */
    function snapshot(info) {
        if (!info || !info.ok) { return "none"; }
        return info.count + "|" + info.x + "|" + info.y + "|" +
            info.width + "|" + info.height;
    }

    function invalidateSelection() {
        selectionCache = null;
        selectionKey = "";
    }

    function invalidateAll() {
        invalidateSelection();
        mmPtCache = {};
        ptMmCache = {};
    }

    /**
     * @param {Object} info
     * @returns {boolean}
     */
    function isSelectionFresh(info) {
        return snapshot(info) === selectionKey && selectionCache !== null;
    }

    return {
        mmToPt: mmToPt,
        ptToMm: ptToMm,
        setSelection: setSelection,
        getSelection: getSelection,
        invalidateSelection: invalidateSelection,
        invalidateAll: invalidateAll,
        isSelectionFresh: isSelectionFresh,
        snapshot: snapshot
    };
})();
