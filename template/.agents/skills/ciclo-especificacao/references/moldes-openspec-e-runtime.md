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
   - `## Interface e Estados Assíncronos`: cobrir `loading`, `empty`, `error`, `success`, Toasts e Modais, matriz `Reutilizar vs. Extrair Novo` consultando `docs/catalogo-reuso.md` (Artigo 14), e **Intenção Visual** explícita alinhada a `docs/identidade-visual.md` (paleta/tipografia/logo imutável, hierarquia da tela, tokens/componentes, **ações primárias vs. menu recolhível `...`, ícones clássicos com tooltip e ajuda contextual `?`** e diretrizes anti-AI-slop) — ou `Não se aplica: <motivo>`.
   - **Tabela obrigatória `Legado → Novo`:** sempre que a fatia substituir ou refatorar tela/modal existente (`Migração de UI` / `Refatoração de UI`), listar blocos, campos, cálculos auxiliares, escalas de cores e posição de controles, com justificativa explícita para itens adiados (auditado deterministicamente por `verificar-governanca.mjs`).
   - `## Regras de Negócio e Segurança`: registrar explicitamente as **fontes consultadas** em docs vivas/segurança (ou declaração de ambiente offline) quando tocar bibliotecas, APIs externas ou autenticação.
4. **`tasks.md` (mín. 12 linhas úteis):**
   - Checklist `- [ ]` com marcação Test-First (`Vermelho` / `Red`), estruturado em **4 a 8 tarefas atômicas** por fatia (1 comportamento observável/`Scenario:`/`REQ-XX` por tarefa, cada linha declarando **onde**, **o quê** e **como provar**).
   - Seções obrigatórias: `## Roteiro de Validação Prática` e `## Notas de Sessão` (decisões fora do plano, bloqueios e próximo passo acionável).

> **Profundidade Integral (Zero Abreviamento):** Os limites de linhas do protocolo (`≤ 20` no chat, `≤ 130` em `AGENTS.md`, `≤ 350` em código) **não se aplicam** a `proposal.md`, `specs/`, `design.md`, `tasks.md` nem a `plano-fatia-XX.md`. Detalhe regras, contratos, validações e cenários por completo, sem abreviar com `"etc."`.

---

## 2. Prova de Runtime Visual + Interativa Pré-Gate 2 (`web-ui` e `/fix` com UI)

Uma **suíte E2E real** no navegador contra app e banco reais satisfaz a checagem funcional (`pageerror === 0`, HTTP e fluxos), mas **não** dispensa a inspeção visual. Para manter qualidade sem queimar cota, siga as **3 camadas**:

### Camada 1 — Pré-Voo Determinístico (sempre roda, ~0% cota extra)
- Antes de abrir navegador (ou oferecer vistoria), valide o que é barato: testes automatizados, sintaxe, HTTP `200`/`204` nas rotas alteradas (ex.: `/favicon.ico`), marcadores essenciais de HTML/DOM/SVG e ausência de erros estáticos.

### Camada 2 — Gatilho por Arquivo de UI e Escolha Explícita
- **Gatilho independente do perfil:** aplica-se a qualquer mudança (`Via 1a`, `Via 1.5`, `Via 2`) que toque `.html`, `.css`, `.svg`, `.tsx`, `.jsx`, `.vue`, `.svelte` ou `painel-*.mjs` — mesmo em projetos `cli-biblioteca` ou `api-backend`.
- **Solicitada no prompt** (ex.: *"valida visualmente"*, *"abre no navegador"*, *"checa desktop e mobile"*): execute antes do Gate 2 seguindo a Camada 3.
- **Não solicitada no prompt:** não abra navegador às cegas; declare no Gate 2 `Inspeção visual real: não executada (não solicitada)` e ofereça rodar **1 passada cirúrgica** antes do fechamento.

### Camada 3 — Drivers, Teto de Passadas e Briefing Compacto
**Prioridade de Driver (Token-Efficient):**
1. **Browser CLI token-efficient (`@playwright/cli` ou `agent-browser`) em Chrome/Chromium local:** opção preferencial (~70–75% menos tokens que MCP).
2. **Playwright MCP:** fallback quando o CLI não estiver disponível ou o fluxo exigir servidor MCP já ativo.
3. **Driver/subagente nativo de navegador do harness** (ex.: `browser`, quando disponível).
4. **Honestidade Radical:** somente se **nenhum dos 3** drivers funcionar — **falta de Playwright não é bloqueio de ambiente** — declare explicitamente o bloqueio e peça ao usuário para configurar o acesso ou validar pelo roteiro guiado (proibido fingir execução).

**Orçamento Cirúrgico (anti-desperdício de cota):**
- **Teto de 1 passada cirúrgica em lote** apenas nas rotas/componentes/modais alterados (desktop `1280px+` e mobile `320px`/`375px`), conferindo contra a tabela `Legado → Novo` (quando houver) e salvando prints em `docs/relatorios/entregas/<fatia>/prints/` (ignorado via `.gitignore`). Sem cliques exploratórios fora da fatia.
- Se achar defeitos `Crítico`/`Alto`, corrija **todos em lote único** e faça no máximo **1 rechecagem focalizada** apenas nos elementos corrigidos. Achados `Baixo`/cosméticos vão listados no Gate 2 para decisão humana.
- *Nota de permissão:* regras explícitas `Ask` em `evaluate_script` (Chrome DevTools MCP) travam *always allow* e geram round-trips extras; prefira CLI ou ajuste a política de JS do browser nas configurações quando quiser rodada contínua.

**Molde de Briefing para Subagente `browser` (obrigatório quando delegar):**
> Como o subagente inicia com contexto limpo, injete no `Prompt` apenas o essencial:
> - **Escopo & Segurança:** URL local, rotas/modais **alterados pela fatia** (`1280px+` e `320px`/`375px`); *"abrir sim, confirmar destrutivo não"*.
> - **Intenção Visual:** resumo do `design.md` (hierarquia + tabela `Legado → Novo`, se houver).
> - **Padrões do Projeto (≤ 5 bullets):** extraídos de `docs/identidade-visual.md`, `docs/catalogo-reuso.md`, `web-ui-pwa.md` e `docs/preferencias.md` (ex.: paleta/logo da marca sem desvio, não empilhar botões / recolher secundárias em menu `...`; ícones SVG com `aria-label`/tooltip; alvos ≥ `24×24px` desktop / `28×28px` mobile; densidade e tokens de cor/movimento).
> - **Checklist Único (1 passada):** contraste, sobreposição/*clipping* (inclusive SVGs/diagramas), overflow horizontal, 4 estados assíncronos/`Escape`/toasts, *anti-AI-slop*, linguagem humana (zero jargão técnico como `null`/`payload`/`SNAKE_CASE`/`Erro 500`), e erros próprios de console/rede (ignorar `chrome-extension://`).
> - **Retorno:** tabela curta `Sev | Local | Problema | Evidência` (sem redação longa).
