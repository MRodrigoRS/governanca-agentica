# Proposal — Fatia 42: Anti-Diluição de AGENTS/Constituição, Progressive Disclosure nas Skills e OpenSpec v2

## Por que
A auditoria de 2026-12-16 (`docs/relatorios/auditoria-governanca/2026-12-16/00-parecer-evolucao.md`) identificou que a abertura de sessão em repositórios gerados carrega ~12.400 tokens (`template/AGENTS.md` + `template/constitution.md` com 36,4 KB e repetições de micro-procedimentos das skills e checklists das rules), que 4 skills excedem o limiar saudável de densidade (`ciclo-especificacao`, `revisar-fatia`, `mesa-de-descoberta`, `atualizar-governanca`) com moldes/tabelas duplicadas em disco, que nenhuma das 19 skills do template adota `description` imperativa com fronteira negativa ou `disable-model-invocation: true` segundo o padrão `agentskills.io`, e que o protocolo ainda referencia `/opsx-*` (OpenSpec v1) e prioriza Playwright MCP antes de Browser CLI token-efficient (`@playwright/cli` / `agent-browser`).

Por decisão humana registrada no parecer (Meio-Termo Blindado), `template/AGENTS.md` e `@[constitution.md](constitution.md)` permanecem **ambos sempre carregados na abertura** para impedir que agentes ignorem cláusulas constitucionais, concentrando a redução de tokens na eliminação de duplicação interna e em *progressive disclosure* nas skills.

## O que muda
1. **Meio-Termo Blindado (`template/AGENTS.md` + `template/constitution.md`):** mantém `@[constitution.md](constitution.md)` na abertura e todos os 14 Artigos completos, enxugando duplicações internas e micro-procedimentos operacionais que já vivem em `.agents/rules/` e `.agents/skills/`.
2. ***Progressive Disclosure* (`references/`) e Anti-Duplicação nas Skills:** extrai moldes extensos de `ciclo-especificacao`, `revisar-fatia`, `mesa-de-descoberta` e `atualizar-governanca` para `references/*.md`; desidrata a Tabela das 4 Vias repetida em 5 skills, exemplos longos de `grill-me`, cópia do Artigo 14 em `reuso-e-modularizacao` (instruindo `node scripts/painel-projeto.mjs --json`) e torna `gerar-prompt-ui.mjs` condicional em `vistoria-ui`.
3. **Frontmatter `agentskills.io` nas 20 Skills:** padroniza `description` em modo imperativo com fronteira negativa (`Use quando... Não use para...`) em todas as 19 skills de `template/.agents/skills/` + `.agents/skills/auditar-governanca/`, e adiciona `disable-model-invocation: true` nas skills estritamente manuais.
4. **OpenSpec v2 + Browser CLI Token-Efficient:** atualiza `/opsx-*` para `/openspec-*` + `openspec-verify-change` em `inicializar-stack/SKILL.md` e prioriza `@playwright/cli` / `agent-browser` antes do Playwright MCP em `ciclo-especificacao`, `vistoria-ui` e `web-ui-pwa.md.jinja`.
5. **Suíte Test-First + SemVer `v4.28.0` (`D70`):** cria `tests/anti-diluicao-skills-e-openspec-v2.test.mjs`, adapta testes que leem conteúdo movido para `references/*.md` e sincroniza versão `v4.28.0` / decisão `D70`.

## Fica de Fora
- Remover `@[constitution.md](constitution.md)` da abertura de sessão (explicitamente rejeitado pelo humano).
- Criar schema customizado `openspec/schemas/governanca-v4/schema.yaml` ou pipeline automatizado de *trigger evals* (permanecem em `openspec/radar-oportunidades.md`).
- Alterar o motor determinístico em `template/scripts/` (já blindado na Fatia 40).
