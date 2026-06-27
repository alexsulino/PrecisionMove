# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Melhorias contínuas de estabilidade e documentação.

---

## [2.1.0] — 2026-06-27

### Added
- ErrorHandler global — erros JS/JSX não interrompem o painel
- Benchmark interno de desempenho (modo debug)
- Histórico com exportação JSON, pesquisa e limite de 100 registros
- 16 verificações de pré-impressão (cores, fontes, links, sangria, layers, máscaras)
- Ferramentas de alinhamento: distribuir H/V, centro visual, bounding box, prancheta, seleção
- Copiar/colar posição e coordenadas editáveis
- Spinner global, tooltips e estados visuais de foco/disabled
- Instalador Windows (`install.bat`) com registro CEP PlayerDebugMode
- Desinstalador (`uninstall.bat`)

### Changed
- Manifest CEP 9.0 — suporte ILST 24.x (2020) até 26.x (2022)
- Polling de seleção reduzido a fallback (5 s ocioso); eventos CEP prioritários
- `app.redraw = false` durante tradução em lote para melhor desempenho

### Fixed
- **Undo por clique** — um único passo `suspendHistory` por operação
- **Undo contínuo** — um único undo ao soltar após arraste contínuo
- Fallbacks de compatibilidade para `suspendHistory` e undo nativo (ILST 2020–2022)

---

## [2.0.0] — 2026-06-27

### Added
- Refatoração modular com abas Precisão, Alignment e Prepress
- Movimento contínuo via `requestAnimationFrame`
- Histórico com metadados

---

## [1.0.0] — 2026-06-27

### Added
- Lançamento inicial da extensão CEP para Adobe Illustrator
