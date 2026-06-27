# Precision Move

Painel **Adobe CEP** para microajustes vetoriais com precisão em milímetros no **Adobe Illustrator CC 2020–2022**.

![Versão](https://img.shields.io/badge/version-2.1.0-blue)
![Illustrator](https://img.shields.io/badge/Illustrator-2020--2022-orange)
![Licença](https://img.shields.io/badge/license-MIT-green)
![Plataforma](https://img.shields.io/badge/plataforma-Windows-lightgrey)

---

## Descrição

**Precision Move** é uma extensão de painel para Illustrator voltada a profissionais de pré-impressão, design e produção gráfica. Permite mover, alinhar e verificar objetos com incrementos configuráveis em milímetros, histórico de operações, ferramentas de alinhamento avançadas e relatório de pré-impressão — tudo integrado ao fluxo nativo do Illustrator, com **um único undo por operação**.

---

## Recursos

| Área | Funcionalidades |
|------|-----------------|
| **Movimento** | Setas ▲▼◀▶, incrementos customizáveis, multiplicadores (×1–×100), movimento contínuo com aceleração |
| **Coordenadas** | X/Y editáveis, largura/altura, copiar/colar posição |
| **Histórico** | 100 registros, pesquisa, exportação JSON |
| **Alinhamento** | H/V, centro prancheta, centro visual, BB, distribuir, snap |
| **Pré-impressão** | 16 verificações (cores, fontes, links, sangria, layers, máscaras…) |
| **Estabilidade** | ErrorHandler global, undo único por clique/arraste, compatibilidade ILST 24–26 |
| **Debug** | Benchmark, métricas CEP/JSX, log em `logs/error.log` |

---

## Compatibilidade

| Adobe Illustrator | Versão ILST | CEP Runtime |
|-------------------|-------------|-------------|
| CC 2020 | 24.x | CSXS 9 |
| CC 2021 | 25.x | CSXS 10 |
| CC 2022 | 26.x | CSXS 11 |

- **Sistema operacional:** Windows 10/11 (instalador incluído)
- **Dependências externas:** nenhuma

---

## Instalação

### Instalação automática (recomendada)

1. Baixe o release [`PrecisionMove-v2.1.0.zip`](release/PrecisionMove-v2.1.0.zip) ou clone este repositório.
2. Extraia a pasta `PrecisionMove`.
3. Execute **`install.bat`** (duplo clique).
4. Reinicie o **Adobe Illustrator**.
5. Abra **Janela → Extensões → Precision Move**.

O instalador copia os arquivos para `%APPDATA%\Adobe\CEP\extensions\PrecisionMove` e habilita o modo desenvolvedor CEP.

### Instalação manual

1. Copie a pasta **`PrecisionMove`** completa para:

   ```
   C:\Users\<SEU_USUARIO>\AppData\Roaming\Adobe\CEP\extensions\PrecisionMove
   ```

2. Habilite o modo desenvolvedor CEP (veja abaixo).
3. Reinicie o Illustrator e abra o painel em **Janela → Extensões → Precision Move**.

### Desinstalação

Execute **`uninstall.bat`** ou remova manualmente a pasta em `%APPDATA%\Adobe\CEP\extensions\PrecisionMove`.

---

## Modo Desenvolvedor CEP (Windows)

Extensões não assinadas exigem `PlayerDebugMode=1`. O `install.bat` configura automaticamente:

```
HKCU\Software\Adobe\CSXS.9  → PlayerDebugMode = 1
HKCU\Software\Adobe\CSXS.10 → PlayerDebugMode = 1
HKCU\Software\Adobe\CSXS.11 → PlayerDebugMode = 1
```

**Manual (CMD como usuário):**

```cmd
reg add "HKCU\Software\Adobe\CSXS.9"  /v PlayerDebugMode /t REG_SZ /d 1 /f
reg add "HKCU\Software\Adobe\CSXS.10" /v PlayerDebugMode /t REG_SZ /d 1 /f
reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
```

Reinicie o Illustrator após alterar o registro.

---

## Screenshots

> Placeholder — adicione capturas de tela do painel aqui.

| Aba Precisão | Aba Alignment | Pré-impressão |
|:------------:|:-------------:|:-------------:|
| *(screenshot)* | *(screenshot)* | *(screenshot)* |

---

## Arquitetura

```mermaid
flowchart TB
    subgraph CEP["Painel CEP (HTML/JS)"]
        UI[UI · Controllers]
        CMD[CommandManager]
        CORE[executeJSX · EventBus · Config · Logger]
        UI --> CMD --> CORE
    end
    subgraph JSX["ExtendScript (PM.*)"]
        MOVE[move.jsx]
        ALIGN[alignment.jsx]
        PRE[prepress.jsx]
    end
    CORE -->|evalScript JSON| JSX
    JSX --> ILST[Adobe Illustrator]
```

Documentação técnica detalhada:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — diagrama e fluxos
- [docs/DEVELOPER.md](docs/DEVELOPER.md) — guia para desenvolvedores
- [docs/MANUAL_TESTS.md](docs/MANUAL_TESTS.md) — checklist de testes manuais

### Estrutura do projeto

```
PrecisionMove/
├── manifest.xml
├── README.md
├── CHANGELOG.md
├── LICENSE
├── VERSION
├── install.bat
├── uninstall.bat
├── settings.json
├── css/
├── js/
├── jsx/
├── icons/
├── docs/
├── logs/
└── release/
```

---

## Como contribuir

1. Faça um fork do repositório.
2. Crie uma branch: `git checkout -b feature/minha-melhoria`
3. Commit suas alterações: `git commit -m "feat: descrição clara"`
4. Push: `git push origin feature/minha-melhoria`
5. Abra um Pull Request descrevendo o problema e a solução.

Consulte [docs/DEVELOPER.md](docs/DEVELOPER.md) antes de alterar a arquitetura CEP/JSX.

---

## Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

---

## Autor

**Precision Move** — extensão CEP para Adobe Illustrator.

Para suporte ou dúvidas, abra uma issue no repositório GitHub.

---

## Versões

| Versão | Data | Destaques |
|--------|------|-----------|
| **2.1.0** | 2026-06-27 | Estabilidade, undo único, pré-impressão, ILST 2020–2022 |
| 2.0.0 | 2026-06-27 | Abas, movimento contínuo rAF, histórico |
| 1.0.0 | 2026-06-27 | Lançamento inicial |

Histórico completo: [CHANGELOG.md](CHANGELOG.md)
