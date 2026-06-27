# Guia do Desenvolvedor — Precision Move v3.0

## Requisitos

- Adobe Illustrator CC 2020, 2021 ou 2022
- Windows 10/11 (instalação documentada)
- Modo debug CEP (`PlayerDebugMode=1`) para desenvolvimento

## Estrutura de diretórios

```
PrecisionMove/
├── manifest.xml          # Manifest CEP (ILST 24–26)
├── index.html            # Entry point + ordem de scripts
├── app.js                # Bootstrap
├── host.jsx              # Loader ExtendScript
├── jsx/                  # Lógica Illustrator (PM namespace)
├── js/
│   ├── core/             # Infraestrutura v3
│   ├── commands/         # Definições de comandos
│   ├── *Controller.js    # Liga UI → CommandManager
│   └── ui.js             # DOM e eventos de interface
├── css/design-system.css # Tokens visuais
├── docs/                 # Documentação técnica
├── build/build.ps1       # Empacotamento ZIP
└── logs/                 # Logs em modo debug
```

## Ordem de carregamento (index.html)

Core primeiro, depois commands, depois controllers, por último `app.js`.

## Adicionar um novo comando

1. Crie handler em `js/commands/` (ou arquivo existente):

```javascript
PMCommandManager.register({
    id: "exemplo.acao",
    label: "Minha ação",
    description: "Descrição para tooltip/docs",
    canExecute: function () { return true; },
    execute: function (params, callback) {
        PM.executeJSX("meuMetodoJsx", [params.valor], {}, callback);
    },
    undo: function (params, callback) {
        PMCommandManager.execute("system.undo", { entry: params.entry }, callback);
    }
});
```

2. Registre em `registerCommands.js` se necessário.
3. Invoque na UI: `PMCommandManager.execute("exemplo.acao", { valor: 1 }, cb)`.

## Adicionar método JSX

1. Implemente em `jsx/` com retorno JSON via `PM.safeCall`.
2. Exponha função no namespace `PM`.
3. Chame do painel: `PM.executeJSX("nomeMetodo", [arg1, arg2], {}, callback)`.

Retorno padrão no painel:

```javascript
{ ok: true, data: { ... }, error: null, meta: { jsxMs: 12, cepMs: 15 } }
```

## Configuração

- Chave localStorage: `precisionMove_config_v3`
- Defaults: `PMConstants.DEFAULT_SETTINGS`
- API: `PMConfig.get(key)`, `PMConfig.set(key, val)`, `PMConfig.reset()`
- Migração automática de `precisionMove_settings_v21`

## Eventos (EventBus)

```javascript
PMEventBus.on(PMConstants.Events.SELECTION_CHANGED, function (data) { ... });
PMEventBus.emit(PMConstants.Events.SETTINGS_CHANGED, settings);
```

Eventos disponíveis: `SelectionChanged`, `SettingsChanged`, `HistoryChanged`, `StatusChanged`, `PreflightFinished`, `MoveStarted`, `MoveFinished`.

## Debug

1. Ative em Preferências ou `debugMode: true` em settings.
2. Logs: `logs/panel.log` (CEP) e `logs/error.log` (JSX).
3. Benchmark visível na aba Precisão (`debugSection`).

## Build de release

```powershell
cd build
.\build.ps1
```

Gera `build/dist/PrecisionMove-v3.0.0.zip` após validar arquivos obrigatórios.

## Convenções de código

- JSDoc em funções públicas
- Arquivos ≤ ~350 linhas; dividir se crescer
- Nomenclatura: `PM` + PascalCase para namespaces (`PMMoveController`)
- Erros: nunca lançar na UI; usar `PMLogger` + barra de status
- Undo: sempre um passo Illustrator por operação do usuário

## Testes

Ver [MANUAL_TESTS.md](MANUAL_TESTS.md) para checklist completo antes de release.
