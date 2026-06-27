/**
 * @file configurationManager.js
 * @description Configuração versionada com migração e backup.
 */
var PMConfigurationManager = (function () {
    "use strict";

    var CONFIG_VERSION = 3;
    var settings = null;
    var BACKUP_KEY = "precisionMove_config_backup";

    /**
     * @returns {Object}
     */
    function defaults() {
        return PMUtils.mergeSettings(PMConstants.DEFAULT_SETTINGS, {
            configVersion: CONFIG_VERSION
        });
    }

    /**
     * @param {Object} raw
     * @returns {Object}
     */
    function migrate(raw) {
        var cfg = PMUtils.mergeSettings(defaults(), raw || {});
        var ver = raw && raw.configVersion ? raw.configVersion : 0;

        if (ver < 2) {
            cfg = PMUtils.mergeSettings(defaults(), raw);
        }
        if (ver < 3) {
            if (!cfg.prepressFavorites) { cfg.prepressFavorites = []; }
            if (!cfg.configVersion) { cfg.configVersion = CONFIG_VERSION; }
        }
        cfg.configVersion = CONFIG_VERSION;
        return cfg;
    }

    /**
     * Carrega de localStorage com migração de chaves legadas.
     */
    function load() {
        var raw = null;
        var keys = [
            PMConstants.STORAGE_KEY,
            "precisionMove_settings_v21",
            "precisionMove_settings"
        ];
        var i;
        for (i = 0; i < keys.length; i++) {
            try {
                var item = localStorage.getItem(keys[i]);
                if (item) {
                    raw = JSON.parse(item);
                    break;
                }
            } catch (e) { /* próxima chave */ }
        }
        settings = migrate(raw);
        save();
        PMEventBus.emit(PMConstants.Events.SETTINGS_CHANGED, settings);
        return settings;
    }

    /** Persiste configuração atual. */
    function save() {
        try {
            localStorage.setItem(PMConstants.STORAGE_KEY, JSON.stringify(settings));
        } catch (e) {
            PMLogger.warning("Config save failed", e.message);
        }
        PMEventBus.emit(PMConstants.Events.SETTINGS_CHANGED, settings);
    }

    /** @returns {Object} */
    function backup() {
        try {
            localStorage.setItem(BACKUP_KEY, JSON.stringify(settings));
            PMLogger.info("Config backup criado");
            return PMUtils.shallowClone(settings);
        } catch (e) {
            PMLogger.error("Config backup failed", e.message);
            return null;
        }
    }

    /** Restaura backup se existir. */
    function restoreBackup() {
        try {
            var raw = localStorage.getItem(BACKUP_KEY);
            if (!raw) { return false; }
            settings = migrate(JSON.parse(raw));
            save();
            return true;
        } catch (e) {
            return false;
        }
    }

    /** @param {string} key @returns {*} */
    function get(key) { return settings[key]; }

    /** @param {string} key @param {*} value */
    function set(key, value) {
        settings[key] = value;
        save();
    }

    /** @param {Object} partial */
    function update(partial) {
        settings = PMUtils.mergeSettings(settings, partial);
        save();
    }

    /** @returns {Object} */
    function getAll() { return PMUtils.shallowClone(settings); }

    /** Restaura defaults. */
    function reset() {
        backup();
        settings = defaults();
        save();
        PMLogger.info("Config reset");
    }

    /**
     * @param {number} incrementMm
     */
    function addRecentIncrement(incrementMm) {
        var recent = settings.recentIncrements.slice();
        var i;
        for (i = recent.length - 1; i >= 0; i--) {
            if (recent[i] === incrementMm) { recent.splice(i, 1); }
        }
        recent.unshift(incrementMm);
        if (recent.length > PMConstants.RECENT_INCREMENTS_MAX) {
            recent.length = PMConstants.RECENT_INCREMENTS_MAX;
        }
        settings.recentIncrements = recent;
        save();
    }

    /**
     * @param {Function} fn
     */
    function onChange(fn) {
        PMEventBus.on(PMConstants.Events.SETTINGS_CHANGED, fn);
    }

    return {
        CONFIG_VERSION: CONFIG_VERSION,
        load: load,
        save: save,
        backup: backup,
        restoreBackup: restoreBackup,
        get: get,
        set: set,
        update: update,
        getAll: getAll,
        reset: reset,
        addRecentIncrement: addRecentIncrement,
        onChange: onChange
    };
})();

/** @deprecated Alias retrocompatível */
var PMConfig = PMConfigurationManager;
