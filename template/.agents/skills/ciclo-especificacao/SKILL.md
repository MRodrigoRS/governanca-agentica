---
name: ciclo-especificacao
description: Use quando conduzir qualquer alteração de código ou entrega via /proxima-fatia, /fix ou Via 1.5/Via 2 (SDD via OpenSpec, Test-First mandatório e Gates 1 e 2). Não use para descoberta aberta de produto (/descobrir), auditorias read-only ou depuração de causa raiz (/debug).
---

# Skill: Ciclo de Especificação e Desenvolvimento (SDD)

Esta skill orienta qualquer alteração de código no projeto, garantindo conformidade com a Constituição, níveis de cerimônia e Test-First com evidências.

## 1. Escolha do Nível de Cerimônia (Fonte Única — D14 + D32)
- **Via 1a — Correção Pontual (`/fix`):** bug em **no máximo 3 arquivos de produção** (fora testes), exige ≥ 1 arquivo de teste staged, consulta `docs/catalogo-reuso.md` se UI/jogo e **não altera** schemas de banco nem adiciona pacotes em `package.json`. Se alterar comportamento/UX, contrato ou mascarar dívida, alinhe antes de codar. Fluxo: Diagnóstico → Teste **Vermelho** → Código mínimo **Verde** → Prova de Runtime (visual/interativa se UI) → `CHANGELOG.md` (`### Corrigido`) → (opcional: `docs/entregas/AAAA-MM-DD-fix-<slug>.md`) → Gate 2.
- **Via 1b — Ajuste Estético / Copy (`style`):** ajuste visual/copy puro em **no máximo 3 arquivos**, dispensa teste novo e **é isento da discussão pré-plano e do Gate 1**; proibido introduzir condicionais, hooks, handlers ou I/O (anti-contrabando).
- **Via 1.5 — Manutenção Estrutural (`refactor` / `perf` / `style` / `chore` / `build`):** toca **mais de 3 arquivos de produção** ou bump de versão já existente em `package.json`. Bloqueia schemas/migrações, dependências inéditas, manifestos não-npm e linhas sob `### Adicionado` no `CHANGELOG.md`. Se pausar antes do Gate 2, grave `.agents/handoff.md` (`**Status:** Em andamento`, `**Contexto:**`, `**Hipótese / Tentativas:**`, `**Arquivos tocados:**`, `**Próximo passo:**`).
- **Via 2 — Feature / Nova Capacidade:** nova funcionalidade, schema/migração ou pacote novo. Exige delta em `openspec/changes/fatia-XX-<slug>/`, Gate 1, Test-First e Gate 2.

## 2. Via 2 — Seleção da Fatia e Criação do Delta
1. **Fila Executável:** Leia `openspec/roadmap.md`. Se não houver fatia `[ ] Pendente` na Seção 3, acione `.agents/skills/planejar-proxima-fatia/SKILL.md` (`/fatiar`) antes de criar delta.
2. **Leitura Física Obrigatória (Artigo 12):** Leia o bloco físico da fatia em `openspec/roadmap.md` (`Depende de`, `Objetivo de Valor`, `O que ENTRA`, `O que FICA DE FORA`).
3. **Abra o Delta:** `npx --yes @fission-ai/openspec new change fatia-XX-<slug>`.
4. **Preencha os 4 Pilares (`proposal.md`, `specs/`, `design.md`, `tasks.md`):** siga integralmente [references/moldes-openspec-e-runtime.md](references/moldes-openspec-e-runtime.md) §1 (cabeçalhos canônicos, **4 a 8 tarefas atômicas** com **onde + o quê + como provar**, tabela `Legado → Novo` quando houver `Migração de UI`/`Refatoração de UI`, fontes consultadas em `design.md` e **zero abreviamento**).
5. Marque `[~] Em Andamento` em `openspec/roadmap.md` e nos `REQ-XX` vinculados em `openspec/matriz-requisitos.md` (se existir).

## 3. Discussão Pré-Plano, Check-up Arquitetural, Pesquisa Viva e ADR
> **Gate 1 em 2 tempos (Artigo 8 — exceto ajustes triviais/cosméticos `Via 1b`):** antes de fechar `design.md`/`tasks.md`:
1. **Check-up Ativo de Saúde Arquitetural:** inspecione o trecho relacionado buscando acoplamento, caminho vicioso ou dívida; alerte o humano antes de construir em cima.
2. **Pesquisa Viva Obrigatória:** consulte `context7`, `/llms.txt` ou busca web para bibliotecas/APIs/segurança e registre as **fontes consultadas** em `design.md` (ou declare ambiente offline).
3. **Alinhamento `grill-me`:** exponha trade-offs e recomendações (`➡️`) antes de fechar o plano.
4. **ADR:** crie em `docs/adr/` se introduzir novo padrão estrutural, biblioteca central ou persistência.

## 4. Gate 1 — Aprovação do Plano (Parada Obrigatória)
- **Harnesses com artefatos (ex.: Antigravity):** emita `plano-fatia-XX.md` com `RequestFeedback: true`; chat ≤ 20 linhas com link e pergunta: *"Você aprova este plano e desenho técnico da Fatia XX para iniciarmos a implementação?"*
- **Harnesses CLI:** resumo ≤ 20 linhas apontando os arquivos em `openspec/changes/fatia-XX-<slug>/`.
- **Proibido escrever código de produção antes da aprovação.**
- *(Linear MCP):* `whoami` (Artigo 13) e, com confirmação humana, associe/crie a issue e mova para *In Progress*.
- *(Branch por fatia):* se `fluxo_git: branch-por-fatia`, rode `git checkout -b feat/fatia-XX-<slug>`.

## 5. Implementação Test-First (Artigos 2, 9 e 12)
> **Releitura pré-código:** releia `openspec/roadmap.md` e o delta ativo antes da 1ª linha de teste ou código.
Para cada tarefa de `tasks.md`:
1. **Vermelho:** escreva teste com asserções reais (sem `.only` ou oco) e capture a falha legítima.
2. **Verde:** implemente o código mínimo direto para passar.
3. **Refatorar:** aplique *early returns*, DRY, PT-BR (Artigo 10) e prova de mutação mental.
4. **Circuit Breaker:** na **2ª falha seguida**, acione `.agents/skills/depuracao-sistematica/SKILL.md` (`/debug`); na **3ª falha**, pare, registre em `tasks.md` (`## Notas de Sessão`) ou `.agents/handoff.md` e consulte o humano.

## 6. Gate 2 — Entrega, Prova de Runtime e Fechamento Atômico
1. Execute `node scripts/executar-compacto.mjs openspec` (ou `npx --yes @fission-ai/openspec validate --all --no-interactive`), `node scripts/verificar-governanca.mjs`, `npm test` (preferindo testes isolados durante Red→Green e saída compacta no verde) e atualize `CHANGELOG.md` (`### Adicionado`, `### Modificado` ou `### Corrigido`).
2. **Prova de Runtime Pré-Gate 2:** execute conforme o perfil (`api-backend`; `cli-biblioteca`; `desktop`/`mobile`/`jogo`). Para qualquer mudança que toque **arquivo de interface/UI** (mesmo em `cli-biblioteca`/`api-backend`), siga [references/moldes-openspec-e-runtime.md](references/moldes-openspec-e-runtime.md) §2: rode pré-voo determinístico (Camada 1) e **escolha explícita** — se o usuário já pediu vistoria visual no prompt, execute **1 passada cirúrgica** (`@playwright/cli` / `agent-browser` → Playwright MCP → driver/subagente nativo) e salve prints em `docs/relatorios/entregas/<fatia>/prints/`; se **não pediu**, não gaste cota às cegas e declare no Gate 2 `Inspeção visual real: não executada (não solicitada)`. Auditoria cega (`/revisar`) é opcional sob demanda.
3. **Feedback Empírico (somente se houve atrito da governança):** sem interromper a tarefa local, registre em `docs/relatorios/feedback-governanca/AAAA-MM-DD-<slug>.md` (versão/perfil, problema literal, contorno e sugestão definitiva) e cite em 1 linha no `entrega-fatia-XX.md`.
4. **Apresentação (chat ≤ 20 linhas):** emita `entrega-fatia-XX.md` (ou resumo CLI) com evidências Vermelho/Verde, Prova de Runtime (se tocou arquivo de UI sem vistoria pedida, inclua `Inspeção visual real: não executada (não solicitada)` e pergunte: *"Aprovar como está ou rodar 1 passada cirúrgica de inspeção visual no navegador antes de fechar?"*), **destaque obrigatório de válvulas de escape ativas no diff** (`[GOVERNANÇA] VÁLVULAS DE ESCAPE ATIVAS NO DIFF` ou `Nenhuma`) e **Roteiro de Teste Prático** (**atualizando `abrir-sistema.bat` / `abrir-sistema.sh` se houver novo serviço/porta/migração/seed/dependência e citando-o no roteiro**). Peça autorização explícita para commit.
5. **Fechamento Atômico (SOMENTE após aprovação humana — Artigo 11):**
   1. Atualize `REQ-XX` em `openspec/matriz-requisitos.md` (`[x] Entregue` com caminho real em `Prova Real` ou `[-] Descartado`);
   2. Grave `docs/entregas/fatia-XX-<slug>.md` em **linguagem natural e prática** (`## O que mudou na prática`, `## Onde encontrar e como usar`, `## Como testar na prática`, mín. 8 linhas úteis);
   3. Marque `[x] Concluído` em `openspec/roadmap.md` + `Entregue` no Mapa Macro;
   4. Execute `npx --yes @fission-ai/openspec archive fatia-XX-<slug> -y`, `git add .` e `git commit -m "feat(<escopo>): implementa fatia XX - <descrição em PT-BR>"` (em `branch-por-fatia`, abra PR via `gh pr create --fill --template .github/pull_request_template.md`).
6. Limpe/finalize `.agents/handoff.md`, recomende `/compact` ou nova conversa limpa e informe em 1 linha que, quando o humano quiser continuar, basta acionar `/proxima-fatia` ou `/fatiar` (sem disparar `planejar-proxima-fatia` automaticamente no fim do Gate 2).
