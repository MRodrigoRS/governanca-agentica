# Delta Spec: Governança Determinística — Blindagem de Hooks, Sensores, CI de PRs e `copier update`

## ADDED Requirements

### Requirement: Guardas determinísticos de shell e `.env*` sem falsos positivos em comandos compostos
O módulo `template/scripts/lib/hook-guards.mjs` SHALL analisar comandos segmentados por operadores de shell (`;`, `&&`, `||`, `|`) fora de aspas, bloqueando leituras de `.env*` (com aspas, variantes `.env.local`/`.env.production`, flags intermediárias e leitores `less`/`grep`/`sed`/`awk`) e tentativas de bypass Git (`--no-verify`, `-n` no segmento do `git commit`, `git -C/-c`, `git.exe`, `LEFTHOOK=0`), sem gerar falso positivo quando `-n` pertencer a outro comando posterior como `git log -n 5`.

#### Scenario: Bloqueio de leitura `.env*` com aspas, variante ou flag intermediária
- **GIVEN** um comando de shell interceptado pelo hook `PreToolUse`
- **WHEN** o comando executa `cat ".env"`, `cat .env.local`, `Get-Content -Path .env`, `head -n 20 .env` ou `grep SECRET .env`
- **THEN** `ehComandoLeituraEnv` retorna `true` e o hook bloqueia a execução (`deny` / exit 2)
- **AND** comandos lendo `.env.example`, `.env.template` ou `.env.sample` continuam permitidos.

#### Scenario: Bloqueio de bypass Git avançado sem falso positivo em `git log -n`
- **GIVEN** comandos de shell enviados ao `hook-agente.mjs`
- **WHEN** o comando executa `git -C sub commit -n -m "teste"`, `git -c core.hooksPath=/dev/null commit -m "x"`, `LEFTHOOK=0 git commit -m "x"` ou `git add .; git commit -n -m "x"`
- **THEN** `detectarBypassGit` retorna `true` e o hook bloqueia a execução
- **WHEN** o comando executa `git commit -m "feat(x): entrega valida"; git log -n 5 --oneline`
- **THEN** `detectarBypassGit` retorna `false` (não gera falso positivo) e `detectarComandoSensivelOuDestrutivo` retorna `true` (`force_ask`).

### Requirement: Ciclo de vida completo de hooks (`PreToolUse`, `PostToolUse`, `PreCompact`) e resolução portátil
O `template/scripts/hook-agente.mjs` e os manifestos `template/.agents/hooks.json` e `.agents/hooks.json` SHALL cobrir todas as ferramentas de mutação de arquivo no `PreToolUse` (Antigravity e Claude Code), expor `PostToolUse` e `PreCompact` (persistência automática de `.agents/handoff.md` sem falhar a sessão), e resolver o caminho do script independentemente do `cwd` (raiz ou `.agents/`).

#### Scenario: Persistência automática de handoff no evento `PreCompact`
- **GIVEN** um repositório com mudança ativa em `openspec/changes/` ou arquivos modificados no working tree
- **WHEN** `hook-agente.mjs pre-compact` é executado com payload JSON
- **THEN** `.agents/handoff.md` é criado ou atualizado com `**Status:** Em andamento`, `**Contexto:**`, `**Arquivos tocados:**` e `**Próximo passo:**`
- **AND** o processo encerra sempre com exit code `0`.

#### Scenario: Validação de mutação em `PreToolUse` para ferramentas modernas e `pre-tool-claude`
- **GIVEN** chamadas `PreToolUse` com `write_to_file`, `replace_file_content`, `multi_replace_file_content`, `Write` ou `Edit`
- **WHEN** o conteúdo contém `location.reload(` em frontend ou `.only(` / `{ only: true }` em teste
- **THEN** tanto `pre-tool` quanto `pre-tool-claude` bloqueiam a mutação com mensagem normativa clara.

### Requirement: Fechamento de bypass da Via 2 em deltas vazios, banco/manifestos e `archive/` simultâneo
O motor `classificar-cerimonia.mjs` e `verificar-governanca.mjs` SHALL exigir que um delta ativo em `openspec/changes/` contenha artefatos válidos (não pasta vazia), auditar o delta também quando o commit tocar apenas banco ou manifestos, e auditar `subpastasArchiveStaged` mesmo quando coexistir outra pasta ativa em `openspec/changes/`.

#### Scenario: Pasta vazia em `openspec/changes/` não aprova Via 2
- **GIVEN** um repositório com pasta vazia `openspec/changes/fatia-vazia/` e alteração em `prisma/schema.prisma` ou `src/app.ts`
- **WHEN** `validarCerimoniaNoCommit` é executado
- **THEN** a pasta vazia não é considerada delta ativo e o commit é bloqueado exigindo delta formal válido.

#### Scenario: Coexistência de pasta ativa e `archive/` staged audita ambos
- **GIVEN** um commit com `openspec/changes/archive/2026-01-01-fatia-x/` staged e outra pasta ativa em `openspec/changes/fatia-y/`
- **WHEN** `verificar-governanca.mjs` audita o escalonamento de deltas
- **THEN** tanto a pasta ativa quanto a subpasta arquivada staged são auditadas por `auditarPastaMudancaOpenSpec`.

### Requirement: Expansão de sensores estáticos de Reatividade Limpa e Anti-Mock de Banco
O módulo `template/scripts/lib/sensores-codigo.mjs` SHALL detectar recarregamento forçado (`location.reload`, `location.assign`, `location.replace`, `window.location.href =`) também em arquivos `.ts`/`.js`, detectar `{ only: true }` do `node:test`, e bloquear mocks de banco próprio envolvendo `session`, `node:test` (`mock.method`/`mock.module`), `sinon`, `typeorm`, `sequelize`, `knex`, `mongoose` e `supabase` (respeitando a válvula `governanca:mock-banco-justificado`).

#### Scenario: Bloqueio de `location.assign` em `.ts` e de `mock.method` / `sinon` / `supabase` em testes
- **GIVEN** um arquivo `src/utils/navegacao.ts` contendo `window.location.assign('/home')` e um teste `tests/repo.test.ts` contendo `sinon.stub(supabase, 'from')` ou `test('x', { only: true }, ...)`
- **WHEN** `verificarLocationReload` e `verificarIntegridadeDeTestes` são executados
- **THEN** todas as violações são reportadas na lista de erros do auditor.

### Requirement: Validação real de Pull Requests no CI e proteção de `.mcp.json` no `copier update`
Os workflows `template/.github/workflows/ci.yml` e `.github/workflows/ci.yml` SHALL validar os commits reais da branch de Pull Request (fazendo checkout do `github.event.pull_request.head.sha` em `pull_request` e rodando `validar-commit-msg.mjs` e `openspec validate` também no CI da matriz), e `copier.yml` SHALL proteger `.mcp.json` em `_skip_if_exists`, comprovado por teste E2E de `copier update`.

#### Scenario: `copier update` preserva `.mcp.json` e `openspec/roadmap.md` customizados
- **GIVEN** um projeto consumidor gerado via `copier copy` onde o usuário customizou `.mcp.json` e `openspec/roadmap.md`
- **WHEN** `uvx copier update` é executado sobre o repositório consumidor
- **THEN** as customizações locais de `.mcp.json` e `openspec/roadmap.md` permanecem intactas.
