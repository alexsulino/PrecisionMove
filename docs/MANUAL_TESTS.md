# Suíte de Testes Manuais — Precision Move v3.0

Execute no **Illustrator CC 2020, 2021 e 2022** quando possível. Marque ✅ após cada item.

## Pré-requisitos

- [ ] Extensão instalada via `install.bat` ou cópia manual
- [ ] Documento aberto com objetos selecionáveis
- [ ] Painel **Janela → Extensões → Precision Move** visível

---

## Movimento

- [ ] Clique ▲▼◀▶ move objeto pelo incremento configurado
- [ ] Multiplicador x5/x10 altera distância
- [ ] Incremento customizado (input) funciona
- [ ] Favoritos aplicam incremento ao clicar
- [ ] Movimento contínuo (segurar botão) move suavemente
- [ ] Aceleração após ~1s / ~2s aumenta velocidade
- [ ] Coordenadas X/Y atualizam após movimento
- [ ] Editar X ou Y e aplicar reposiciona objeto

## Undo

- [ ] **1 clique = 1 undo** (Ctrl+Z no Illustrator desfaz um passo)
- [ ] **Arraste contínuo = 1 undo** ao soltar
- [ ] Undo do painel (histórico) chama undo nativo
- [ ] Nenhuma operação gera múltiplos passos indesejados no histórico ILST

## Histórico

- [ ] Entrada registrada após cada movimento discreto
- [ ] Entrada única após movimento contínuo
- [ ] Pesquisa filtra entradas
- [ ] Exportar JSON gera arquivo válido
- [ ] Limpar histórico remove entradas do painel

## Bounds

- [ ] Largura/altura exibidas batem com objeto simples
- [ ] Grupo, compound path, text frame reportam bounds corretos
- [ ] Objeto fora da prancheta: coordenadas ainda legíveis

## Alignment

- [ ] Alinhar H/V/Ambos com 2+ objetos
- [ ] Centro prancheta com 1 objeto selecionado
- [ ] Distribuir H/V requer 3+ objetos (mensagem se inválido)
- [ ] Snap centro/canto funciona entre 2 objetos
- [ ] Copiar/colar posição entre objetos

## Pré-impressão

- [ ] Executar verificações retorna 16 checks
- [ ] Checks agrupados por categoria
- [ ] Marcar/desmarcar favorito (☆/★) persiste após reabrir painel
- [ ] Export TXT, CSV, JSON após execução
- [ ] Documento sem problemas → allOk true

## Performance (modo debug)

- [ ] Ativar debug nas preferências
- [ ] Seção benchmark visível
- [ ] Executar benchmark retorna tempos JSX/CEP/redraw
- [ ] Desativar debug oculta benchmark

## Configurações

- [ ] Alterar incremento padrão persiste ao fechar Illustrator
- [ ] Reset config restaura defaults
- [ ] Migração v2→v3 preserva incrementos/favoritos (se tinha v2 instalado)
- [ ] Atalhos de teclado (setas) respeitam toggle nas prefs

## Compatibilidade

| Versão ILST | Movimento | Undo | Alignment | Prepress |
|-------------|-----------|------|-----------|----------|
| 24.x (2020) | ☐ | ☐ | ☐ | ☐ |
| 25.x (2021) | ☐ | ☐ | ☐ | ☐ |
| 26.x (2022) | ☐ | ☐ | ☐ | ☐ |

## Build

- [ ] `build\build.ps1` completa sem erros
- [ ] ZIP contém manifest 3.0.0, index.html, jsx/, js/core/
- [ ] Instalar ZIP/cópia staging abre painel normalmente

---

**Aprovado por:** _______________ **Data:** _______________ **Versão:** 3.0.0
