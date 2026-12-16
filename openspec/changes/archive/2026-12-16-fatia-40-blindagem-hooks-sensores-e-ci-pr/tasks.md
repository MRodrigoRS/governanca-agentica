# Tarefas: Fatia 40 — Blindagem de Hooks, Sensores, CI de PRs e `copier update`

- [x] 1. **(Test-First — Vermelho → Verde)** Endurecer guardas de shell e mutação em `template/scripts/lib/hook-guards.mjs`: segmentação por `;`/`&&`/`||`/`|`, bloqueio de `.env*` com aspas/variantes/flags/leitores (`less`/`grep`/`sed`), bloqueio de bypass Git (`git -C/-c`, `git.exe`, `LEFTHOOK=0`) sem falso positivo em `git log -n` posterior, `FERRAMENTAS_MUTACAO`, `extrairConteudoMutacao` e `location.assign`/`replace` + `{ only: true }` em `validarMutacaoConteudoArquivo` — provar em `tests/blindagem-hooks-e-sensores.test.mjs`.
- [x] 2. **(Test-First — Vermelho → Verde)** Completar ciclo de vida em `template/scripts/hook-agente.mjs` (`PreToolUse` validando mutações em Antigravity e Claude Code, `PostToolUse` e `PreCompact` com persistência automática em `.agents/handoff.md`) e atualizar matchers + resolução portátil em `template/.agents/hooks.json` e `.agents/hooks.json` — provar em `tests/blindagem-hooks-e-sensores.test.mjs`.
- [x] 3. **(Test-First — Vermelho → Verde)** Fechar bypasses de `Via 2` em `template/scripts/lib/classificar-cerimonia.mjs` (pasta vazia em `openspec/changes/` não aprova Via 2) e `template/scripts/verificar-governanca.mjs` (auditar delta em commits só de banco/manifestos e auditar `subpastasArchiveStaged` mesmo com pasta ativa coexistindo) — provar em `tests/blindagem-hooks-e-sensores.test.mjs`.
- [x] 4. **(Test-First — Vermelho → Verde)** Expandir sensores estáticos em `template/scripts/lib/sensores-codigo.mjs` (`location.reload`/`assign`/`replace` em `.ts`/`.js`, `{ only: true }` do `node:test`, e Anti-Mock de Banco para `session`, `node:test` `mock.method`/`mock.module`, `sinon`, `typeorm`, `sequelize`, `knex`, `mongoose` e `supabase`) mantendo `<= 350` linhas úteis — provar em `tests/blindagem-hooks-e-sensores.test.mjs`.
- [x] 5. **(Test-First — Vermelho → Verde)** Corrigir validação de Pull Requests em `template/.github/workflows/ci.yml` e `.github/workflows/ci.yml` (`ref: ${{ github.event.pull_request.head.sha }}` para auditar commits reais da PR, além de `validar-commit-msg.mjs` e `openspec validate` no CI da matriz) — provar via asserções estruturais em `tests/blindagem-hooks-e-sensores.test.mjs`.
- [x] 6. **(Test-First — Vermelho → Verde)** Proteger `.mcp.json` em `_skip_if_exists` no `copier.yml`, adicionar teste E2E real de `copier update` em `tests/copier-e2e-e-consistencia.test.mjs` e sincronizar SemVer `v4.26.0` (`D68`) nos artefatos da matriz (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md`, `docs/arquitetura.md`, `AGENTS.md`, `CHANGELOG.md`).

## Roteiro de Validação Prática

1. Executar a suíte completa de testes: `npm test` (confirmando todos os testes anteriores + novos testes da Fatia 40 verdes, incluindo teto `<= 350` linhas úteis em todos os scripts e teste E2E de `copier update`).
2. Validar sintaxe de todos os scripts e especificações OpenSpec: `npx --yes @fission-ai/openspec validate --all --no-interactive`.
3. Rodar o auditor determinístico local: `node template/scripts/verificar-governanca.mjs --staged`.
4. Testar manualmente `hook-agente.mjs` com `pre-compact`, `cat ".env"`, `git -C . commit -n` e `git commit -m "ok"; git log -n 5`.

## Notas de Sessão

- **Decisões fora do plano:** Nenhuma no momento.
- **Bloqueios:** Nenhum. Todas as 6 tarefas concluídas com Test-First (Vermelho → Verde).
- **Próximo passo:** Apresentar Gate 2 (`entrega-fatia-40.md`) e aguardar autorização humana para arquivar e comitar.
