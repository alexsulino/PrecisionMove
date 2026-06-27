/**
 * @file logger.js
 * @description Logger com níveis INFO, WARNING, ERROR, DEBUG e rotação.
 */
var PMLogger = (function () {
    "use strict";

    var LEVELS = { DEBUG: 0, INFO: 1, WARNING: 2, ERROR: 3 };
    var currentLevel = LEVELS.INFO;
    var buffer = [];
    var MAX_BUFFER = 200;
    var MAX_FILE_LINES = 500;

    /**
     * @param {number} level
     */
    function setLevel(level) {
        currentLevel = level;
    }

    /**
     * @param {string} levelName
     */
    function setLevelByName(levelName) {
        if (LEVELS[levelName] !== undefined) {
            currentLevel = LEVELS[levelName];
        }
    }

    /**
     * @param {string} level
     * @param {string} message
     * @param {*} [detail]
     */
    function log(level, message, detail) {
        if (LEVELS[level] < currentLevel) { return; }
        var entry = {
            level: level,
            time: PMUtils.fullTimeStamp(),
            message: message,
            detail: detail || null
        };
        buffer.unshift(entry);
        if (buffer.length > MAX_BUFFER) { buffer.length = MAX_BUFFER; }

        if (level === "ERROR" && typeof PMUtils !== "undefined") {
            PMUtils.setStatus(message, "error", 6000);
        }

        if (PMConfigurationManager && PMConfigurationManager.get("debugMode")) {
            persistEntry(entry);
        }
    }

    /**
     * @param {Object} entry
     */
    function persistEntry(entry) {
        var line = entry.time + " [" + entry.level + "] " + entry.message;
        if (entry.detail) { line += " | " + String(entry.detail); }
        if (typeof PM !== "undefined" && PM.executeJSX) {
            PM.executeJSX("logPanelError", ['"' + PMUtils.escapeForScript(line) + '"'], { silent: true }, function () {});
        }
        rotateLocalBuffer(line);
    }

    /**
     * @param {string} line
     */
    function rotateLocalBuffer(line) {
        try {
            var key = "pm_log_buffer";
            var raw = localStorage.getItem(key);
            var lines = raw ? JSON.parse(raw) : [];
            lines.unshift(line);
            if (lines.length > MAX_FILE_LINES) { lines.length = MAX_FILE_LINES; }
            localStorage.setItem(key, JSON.stringify(lines));
        } catch (e) { /* silencioso */ }
    }

    function debug(msg, detail) { log("DEBUG", msg, detail); }
    function info(msg, detail) { log("INFO", msg, detail); }
    function warning(msg, detail) { log("WARNING", msg, detail); }
    function error(msg, detail) { log("ERROR", msg, detail); }

    /** @returns {Object[]} */
    function getBuffer() { return buffer.slice(); }

    function clear() { buffer = []; }

    return {
        LEVELS: LEVELS,
        setLevel: setLevel,
        setLevelByName: setLevelByName,
        debug: debug,
        info: info,
        warning: warning,
        error: error,
        getBuffer: getBuffer,
        clear: clear
    };
})();
