# Arquitetura — Precision Move v3.0

## Visão geral

Precision Move é uma extensão **Adobe CEP** (Chromium + ExtendScript) para Illustrator. O painel HTML/JS comunica com o host via `CSInterface.evalScript`, encapsulado em `PM.executeJSX`.

```
┌─────────────────────────────────────────────────────────────┐
│                     Painel CEP (index.html)                  │
├─────────────────────────────────────────────────────────────┤
│  UI Layer                                                    │
│  ui.js · tabs.js · preferences.js · statusBar.js · spinner   │
├─────────────────────────────────────────────────────────────┤
│  Controllers (orquestração de UI)                            │
│  moveController · alignmentController · prepressController   │
│  continuousMove · selectionMonitor · keyboardShortcuts       │
├─────────────────────────────────────────────────────────────┤
│  Command Layer                                               │
│  PMCommandManager ← moveCommands / alignCommands / system    │
├─────────────────────────────────────────────────────────────┤
│  Core                                                        │
│  executeJSX · eventBus · configurationManager · logger       │
│  cache · errorHandler · benchmark                            │
├─────────────────────────────────────────────────────────────┤
│  Bridge                                                      │
│  csBridge (facade legada sobre PM.executeJSX)                │
└──────────────────────────┬──────────────────────────────────┘
                           │ evalScript (JSON)
┌──────────────────────────▼──────────────────────────────────┐
│  ExtendScript (host.jsx → jsx/*.jsx)                         │
│  PM namespace: move · alignment · selection · prepress       │
│  utils (bounds) · compat (history fallbacks)                 │
└─────────────────────────────────────────────────────────────┘
                           │
                    Adobe Illustrator
```

## Princípios

1. **Comunicação única** — Toda chamada JSX passa por `PM.executeJSX(method, args, options, callback)`.
2. **Comandos desacoplados** — UI e controllers invocam `PMCommandManager.execute(id)`; não chamam JSX diretamente (exceto movimento contínuo por performance).
3. **Eventos internos** — Módulos publicam/subscrevem via `PMEventBus` em vez de acoplamento direto.
4. **Configuração centralizada** — `PMConfigurationManager` (alias `PMConfig`) com migração automática de versões anteriores.
5. **Undo isolado** — Cada operação discreta usa um `suspendHistory`; movimento contínuo acumula deltas e finaliza com `PM.finalizeContinuousSession`.

## Fluxo de movimento (clique)

```
UI click → moveController → PMCommandManager.execute("move.byDelta")
  → PM.executeJSX("moveByDelta", [dx, dy])
  → jsx/move.jsx (suspendHistory + translate)
  → { ok, data: { nativeUndo: true, ... } }
  → PMHistory.push + PMEventBus HISTORY_CHANGED
```

## Fluxo de movimento contínuo

```
mousedown → PMContinuousMove.start
  → captureSelectionPositions (JSX)
  → loop rAF: moveByDeltaRaw (sem history)
mouseup → finalizeContinuousSession (1 suspendHistory)
  → PMHistory.push
```

## Módulos core

| Módulo | Responsabilidade |
|--------|------------------|
| `executeJSX.js` | evalScript, timeout 30s, parse JSON, meta timing |
| `commandManager.js` | Registro e execução de comandos |
| `eventBus.js` | Pub/sub interno |
| `configurationManager.js` | load/save/migrate/backup/reset |
| `logger.js` | Níveis + rotação `logs/panel.log` |
| `cache.js` | mm/pt, bounds, seleção (invalidação automática) |

## ExtendScript

| Arquivo | Função |
|---------|--------|
| `utils.jsx` | `PM.getUnifiedBounds`, conversões, helpers |
| `move.jsx` | Movimento, benchmark, sessão contínua |
| `alignment*.jsx` | Alinhamento e distribuição |
| `prepress*.jsx` | 16 verificações categorizadas |
| `compat.jsx` | `suspendHistory`, undo nativo, `safeCall` |

## Dependências circulares

Nenhuma dependência circular intencional:

- `core/*` não importa controllers
- `commands/*` depende de `core` e `executeJSX`
- Controllers dependem de `commands` e `core`, nunca o inverso
- JSX é carregado linearmente por `host.jsx`
