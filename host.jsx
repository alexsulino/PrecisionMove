#target illustrator

/**
 * @file host.jsx
 * @description Loader ExtendScript — Precision Move v3.0
 */
(function () {
    "use strict";

    function getExtensionFolder() {
        return new File($.fileName).parent;
    }

    function includeFile(relativePath) {
        var file = new File(getExtensionFolder().fsName + "/" + relativePath);
        if (file.exists) { $.evalFile(file); }
    }

    var extFolder = getExtensionFolder();
    includeFile("jsx/compat.jsx");
    PM.extensionPath = extFolder.fsName;

    includeFile("jsx/utils.jsx");
    includeFile("jsx/selection.jsx");
    includeFile("jsx/move.jsx");
    includeFile("jsx/alignment.jsx");
    includeFile("jsx/alignment-distribute.jsx");
    includeFile("jsx/prepress-checks.jsx");
    includeFile("jsx/prepress.jsx");
})();
