# Tarefas — Fatia 39: Notificação Automática de Atualização da Governança

- [x] **1. [Vermelho] Criar suíte Test-First em `tests/notificacao-atualizacao.test.mjs`**
  - Onde: `tests/notificacao-atualizacao.test.mjs`
  - O quê: Especificar parsing de `.copier-answers.yml`, normalização de origem (`gh:` e fallback local), comparação SemVer (incluindo `-N-gHASH`), cache de 24h em `.git/governanca-update-cache.json`, fallback silencioso offline/sem arquivo, saída `post-commit` no `lefthook-runner.mjs`, presença de `post-commit` em `template/lefthook.yml`, injeção no `SessionStart` de `hook-agente.mjs` sem truncamento, e sincronia SemVer `v4.25.0` / `D67`.
  - Como provar: Executar `node --test tests/notificacao-atualizacao.test.mjs` e confirmar falha legítima antes da implementação.

- [x] **2. [Verde] Implementar `template/scripts/lib/verificar-atualizacao.mjs`**
  - Onde: `template/scripts/lib/verificar-atualizacao.mjs`
  - O quê: Implementar parsing de `.copier-answers.yml`, comparação SemVer, `git ls-remote --tags` com `timeout: 2000` e `GIT_TERMINAL_PROMPT=0`, além de cache de 24h em `.git/governanca-update-cache.json` com tratamento defensivo de erros.
  - Como provar: Testes unitários de parsing, SemVer, cache e fallback offline passando em `tests/notificacao-atualizacao.test.mjs`.

- [x] **3. [Verde] Integrar `post-commit` em `template/scripts/lib/lefthook-runner.mjs` e `template/lefthook.yml`**
  - Onde: `template/scripts/lib/lefthook-runner.mjs` e `template/lefthook.yml`
  - O quê: Adicionar ação `post-commit` no `lefthook-runner.mjs` imprimindo o aviso amigável quando houver versão nova (sempre `exit 0`) e registrar o hook `post-commit` em `template/lefthook.yml`.
  - Como provar: Testes de integração da ação `post-commit` e leitura de `template/lefthook.yml` passando.

- [x] **4. [Verde] Integrar aviso de atualização no `SessionStart` de `template/scripts/hook-agente.mjs`**
  - Onde: `template/scripts/hook-agente.mjs`
  - O quê: Chamar `verificarAtualizacaoGovernanca(raiz)` em `obterMensagemSessao` inserindo o alerta logo após `"Governança Agêntica Ativa."` para não ser truncado pelo limite de 600 caracteres.
  - Como provar: Teste executando `hook-agente.mjs session-start` em repositório temporário com `.copier-answers.yml` desatualizado e cache populado.

- [x] **5. [Refatorar & Documentar] Atualizar `docs/arquitetura.md §5`, SemVer `v4.25.0`, `D67` e `CHANGELOG.md`**
  - Onde: `docs/arquitetura.md`, `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md`, `CHANGELOG.md`.
  - O quê: Registrar `verificar-atualizacao.mjs` no Mapa Físico (`docs/arquitetura.md §5`), sincronizar versão `4.25.0` e decisão `D67`, e validar toda a suíte (`npm test`, `verificar-governanca.mjs`, `openspec validate`).
  - Como provar: `npm test` 100% verde, `node template/scripts/verificar-governanca.mjs` sem violações e `npx --yes @fission-ai/openspec validate --all --no-interactive` aprovado.

## Roteiro de Validação Prática
1. Criar ou usar um repositório consumidor temporário com `.copier-answers.yml` contendo `_commit: v4.24.0` e `_src_path: gh:MRodrigoRS/governanca-agentica`.
2. Executar `node scripts/lib/lefthook-runner.mjs post-commit` e observar no terminal o aviso de nova versão com saída `0`.
3. Executar `echo '{"cwd":"."}' | node scripts/hook-agente.mjs session-start` e confirmar o aviso no início do contexto injetado.

## Notas de Sessão
- **Status:** Aguardando aprovação do plano no Gate 1 para iniciar o ciclo Test-First (Vermelho → Verde → Refatorar).
- **Decisões alinhadas:** Disparo duplo (`post-commit` + `SessionStart`) com cache de 24h em `.git/governanca-update-cache.json`.
