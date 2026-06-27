/**
 * @file prepress-checks.jsx
 * @description Verificações individuais de pré-impressão.
 */
if (typeof PM === "undefined") { var PM = {}; }

/** @param {string} name @param {boolean} ok @param {number} count @param {string} message @param {string} [category] */
PM._mkCheck = function (name, ok, count, message, category) {
    return { name: name, ok: ok, count: count, message: message, category: category || "output" };
};

/** @param {Document} doc @returns {Object} */
PM._checkCutContour = function (doc) {
    var items = PM.findCutContourItems(doc);
    return PM._mkCheck("CutContour", items.length > 0, items.length,
        items.length ? items.length + " CutContour." : "Nenhum CutContour.", "output");
};

PM._checkOverprint = function (doc) {
    var n = 0, i;
    for (i = 0; i < doc.pageItems.length; i++) {
        try {
            if (doc.pageItems[i].fillOverprint || doc.pageItems[i].strokeOverprint) { n++; }
        } catch (e) { }
    }
    return PM._mkCheck("Overprint", n === 0, n, n ? n + " com overprint." : "OK.", "color");
};

PM._checkOutsideArtboard = function (doc) {
    var ab = PM.getActiveArtboardRect(doc);
    var n = 0, i;
    for (i = 0; i < doc.pageItems.length; i++) {
        if (PM._isOutsideArtboard(doc.pageItems[i], ab)) { n++; }
    }
    return PM._mkCheck("Fora da prancheta", n === 0, n,
        n ? n + " fora da prancheta." : "OK.", "output");
};

PM._isOutsideArtboard = function (item, ab) {
    var b = PM.getUnifiedBounds(item);
    if (!b) { return false; }
    return b.right < ab.left || b.left > ab.right || b.top < ab.bottom || b.bottom > ab.top;
};

PM._checkLocked = function (doc) {
    var n = 0, i;
    for (i = 0; i < doc.pageItems.length; i++) {
        try { if (doc.pageItems[i].locked) { n++; } } catch (e) { }
    }
    return PM._mkCheck("Travados", n === 0, n, n ? n + " travado(s)." : "OK.", "layers");
};

PM._checkHidden = function (doc) {
    var n = 0, i;
    for (i = 0; i < doc.pageItems.length; i++) {
        try { if (doc.pageItems[i].hidden) { n++; } } catch (e) { }
    }
    return PM._mkCheck("Ocultos", n === 0, n, n ? n + " oculto(s)." : "OK.", "layers");
};

PM._checkNoFill = function (doc) {
    var n = 0, i, item;
    for (i = 0; i < doc.pageItems.length; i++) {
        item = doc.pageItems[i];
        try { if (!item.filled) { n++; } } catch (e) { }
    }
    return PM._mkCheck("Sem preenchimento", n === 0, n,
        n ? n + " sem preenchimento." : "OK.", "structure");
};

PM._checkNoStroke = function (doc) {
    var n = 0, i, item;
    for (i = 0; i < doc.pageItems.length; i++) {
        item = doc.pageItems[i];
        try { if (!item.stroked) { n++; } } catch (e) { }
    }
    return PM._mkCheck("Sem contorno", n === 0, n,
        n ? n + " sem contorno." : "OK.", "structure");
};

PM._checkThinStroke = function (doc) {
    var n = 0, i, item, minPt = PM.mmToPt(0.076);
    for (i = 0; i < doc.pageItems.length; i++) {
        item = doc.pageItems[i];
        try {
            if (item.stroked && item.strokeWidth < minPt) { n++; }
        } catch (e) { }
    }
    return PM._mkCheck("Stroke fino (<0.076mm)", n === 0, n,
        n ? n + " com stroke muito fino." : "OK.", "output");
};

PM._checkColorMode = function (doc) {
    var n = 0, i, item, cm = doc.documentColorSpace;
    for (i = 0; i < doc.pageItems.length; i++) {
        item = doc.pageItems[i];
        try {
            if (item.filled && item.fillColor) {
                if (cm === DocumentColorSpace.CMYK && item.fillColor.typename === "RGBColor") { n++; }
                if (cm === DocumentColorSpace.RGB && item.fillColor.typename === "CMYKColor") { n++; }
            }
        } catch (e) { }
    }
    var label = cm === DocumentColorSpace.CMYK ? "RGB em CMYK" : "CMYK em RGB";
    return PM._mkCheck(label, n === 0, n, n ? n + " objeto(s) incompatíveis." : "OK.", "color");
};

PM._checkMissingFonts = function (doc) {
    var n = 0, i, t;
    for (i = 0; i < doc.textFrames.length; i++) {
        t = doc.textFrames[i];
        try { if (t.textRange.characterAttributes.textFont.name.indexOf("Substitute") >= 0) { n++; } } catch (e) { }
    }
    return PM._mkCheck("Fontes ausentes", n === 0, n,
        n ? n + " texto(s) com fonte substituta." : "OK.", "structure");
};

PM._checkBrokenLinks = function (doc) {
    var n = 0, i, p;
    for (i = 0; i < doc.placedItems.length; i++) {
        p = doc.placedItems[i];
        try { if (p.file && !p.file.exists) { n++; } } catch (e) { n++; }
    }
    return PM._mkCheck("Links quebrados", n === 0, n,
        n ? n + " link(s) quebrado(s)." : "OK.", "structure");
};

PM._checkBleed = function (doc) {
    var ab = PM.getActiveArtboardRect(doc);
    var bleed = PM.mmToPt(3);
    var bleedRect = {
        left: ab.left - bleed, top: ab.top + bleed,
        right: ab.right + bleed, bottom: ab.bottom - bleed
    };
    var n = 0, i, b;
    for (i = 0; i < doc.pageItems.length; i++) {
        b = PM.getUnifiedBounds(doc.pageItems[i]);
        if (!b) { continue; }
        if (b.right < bleedRect.left || b.left > bleedRect.right ||
            b.top < bleedRect.bottom || b.bottom > bleedRect.top) { n++; }
    }
    return PM._mkCheck("Fora da sangria", n === 0, n,
        n ? n + " fora da área de sangria (~3mm)." : "OK.", "output");
};

PM._checkTransparency = function (doc) {
    var n = 0, i;
    for (i = 0; i < doc.pageItems.length; i++) {
        try {
            if (doc.pageItems[i].opacity < 100) { n++; }
        } catch (e) { }
    }
    return PM._mkCheck("Transparências", n === 0, n,
        n ? n + " com transparência." : "OK.", "color");
};

PM._checkLayers = function (doc) {
    var hidden = 0, locked = 0, i, ly;
    for (i = 0; i < doc.layers.length; i++) {
        ly = doc.layers[i];
        if (ly.visible === false) { hidden++; }
        if (ly.locked) { locked++; }
    }
    var ok = hidden === 0 && locked === 0;
    return PM._mkCheck("Layers ocultas/bloqueadas", ok, hidden + locked,
        "Ocultas:" + hidden + " Bloqueadas:" + locked + ".", "layers");
};

PM._checkEmptyMasks = function (doc) {
    var n = 0, i, g;
    for (i = 0; i < doc.groupItems.length; i++) {
        g = doc.groupItems[i];
        try {
            if (g.clipped && g.pageItems.length < 2) { n++; }
        } catch (e) { }
    }
    return PM._mkCheck("Máscaras vazias", n === 0, n,
        n ? n + " máscara(s) vazia(s)." : "OK.", "structure");
};

PM._checkCompoundPaths = function (doc) {
    var n = 0, i, cp;
    for (i = 0; i < doc.compoundPathItems.length; i++) {
        cp = doc.compoundPathItems[i];
        try { if (cp.pathItems.length < 1) { n++; } } catch (e) { n++; }
    }
    return PM._mkCheck("Compound Paths inválidos", n === 0, n,
        n ? n + " compound path(s) inválido(s)." : "OK.", "structure");
};
