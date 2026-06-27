/**
 * @file ui.js
 * @description Interface e bindings do painel.
 */
var PMUI = (function () {
    "use strict";

    var els = {};
    var coordsEditing = false;
    var lastSelectionInfo = null;

    function cacheElements() {
        els = {
            incrementGrid: document.getElementById("incrementGrid"),
            multiplierGrid: document.getElementById("multiplierGrid"),
            recentIncrements: document.getElementById("recentIncrements"),
            coordX: document.getElementById("coordX"),
            coordY: document.getElementById("coordY"),
            coordW: document.getElementById("coordW"),
            coordH: document.getElementById("coordH"),
            selectionInfo: document.getElementById("selectionInfo"),
            dpadButtons: document.querySelectorAll(".btn--dpad[data-dir]")
        };
    }

    function createRadioButton(val, selected, onClick) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn--radio" + (selected ? " btn--selected" : "");
        btn.title = "Incremento " + val + " mm";
        btn.innerHTML = '<span class="radio-dot"></span>' + val;
        btn.addEventListener("click", onClick);
        return btn;
    }

    function renderIncrements() {
        var current = PMConfig.get("incrementMm");
        els.incrementGrid.innerHTML = "";
        var list = PMConstants.INCREMENTS_MM;
        var i;
        for (i = 0; i < list.length; i++) {
            (function (val) {
                els.incrementGrid.appendChild(createRadioButton(val, val === current, function () {
                    PMConfig.set("incrementMm", val);
                    PMConfig.addRecentIncrement(val);
                    renderIncrements();
                    renderRecentIncrements();
                    PMFavorites.render();
                    PMUtils.setStatus("Incremento: " + val + " mm", "info", 2000);
                }));
            })(list[i]);
        }
    }

    function renderRecentIncrements() {
        var recent = PMConfig.get("recentIncrements") || [];
        var current = PMConfig.get("incrementMm");
        els.recentIncrements.innerHTML = "";
        var i;
        for (i = 0; i < recent.length; i++) {
            (function (val) {
                if (PMConstants.INCREMENTS_MM.indexOf(val) === -1) { return; }
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn btn--chip" + (val === current ? " btn--selected" : "");
                btn.textContent = val;
                btn.addEventListener("click", function () {
                    PMConfig.set("incrementMm", val);
                    renderIncrements();
                    renderRecentIncrements();
                });
                els.recentIncrements.appendChild(btn);
            })(recent[i]);
        }
    }

    function renderMultipliers() {
        var current = PMConfig.get("multiplier");
        els.multiplierGrid.innerHTML = "";
        var i;
        for (i = 0; i < PMConstants.MULTIPLIERS.length; i++) {
            (function (val) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn btn--chip" + (val === current ? " btn--selected" : "");
                btn.textContent = "x" + val;
                btn.title = "Multiplicador x" + val;
                btn.addEventListener("click", function () {
                    PMConfig.set("multiplier", val);
                    renderMultipliers();
                });
                els.multiplierGrid.appendChild(btn);
            })(PMConstants.MULTIPLIERS[i]);
        }
    }

    function updateCoordinates(info) {
        lastSelectionInfo = info;
        if (coordsEditing) { return; }
        if (!info || !info.ok || info.count === 0) {
            els.coordX.value = "";
            els.coordY.value = "";
            els.coordW.value = "—";
            els.coordH.value = "—";
            els.selectionInfo.textContent = "Nenhum objeto selecionado";
            setDpadEnabled(false);
            return;
        }
        els.coordX.value = PMUtils.formatMm(info.x);
        els.coordY.value = PMUtils.formatMm(info.y);
        els.coordW.value = PMUtils.formatMm(info.width);
        els.coordH.value = PMUtils.formatMm(info.height);
        els.selectionInfo.textContent = info.count + " obj. — " + (info.summary || "");
        setDpadEnabled(true);
    }

    function setDpadEnabled(on) {
        var i;
        for (i = 0; i < els.dpadButtons.length; i++) {
            els.dpadButtons[i].disabled = !on;
        }
    }

    function bindEditableCoords() {
        function commit() {
            var x = parseFloat(els.coordX.value, 10);
            var y = parseFloat(els.coordY.value, 10);
            coordsEditing = false;
            if (!isNaN(x) && !isNaN(y)) { PMMoveController.moveToXY(x, y); }
            else if (!isNaN(x)) { PMMoveController.moveToX(x); }
            else if (!isNaN(y)) { PMMoveController.moveToY(y); }
        }
        els.coordX.addEventListener("focus", function () { coordsEditing = true; });
        els.coordY.addEventListener("focus", function () { coordsEditing = true; });
        els.coordX.addEventListener("blur", function () { coordsEditing = false; });
        els.coordY.addEventListener("blur", function () { coordsEditing = false; });
        els.coordX.addEventListener("keydown", function (e) {
            if (e.keyCode === 13) { e.preventDefault(); commit(); }
        });
        els.coordY.addEventListener("keydown", function (e) {
            if (e.keyCode === 13) { e.preventDefault(); commit(); }
        });
    }

    function bindCoordCopy() {
        var map = {
            btnCopyX: "x", btnCopyY: "y", btnCopyW: "w", btnCopyH: "h"
        };
        var id;
        for (id in map) {
            if (map.hasOwnProperty(id)) {
                (function (btnId, field) {
                    var el = document.getElementById(btnId);
                    if (el) {
                        el.addEventListener("click", function () {
                            PMCoordsClipboard.copyField(field, lastSelectionInfo);
                        });
                    }
                })(id, map[id]);
            }
        }
        var copyAll = document.getElementById("btnCopyAll");
        if (copyAll) {
            copyAll.addEventListener("click", function () {
                PMCoordsClipboard.copyAll(lastSelectionInfo);
            });
        }
        var paste = document.getElementById("btnPasteCoords");
        if (paste) {
            paste.addEventListener("click", PMCoordsClipboard.pastePosition);
        }
    }

    function bindDpad() {
        var docUp = function () { PMContinuousMove.stop(); };
        var i;
        for (i = 0; i < els.dpadButtons.length; i++) {
            (function (btn) {
                btn.addEventListener("mousedown", function (e) {
                    e.preventDefault();
                    PMContinuousMove.start(btn.getAttribute("data-dir"), 1);
                });
            })(els.dpadButtons[i]);
        }
        document.addEventListener("mouseup", docUp);
        document.addEventListener("touchend", docUp);
    }

    function bindAlignment() {
        var map = {
            btnAlignMask: "centerMask", btnAlignCutContour: "centerCutContour",
            btnAlignH: "centerHorizontal", btnAlignV: "centerVertical",
            btnAlignBoth: "centerBoth", btnAlignArtboard: "moveToArtboardCenter",
            btnAlignCopy: "copyPosition", btnAlignPaste: "pastePosition",
            btnAlignSwap: "swapXY", btnAlignEqual: "equalizeBounds",
            btnAlignDist: "distanceBetween", btnAlignSnapC: "snapCenter",
            btnAlignSnapK: "snapCorner", btnDistH: "distributeHorizontal",
            btnDistV: "distributeVertical", btnAlignVisual: "alignVisualCenter",
            btnAlignBB: "alignToBounds", btnAlignSel: "alignToSelection",
            btnAlignAb: "alignToArtboard"
        };
        var id;
        for (id in map) {
            if (map.hasOwnProperty(id)) {
                (function (btnId, method) {
                    var el = document.getElementById(btnId);
                    if (el) { el.addEventListener("click", function () { PMAlignmentController[method](); }); }
                })(id, map[id]);
            }
        }
    }

    function bindGeneral() {
        document.getElementById("btnUndo").addEventListener("click", PMMoveController.undoLast);
        document.getElementById("btnPrepressRun").addEventListener("click", PMPrepressController.runAll);
        document.getElementById("btnExportTxt").addEventListener("click", function () {
            PMPrepressController.exportReport("txt");
        });
        document.getElementById("btnExportCsv").addEventListener("click", function () {
            PMPrepressController.exportReport("csv");
        });
        document.getElementById("btnExportJson").addEventListener("click", function () {
            PMPrepressController.exportReport("json");
        });
        document.getElementById("btnHistoryExport").addEventListener("click", PMHistory.exportJson);
        document.getElementById("btnHistoryClear").addEventListener("click", PMHistory.clear);
        document.getElementById("btnBenchmark").addEventListener("click", PMBenchmark.run);
        document.getElementById("btnReset").addEventListener("click", function () {
            PMConfig.reset();
            PMHistory.clear();
            renderIncrements();
            renderMultipliers();
            renderRecentIncrements();
            PMFavorites.render();
            PMUtils.setStatus("Configurações restauradas.", "info");
        });
    }

    function init() {
        cacheElements();
        renderIncrements();
        renderMultipliers();
        renderRecentIncrements();
        bindEditableCoords();
        bindCoordCopy();
        bindDpad();
        bindAlignment();
        bindGeneral();
        setDpadEnabled(false);
    }

    return {
        init: init,
        updateCoordinates: updateCoordinates,
        renderIncrements: renderIncrements,
        renderMultipliers: renderMultipliers,
        renderRecentIncrements: renderRecentIncrements,
        getLastSelection: function () { return lastSelectionInfo; }
    };
})();
