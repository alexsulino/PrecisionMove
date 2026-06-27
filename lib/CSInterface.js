/******************************************************************
* CSInterface.js — Subconjunto compatível para CEP 10+
* Baseado em Adobe CEP Resources (Apache 2.0)
* https://github.com/Adobe-CEP/CEP-Resources
******************************************************************/

/**
 * @class CSInterface
 * Ponte entre painel HTML e host Adobe.
 */
function CSInterface() {}

/** Enum de caminhos do sistema. */
CSInterface.prototype.THEME_COLOR_CHANGED_EVENT = "com.adobe.csxs.events.ThemeColorChanged";

function SystemPath() {}
SystemPath.USER_DATA = "userData";
SystemPath.COMMON_FILES = "commonFiles";
SystemPath.MY_DOCUMENTS = "myDocuments";
SystemPath.APPLICATION = "application";
SystemPath.EXTENSION = "extension";
SystemPath.HOST_APPLICATION = "hostApplication";

/**
 * Retorna caminho do sistema.
 * @param {string} pathType
 * @returns {string}
 */
CSInterface.prototype.getSystemPath = function (pathType) {
    var path = decodeURI(window.__adobe_cep__.getSystemPath(pathType));
    if (navigator.appVersion.toLowerCase().indexOf("win") >= 0) {
        path = path.replace(/^file:\/{2,3}/, "");
    } else {
        path = path.replace(/^file:\/{2,3}/, "/");
    }
    return path;
};

/**
 * Retorna ID da extensão.
 * @returns {string}
 */
CSInterface.prototype.getExtensionID = function () {
    return window.__adobe_cep__.getExtensionId();
};

/**
 * Executa ExtendScript no host.
 * @param {string} script
 * @param {Function} callback
 */
CSInterface.prototype.evalScript = function (script, callback) {
    if (callback === null || callback === undefined) {
        callback = function () {};
    }
    window.__adobe_cep__.evalScript(script, callback);
};

/**
 * Registra listener de evento CEP.
 * @param {string} type
 * @param {Function} listener
 * @param {Object} [obj]
 */
CSInterface.prototype.addEventListener = function (type, listener, obj) {
    window.__adobe_cep__.addEventListener(type, listener, obj);
};

/**
 * Remove listener de evento CEP.
 * @param {string} type
 * @param {Function} listener
 * @param {Object} [obj]
 */
CSInterface.prototype.removeEventListener = function (type, listener, obj) {
    window.__adobe_cep__.removeEventListener(type, listener, obj);
};

/**
 * Dispara evento CEP.
 * @param {CSEvent} event
 */
CSInterface.prototype.dispatchEvent = function (event) {
    if (typeof event.data === "object") {
        event.data = JSON.stringify(event.data);
    }
    window.__adobe_cep__.dispatchEvent(event);
};

/**
 * @class CSEvent
 * @param {string} type
 * @param {string} scope
 * @param {string} appId
 * @param {string} extensionId
 */
function CSEvent(type, scope, appId, extensionId) {
    this.type = type;
    this.scope = scope || "GLOBAL";
    this.appId = appId || "";
    this.extensionId = extensionId || "";
    this.data = "";
}

/**
 * Retorna informações do host.
 * @returns {Object}
 */
CSInterface.prototype.getHostEnvironment = function () {
    var hostEnv = window.__adobe_cep__.getHostEnvironment();
    if (hostEnv) {
        return JSON.parse(hostEnv);
    }
    return null;
};

/**
 * Abre URL no navegador padrão.
 * @param {string} url
 */
CSInterface.prototype.openURLInDefaultBrowser = function (url) {
    if (window.cep && window.cep.util) {
        return window.cep.util.openURLInDefaultBrowser(url);
    }
    return -1;
};

/**
 * Retorna escala de DPI.
 * @returns {number}
 */
CSInterface.prototype.getScaleFactor = function () {
    if (window.__adobe_cep__.getScaleFactor) {
        return window.__adobe_cep__.getScaleFactor();
    }
    return 1;
};

/**
 * Aplica tema do host ao painel.
 * @param {Function} callback
 */
CSInterface.prototype.getHostCapabilities = function () {
    var caps = window.__adobe_cep__.getHostCapabilities();
    if (caps) {
        return JSON.parse(caps);
    }
    return null;
};

/**
 * Fecha extensão.
 */
CSInterface.prototype.closeExtension = function () {
    window.__adobe_cep__.closeExtension();
};

/**
 * Solicita abertura de painel.
 * @param {string} extensionId
 * @param {string} [params]
 */
CSInterface.prototype.requestOpenExtension = function (extensionId, params) {
    window.__adobe_cep__.requestOpenExtension(extensionId, params || "");
};

/**
 * Retorna versão da extensão.
 * @returns {string}
 */
CSInterface.prototype.getCurrentApiVersion = function () {
    return window.__adobe_cep__.getCurrentApiVersion();
};

/**
 * Define título da janela do painel.
 * @param {string} title
 */
CSInterface.prototype.setWindowTitle = function (title) {
    if (window.__adobe_cep__.invokeSync) {
        window.__adobe_cep__.invokeSync("setWindowTitle", title);
    }
};

/**
 * Retorna cor do tema do host.
 * @returns {Object|null}
 */
CSInterface.prototype.getHostEnvironmentSync = function () {
    try {
        return JSON.parse(window.__adobe_cep__.getHostEnvironment());
    } catch (e) {
        return null;
    }
};

/**
 * Inicializa tema escuro compatível com Illustrator.
 */
CSInterface.prototype.initTheme = function () {
    var self = this;
    this.addEventListener(this.THEME_COLOR_CHANGED_EVENT, function () {
        /* reservado para ajuste dinâmico de tema */
    });
};
