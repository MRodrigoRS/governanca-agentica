# Design — Fatia 42: Anti-Diluição de AGENTS/Constituição, Progressive Disclosure nas Skills e OpenSpec v2

## Contratos, Dados e Schemas
1. **Meio-Termo Blindado (`template/AGENTS.md` + `template/constitution.md`):**
   - `template/AGENTS.md`: preserva `<!-- governanca:inicio v4.28.0 ... -->`, `@[constitution.md](constitution.md)`, o Cartão de Invariantes `P0`, a Matriz Universal de Leitura Pré-Edição (4 linhas), as seções enxutas de condução/cerimônia/docs e a tabela de comandos `/` (mantendo 100% da paridade de aliases `/` validada por `tests/contratos-auditorias-e-coerencia.test.mjs`). Orçamento alvo: bloco gerenciado `<= 85` linhas (contra 71 atuais, mas com linhas bem mais curtas e menos caracteres totais).
   - `template/constitution.md`: preserva integralmente os 14 Artigos (`## Artigo 1` .. `## Artigo 14`) e a tabela de 3 Faixas (`P0`, `P1`, `P2`), enxugando prosa redundante e detalhes operacionais já cobertos em `.agents/rules/*.md` e `.agents/skills/*/references/*.md`, mantendo todas as âncoras normativas verificadas pela suíte de 249 testes. Orçamento alvo: `<= 145` linhas e `<= 24.000` caracteres (redução de ~35–45% sobre os 36.4 KB / 201 linhas atuais, sem apagar nenhuma cláusula pétrea).
2. ***Progressive Disclosure* (`references/*.md`) nas 4 skills longas (`SKILL.md <= 95` linhas):**
   - `template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md`: recebe o detalhamento completo dos 4 pilares OpenSpec (`proposal.md`, `specs/`, `design.md` com tabela `Legado → Novo`, `tasks.md` 4–8 tarefas atômicas) e o protocolo detalhado da Prova de Runtime Visual + Interativa em `web-ui` (priorizando `@playwright/cli` / `agent-browser` antes do Playwright MCP).
   - `template/.agents/skills/revisar-fatia/references/roteiro-inspetor-forense.md`: recebe a estrutura detalhada do Relatório Factual do Inspetor Forense (itens 1 a 9).
   - `template/.agents/skills/mesa-de-descoberta/references/molde-capitulo.md`: recebe o molde YAML/Markdown do capítulo compatível com NotebookLM/Obsidian/Mermaid.
   - `template/.agents/skills/atualizar-governanca/references/migracao-v3-para-v4.md`: recebe o roteiro legado de migração Governança v3 → v4 (Rolling Wave).
   - **Adaptação de testes existentes:** testes que antes inspecionavam apenas `SKILL.md` buscando strings movidas para `references/*.md` passam a ler `SKILL.md` + `references/*.md` da respectiva skill (helper local de leitura composta), mantendo 100% da garantia contratual.
3. **Anti-Duplicação Transversal nas Skills:**
   - Substituir a repetição da Tabela das 4 Vias em `auditoria-seguranca`, `vistoria-ui`, `planejar-auditoria`, `depuracao-sistematica` e `revisar-conhecimento` por referência concisa a `ciclo-especificacao/SKILL.md §1` (preservando os nomes das vias `Via 1a /fix`, `Via 1b`, `Via 1.5`, `Via 2` onde testados).
   - Enxugar exemplos extensos de `grill-me` em `inicializar-stack/SKILL.md` e `refinar-ideia/SKILL.md` (mantendo o formato `❓` + `➡️`).
   - Enxugar `reuso-e-modularizacao/SKILL.md §2` referenciando o Artigo 14 e adicionando `node scripts/painel-projeto.mjs --json` no roteiro de `/auditar-reuso`.
   - Tornar `gerar-prompt-ui.mjs` condicional em `vistoria-ui/SKILL.md` (acionado para páginas com problemas relevantes ou nota baixa, não obrigatório para telas já excelentes).
4. **Frontmatter `agentskills.io` nas 20 Skills:**
   - Todas as 19 skills em `template/.agents/skills/*/SKILL.md` + `.agents/skills/auditar-governanca/SKILL.md`:
     - `description`: inicia com `Use quando ...` (imperativo, citando aliases `/` aplicáveis) e termina com `Não use ...` (fronteira negativa explícita).
     - `disable-model-invocation: true` obrigatório nas 10 skills estritamente manuais: `atualizar-governanca`, `auditoria-produto`, `auditoria-seguranca`, `auditoria-ux-analytics`, `explorar-produto`, `planejar-auditoria`, `revisar-conhecimento`, `revisar-fatia`, `vistoria-ui` e `auditar-governanca`.
5. **OpenSpec v2 e Browser CLI Token-Efficient:**
   - `template/.agents/skills/inicializar-stack/SKILL.md`: substituir `/opsx-*` por `/openspec-*` e citar `openspec-verify-change` (OpenSpec v2).
   - `template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md` (e resumo em `SKILL.md`), `template/.agents/skills/vistoria-ui/SKILL.md` e `template/.agents/rules/web-ui-pwa.md.jinja`: priorizar **Browser CLI token-efficient** (`@playwright/cli` ou `agent-browser`) antes do **Playwright MCP** (e manter driver nativo de navegador do harness / fallback honesto).
6. **SemVer `v4.28.0` / `D70`:**
   - Atualizar `package.json`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md` (`D70`), `docs/arquitetura.md`, `CHANGELOG.md`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja` e `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`.

## Interface e Estados Assíncronos
Não se aplica: a matriz `governanca-agentica` é um repositório `cli-biblioteca` (documentação normativa, skills Markdown e testes Node.js ESM), sem interface web ou estados assíncronos de UI.

## Regras de Negócio e Segurança
- **Preservação Constitucional (Decisão Humana 2026-12-16):** proibida a remoção de `@[constitution.md](constitution.md)` de `template/AGENTS.md` ou supressão de qualquer um dos 14 Artigos.
- **Zero Dependências Externas e Padrão Universal Puro (D40):** nenhuma dependência externa adicionada; nenhum wrapper proprietário criado.
- **Fontes Consultadas (Pesquisa Viva registrada no Parecer 2026-12-16):**
  - Context Engineering & `AGENTS.md`: `https://arxiv.org/abs/2507.11538`, `https://arxiv.org/html/2602.11988v1`, `https://www.humanlayer.dev/blog/writing-a-good-claude-md`.
  - Agent Skills (`agentskills.io`): `https://agentskills.io/specification`, `https://agentskills.io/skill-creation/optimizing-descriptions`.
  - OpenSpec v2: `https://openspec.dev/docs/upgrade-to-2`.
  - Browser CLI token-efficient: `https://playwright.dev/agent-cli/introduction`, `https://agent-browser.dev/`.
