/**
 * Precision Move - Incrementos favoritos
 */
var PMFavorites = (function () {
    "use strict";

    var container = null;

    function getList() {
        return PMConfig.get("favorites") || PMConstants.DEFAULT_SETTINGS.favorites;
    }

    function saveList(list) {
        PMConfig.set("favorites", list);
    }

    function add(val) {
        var list = getList().slice();
        var i;
        for (i = list.length - 1; i >= 0; i--) {
            if (list[i] === val) { list.splice(i, 1); }
        }
        list.unshift(val);
        if (list.length > PMConstants.FAVORITES_MAX) {
            list = list.slice(0, PMConstants.FAVORITES_MAX);
        }
        saveList(list);
        render();
    }

    function render() {
        if (!container) {
            container = document.getElementById("favoritesList");
        }
        if (!container) { return; }
        var list = getList();
        var current = PMConfig.get("incrementMm");
        var html = "";
        var i;
        for (i = 0; i < list.length; i++) {
            html += '<button type="button" class="btn btn--radio' +
                (list[i] === current ? " btn--selected" : "") +
                '" data-val="' + list[i] + '">' +
                '<span class="radio-dot"></span>' + list[i] + " mm</button>";
        }
        html += '<button type="button" class="btn btn--fav-add" id="btnAddFavorite" title="Adicionar incremento atual">+</button>';
        container.innerHTML = html;

        var btns = container.querySelectorAll(".btn--radio");
        for (i = 0; i < btns.length; i++) {
            btns[i].addEventListener("click", function (e) {
                var v = parseFloat(e.currentTarget.getAttribute("data-val"), 10);
                PMConfig.set("incrementMm", v);
                PMConfig.addRecentIncrement(v);
                if (typeof PMUI !== "undefined") {
                    PMUI.renderIncrements();
                    PMUI.renderRecentIncrements();
                }
                render();
                PMUtils.setStatus("Favorito: " + v + " mm", "info", 2000);
            });
        }
        var addBtn = document.getElementById("btnAddFavorite");
        if (addBtn) {
            addBtn.onclick = function () {
                add(PMConfig.get("incrementMm"));
                PMUtils.setStatus("Incremento adicionado aos favoritos.", "success", 2000);
            };
        }
    }

    function init() {
        render();
        PMConfig.onChange(function () { render(); });
    }

    return { init: init, add: add, render: render };
})();
