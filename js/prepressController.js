/**
 * @file prepressController.js
 * @description Pré-impressão com categorias, favoritos e exportação.
 */
var PMPrepressController = (function () {
    "use strict";

    var reportEl = null;
    var lastReport = null;

    var CATEGORY_LABELS = {
        output: "Saída / Contorno",
        color: "Cores",
        structure: "Estrutura",
        layers: "Layers / Objetos"
    };

    function init() {
        reportEl = document.getElementById("prepressReport");
        if (reportEl) {
            reportEl.addEventListener("click", function (e) {
                var star = e.target.closest(".fav-toggle");
                if (!star) { return; }
                var name = star.getAttribute("data-name");
                if (!name) { return; }
                toggleFavorite(name);
            });
        }
    }

    function toggleFavorite(name) {
        var favs = (PMConfig.get("prepressFavorites") || []).slice();
        var idx = favs.indexOf(name);
        if (idx >= 0) { favs.splice(idx, 1); }
        else { favs.push(name); }
        PMConfig.set("prepressFavorites", favs);
        if (lastReport) { renderReport(lastReport); }
    }

    /**
     * @param {Object} data
     * @returns {Object.<string, Array>}
     */
    function groupByCategory(data) {
        var groups = {};
        var i;
        var c;
        var cat;
        if (!data || !data.checks) { return groups; }
        for (i = 0; i < data.checks.length; i++) {
            c = data.checks[i];
            cat = c.category || "output";
            if (!groups[cat]) { groups[cat] = []; }
            groups[cat].push(c);
        }
        return groups;
    }

    /**
     * @param {Object} data
     */
    function renderReport(data) {
        if (!reportEl) { return; }
        lastReport = data;
        if (!data || !data.checks) {
            reportEl.innerHTML = '<p class="report-empty">Nenhum resultado.</p>';
            return;
        }
        var favs = PMConfig.get("prepressFavorites") || [];
        var groups = groupByCategory(data);
        var html = "";
        var catKey;
        var list;
        var j;
        var c;
        var isFav;
        for (catKey in groups) {
            if (!groups.hasOwnProperty(catKey)) { continue; }
            html += '<div class="report-category"><h3 class="report-category__title">' +
                (CATEGORY_LABELS[catKey] || catKey) + "</h3>";
            list = groups[catKey];
            for (j = 0; j < list.length; j++) {
                c = list[j];
                isFav = favs.indexOf(c.name) >= 0;
                html += '<div class="report-item report-item--' + (c.ok ? "ok" : "fail") + '">' +
                    '<span class="report-icon">' + (c.ok ? "✓" : "✗") + "</span>" +
                    '<div><strong>' + c.name + '</strong>' +
                    '<button type="button" class="fav-toggle" data-name="' + c.name + '" title="Favorito">' +
                    (isFav ? " ★" : " ☆") + "</button>" +
                    "<br>" + c.message + "</div></div>";
            }
            html += "</div>";
        }
        reportEl.innerHTML = html;
    }

    function runAll() {
        PMCommandManager.execute("prepress.run", {}, function (res) {
            if (!res.ok) {
                PMUtils.setStatus(res.error || "Falha.", "error");
                return;
            }
            renderReport(res.data);
            PMEventBus.emit(PMConstants.Events.PREFLIGHT_FINISHED, res.data);
            PMUtils.setStatus(
                res.data.allOk ? "Pré-impressão OK." : "Problemas encontrados.",
                res.data.allOk ? "success" : "warning", 6000);
        });
    }

    /** @param {string} format txt|csv|json */
    function exportReport(format) {
        if (!lastReport || !lastReport.checks) {
            PMUtils.setStatus("Execute as verificações primeiro.", "warning");
            return;
        }
        var content = "";
        var mime = "text/plain";
        var ext = format;
        if (format === "json") {
            content = JSON.stringify(lastReport, null, 2);
            mime = "application/json";
        } else if (format === "csv") {
            content = "name,ok,count,message,category\n";
            var i;
            for (i = 0; i < lastReport.checks.length; i++) {
                var c = lastReport.checks[i];
                content += '"' + c.name + '",' + c.ok + "," + c.count +
                    ',"' + c.message + '","' + (c.category || "") + '"\n';
            }
            mime = "text/csv";
        } else {
            var i2;
            content = "Precision Move — Relatório Pré-impressão\n" +
                PMUtils.fullTimeStamp() + "\n\n";
            for (i2 = 0; i2 < lastReport.checks.length; i2++) {
                var ch = lastReport.checks[i2];
                content += (ch.ok ? "[OK] " : "[FAIL] ") + ch.name + ": " + ch.message + "\n";
            }
        }
        var blob = new Blob([content], { type: mime });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "prepress-report." + ext;
        a.click();
        PMUtils.setStatus("Relatório exportado (" + format.toUpperCase() + ").", "success");
    }

    return {
        init: init,
        runAll: runAll,
        renderReport: renderReport,
        exportReport: exportReport
    };
})();
