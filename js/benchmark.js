/**
 * @file benchmark.js
 * @description Benchmark — visível apenas em modo debug.
 */
var PMBenchmark = (function () {
    "use strict";

    var resultsEl = null;
    var sectionEl = null;

    function init() {
        resultsEl = document.getElementById("benchmarkResults");
        sectionEl = document.getElementById("debugSection");
        updateVisibility();
        PMEventBus.on(PMConstants.Events.SETTINGS_CHANGED, updateVisibility);
    }

    function updateVisibility() {
        var debug = PMConfig.get("debugMode") === true;
        if (sectionEl) {
            sectionEl.classList.toggle("section--hidden", !debug);
        }
    }

    function renderRow(data) {
        var perObj = parseFloat(data.perFrame);
        var warn = perObj > 16 ? " benchmark-warn" : "";
        return '<div class="benchmark-row' + warn + '">' +
            data.count + " obj | CEP:" + (data.meta && data.meta.cepMs) + "ms | " +
            "JSX:" + data.ms + "ms | " + perObj + " ms/obj</div>";
    }

    function run(callback) {
        if (!PMConfig.get("debugMode")) {
            PMUtils.setStatus("Benchmark disponível apenas em modo debug.", "warning");
            return;
        }
        PMCommandManager.execute("system.benchmark", {}, function (res) {
            if (!res.ok) {
                PMUtils.setStatus(res.error || "Benchmark falhou.", "error");
                if (callback) { callback(null); }
                return;
            }
            var d = res.data;
            d.meta = res.meta;
            if (resultsEl) { resultsEl.innerHTML = renderRow(d); }
            PMUtils.setStatus(d.count + " obj: " + d.ms + " ms JSX", "success", 8000);
            if (callback) { callback(d); }
        });
    }

    return { init: init, run: run, updateVisibility: updateVisibility };
})();
