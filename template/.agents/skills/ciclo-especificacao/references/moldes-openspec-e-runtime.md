# Referência — Moldes dos 4 Pilares OpenSpec e Prova de Runtime (`ciclo-especificacao`)

> Carregue esta referência ao abrir um delta em `openspec/changes/fatia-XX-<slug>/` ou ao executar a Prova de Runtime Pré-Gate 2.

---

## 1. Os 4 Pilares do Delta OpenSpec (Auditados por `verificar-governanca.mjs`)

1. **`proposal.md` (mín. 10 linhas úteis):**
   - `## Por que` (ou `## Why`)
   - `## O que muda` (ou `## What Changes`, citando explicitamente os `REQ-XX` atendidos quando `openspec/matriz-requisitos.md` existir)
   - `## Fica de Fora` (ou `## Out of Scope`)
2. **`specs/<dominio>/spec.md`:**
   - Cabeçalhos oficiais (`## ADDED Requirements`, `## MODIFIED Requirements`, `## REMOVED Requirements`), `### Requirement:` e cenários `#### Scenario:` contendo `WHEN` e `THEN` (`GIVEN` recomendado).
3. **`design.md` (mín. 18 linhas úteis):**
   - `## Contratos, Dados e Schemas`
   - `## Interface e Estados Assíncronos`: cobrir `loading`, `empty`, `error`, `success`, Toasts e Modais, matriz `Reutilizar vs. Extrair Novo` consultando `docs/catalogo-reuso.md` (Artigo 14), e **Intenção Visual** explícita (hierarquia da tela, tokens/componentes, **ações primárias vs. menu recolhível `...`, ícones clássicos com tooltip e ajuda contextual `?`** e diretrizes anti-AI-slop) — ou `Não se aplica: <motivo>`.
   - **Tabela obrigatória `Legado → Novo`:** sempre que a fatia substituir ou refatorar tela/modal existente (`Migração de UI` / `Refatoração de UI`), listar blocos, campos, cálculos auxiliares, escalas de cores e posição de controles, com justificativa explícita para itens adiados (auditado deterministicamente por `verificar-governanca.mjs`).
   - `## Regras de Negócio e Segurança`: registrar explicitamente as **fontes consultadas** em docs vivas/segurança (ou declaração de ambiente offline) quando tocar bibliotecas, APIs externas ou autenticação.
4. **`tasks.md` (mín. 12 linhas úteis):**
   - Checklist `- [ ]` com marcação Test-First (`Vermelho` / `Red`), estruturado em **4 a 8 tarefas atômicas** por fatia (1 comportamento observável/`Scenario:`/`REQ-XX` por tarefa, cada linha declarando **onde**, **o quê** e **como provar**).
   - Seções obrigatórias: `## Roteiro de Validação Prática` e `## Notas de Sessão` (decisões fora do plano, bloqueios e próximo passo acionável).

> **Profundidade Integral (Zero Abreviamento):** Os limites de linhas do protocolo (`≤ 20` no chat, `≤ 130` em `AGENTS.md`, `≤ 350` em código) **não se aplicam** a `proposal.md`, `specs/`, `design.md`, `tasks.md` nem a `plano-fatia-XX.md`. Detalhe regras, contratos, validações e cenários por completo, sem abreviar com `"etc."`.

---

## 2. Prova de Runtime Visual + Interativa Pré-Gate 2 (`web-ui` e `/fix` com UI)

Uma **suíte E2E real** no navegador contra app e banco reais satisfaz a checagem funcional (`pageerror === 0`, HTTP e fluxos), mas **não** dispensa a inspeção visual.

### Prioridade de Driver (Token-Efficient)
1. **Browser CLI token-efficient (`@playwright/cli` ou `agent-browser`) em Chrome/Chromium local:** opção preferencial (~70–75% menos tokens que MCP).
2. **Playwright MCP:** fallback quando o CLI não estiver disponível ou o fluxo exigir servidor MCP já ativo.
3. **Driver/subagente nativo de navegador do harness** (quando disponível).
4. **Honestidade Radical:** se o ambiente impedir execução de navegador, declare explicitamente o bloqueio e peça ao usuário para configurar o acesso ou validar pelo roteiro guiado (proibido fingir execução).

### Escopo Cirúrgico da Fatia
- Inspecione **apenas as rotas/componentes alterados pela fatia** — abrindo a tela e **cada modal/drawer alterado** — em desktop (`1280px+`) e mobile (`320px`/`375px`).
- Confira contra a tabela `Legado → Novo` (quando houver legado), corrigindo hierarquia, contraste, alinhamento, *clipping*, overflow e estética *anti-AI-slop* antes do Gate 2.
- Salve os screenshots localmente em `docs/relatorios/entregas/<fatia>/prints/` (ignorado no Git via `.gitignore`).
- Exercite botões, formulários (envio vazio/inválido), modais (`Escape`), toasts e os 4 estados assíncronos.
