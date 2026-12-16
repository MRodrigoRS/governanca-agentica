# Proposta: Fatia 40 — Blindagem de Hooks, Sensores, CI de PRs e `copier update`

## Por que

A auditoria formal da matriz `governanca-agentica` (`docs/relatorios/auditoria-governanca/2026-12-16/00-parecer-evolucao.md`) identificou brechas objetivas entre o que a Constituição promete e o que o motor determinístico realmente bloqueia:

1. **Hooks contornáveis (`hook-guards.mjs`, `hook-agente.mjs`, `hooks.json`):** comandos como `cat ".env"`, `cat .env.local`, `Get-Content -Path .env`, `head -n 20 .env`, `git -C dir commit -n`, `git -c core.hooksPath=/dev/null commit`, `LEFTHOOK=0 git commit` e ferramentas como `write_to_file`/`replace_file_content`/`Write`/`Edit`/`Bash` escapam do `PreToolUse`. Além disso, `detectarBypassGit` gera falso positivo quando `git log -n 5` aparece após `;` no mesmo comando que `git commit`, `PostToolUse` está desconectado de `hooks.json`, não há hook `PreCompact` para salvar `.agents/handoff.md`, e `.agents/hooks.json` na raiz usa caminho relativo frágil (`../template/...`).
2. **Pull Requests sem validação real no CI:** em eventos `pull_request`, o `actions/checkout` cria um commit sintético `Merge <sha> into <sha>`; tanto `validar-commit-msg.mjs` quanto `verificar-governanca.mjs --ci` retornam sucesso imediato ao ver o prefixo `Merge `, deixando commits de PR sem verificação. O CI da matriz também não executa `validar-commit-msg.mjs` nem `openspec validate`.
3. **Bypass da Via 2 e cobertura parcial de sensores:** uma pasta vazia em `openspec/changes/` aprova `Via 2` em `classificar-cerimonia.mjs`; commits que alteram apenas banco/manifestos não disparam `auditarPastaMudancaOpenSpec`; `subpastasArchiveStaged` é pulado quando coexiste pasta ativa; `location.reload` ignora `.ts`/`.js` e `location.assign`/`replace`; e o Anti-Mock de Banco ignora `session`, `node:test` (`{ only: true }`, `mock.method`/`mock.module`), `sinon`, `typeorm`, `sequelize`, `knex`, `mongoose` e `supabase`.
4. **Risco no `copier update`:** `.mcp.json` não está protegido em `_skip_if_exists` no `copier.yml` e não há teste E2E cobrindo preservação em `copier update`.

## O que muda

- Endurece `template/scripts/lib/hook-guards.mjs` e `template/scripts/hook-agente.mjs` (`PreToolUse` completo, `PostToolUse`, `PreCompact` automático para `.agents/handoff.md`) e atualiza `template/.agents/hooks.json` e `.agents/hooks.json`.
- Fecha os bypasses de `Via 2` em `template/scripts/lib/classificar-cerimonia.mjs` e `template/scripts/verificar-governanca.mjs`.
- Expande `template/scripts/lib/sensores-codigo.mjs` para cobrir `location.reload`/`assign`/`replace` em `.ts`/`.js`, `{ only: true }` (`node:test`) e Anti-Mock de Banco expandido.
- Corrige validação de Pull Requests em `template/.github/workflows/ci.yml` e `.github/workflows/ci.yml`, adicionando `validar-commit-msg.mjs` e `openspec validate` ao CI da matriz.
- Protege `.mcp.json` em `_skip_if_exists` no `copier.yml`, adiciona teste E2E de `copier update` em `tests/copier-e2e-e-consistencia.test.mjs` e promove a matriz para `v4.26.0` (`D68`).

## Fica de Fora

- Wrappers proprietários por IDE (proibidos por D40).
- Linters arquiteturais de camadas e fluxo `git worktree` (estacionados em `openspec/radar-oportunidades.md`).
- Contratos de auditorias e coerência documental (`fatia-41`).
- Enxugamento de `AGENTS.md`/`constitution.md`, *progressive disclosure* de skills e OpenSpec v2 (`fatia-42`).
