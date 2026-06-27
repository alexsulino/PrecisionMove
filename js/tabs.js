/**
 * Precision Move - Sistema de abas
 */
var PMTabs = (function () {
    "use strict";

    var active = "move";

    function switchTab(tabId) {
        var tabs = document.querySelectorAll(".tab-btn");
        var panels = document.querySelectorAll(".tab-panel");
        var i;
        for (i = 0; i < tabs.length; i++) {
            tabs[i].classList.toggle("tab-btn--active", tabs[i].getAttribute("data-tab") === tabId);
        }
        for (i = 0; i < panels.length; i++) {
            panels[i].classList.toggle("tab-panel--active", panels[i].id === "tab-" + tabId);
        }
        active = tabId;
        PMConfig.set("activeTab", tabId);
    }

    function init() {
        active = PMConfig.get("activeTab") || "move";
        var tabs = document.querySelectorAll(".tab-btn");
        var i;
        for (i = 0; i < tabs.length; i++) {
            tabs[i].addEventListener("click", function (e) {
                switchTab(e.currentTarget.getAttribute("data-tab"));
            });
        }
        switchTab(active);
    }

    return { init: init, switchTab: switchTab, getActive: function () { return active; } };
})();
