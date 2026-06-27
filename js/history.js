/**
 * @file history.js
 * @description Histórico com exportação, pesquisa e limpeza.
 */
var PMHistory = (function () {
    "use strict";

    var entries = [];
    var filtered = null;
    var maxItems = 100;
    var listEl = null;
    var searchEl = null;

    function load() {
        try {
            var raw = localStorage.getItem(PMConstants.HISTORY_KEY);
            if (raw) { entries = JSON.parse(raw); }
        } catch (e) { entries = []; }
    }

    function save() {
        try {
            localStorage.setItem(PMConstants.HISTORY_KEY, JSON.stringify(entries));
        } catch (e2) { PMErrorHandler.handle("History.save", e2); }
    }

    function init() {
        listEl = document.getElementById("historyList");
        searchEl = document.getElementById("historySearch");
        maxItems = PMConfig.get("historyMaxItems") || 100;
        load();
        if (searchEl) {
            searchEl.addEventListener("input", function () {
                search(searchEl.value);
            });
        }
        render();
    }

    function setMaxItems(max) {
        maxItems = max;
        if (entries.length > maxItems) {
            entries.length = maxItems;
            save();
        }
        render();
    }

    function resolveDirection(data) {
        if (data.direction) { return data.direction; }
        if (data.type === "delta") {
            return PMUtils.directionLabel(data.dxMm || 0, data.dyMm || 0);
        }
        return "—";
    }

    function buildEntry(data, meta) {
        var inc = meta && meta.incrementMm !== undefined ?
            meta.incrementMm : PMConfig.get("incrementMm");
        var entry = {
            type: data.type, count: data.count, before: data.before,
            nativeUndo: data.nativeUndo === true,
            dxMm: data.dxMm, dyMm: data.dyMm,
            targetXMm: data.targetXMm, targetYMm: data.targetYMm,
            timestamp: PMUtils.fullTimeStamp(),
            incrementMm: inc,
            direction: resolveDirection(data),
            summary: data.summary || (data.count + " obj."),
            label: ""
        };
        entry.label = formatLabel(entry);
        return entry;
    }

    function formatLabel(entry) {
        var desc = entry.type;
        if (entry.type === "delta") {
            desc = entry.direction + " ΔX:" + PMUtils.formatMm(entry.dxMm) +
                " Y:" + PMUtils.formatMm(entry.dyMm);
        }
        return entry.timestamp.split(" ")[1] + " | " + desc +
            " | " + entry.incrementMm + "mm | " + entry.summary;
    }

    function push(data, meta) {
        if (!data || !data.ok) { return; }
        entries.unshift(buildEntry(data, meta));
        if (entries.length > maxItems) { entries.length = maxItems; }
        save();
        filtered = null;
        render();
        PMEventBus.emit(PMConstants.Events.HISTORY_CHANGED, null);
    }

    function getDisplayList() {
        return filtered !== null ? filtered : entries;
    }

    function render() {
        if (!listEl) { return; }
        var list = getDisplayList();
        var html = "";
        var i;
        var max = Math.min(list.length, 30);
        for (i = 0; i < max; i++) {
            html += '<li title="' + list[i].timestamp + '">' + list[i].label + "</li>";
        }
        if (list.length > 30) {
            html += '<li class="history-more">+ ' + (list.length - 30) + " registros</li>";
        }
        listEl.innerHTML = html;
    }

    function search(query) {
        if (!query) { filtered = null; render(); return; }
        var q = query.toLowerCase();
        filtered = [];
        var i;
        for (i = 0; i < entries.length; i++) {
            if (entries[i].label.toLowerCase().indexOf(q) >= 0 ||
                entries[i].summary.toLowerCase().indexOf(q) >= 0) {
                filtered.push(entries[i]);
            }
        }
        render();
    }

    function exportJson() {
        var blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "precision-move-history.json";
        a.click();
        PMUtils.setStatus("Histórico exportado.", "success");
    }

    function clear() {
        entries = [];
        filtered = null;
        save();
        render();
        PMUtils.setStatus("Histórico limpo.", "info");
    }

    function getLast() { return entries.length > 0 ? entries[0] : null; }
    function popLast() {
        if (entries.length > 0) { entries.shift(); save(); render(); }
    }
    function getCount() { return entries.length; }

    return {
        init: init, setMaxItems: setMaxItems, push: push,
        getLast: getLast, popLast: popLast, clear: clear,
        exportJson: exportJson, search: search, getCount: getCount, render: render
    };
})();
