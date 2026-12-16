# governanca Specification

## Purpose

TBD - created by archiving change fatia-39-notificacao-automatica-atualizacao. Update Purpose after archive.

## Requirements

### Requirement: Detecção e comparação de versão da Governança com cache local de 24h
O sistema MUST ler `_commit` e `_src_path` de `.copier-answers.yml`, comparar a versão instalada com a tag SemVer mais recente do repositório matriz via `git ls-remote --tags` (com timeout curto e fallback seguro offline) e armazenar o resultado em `.git/governanca-update-cache.json` com TTL de 24 horas.

#### Scenario: Nova versão disponível na matriz sem cache válido
- **GIVEN** um repositório consumidor com `.copier-answers.yml` contendo `_commit: v4.24.0` e `_src_path: gh:MRodrigoRS/governanca-agentica`
- **AND** ausência de cache válido em `.git/governanca-update-cache.json`
- **WHEN** a função de verificação de atualização é executada e o remoto retorna a tag `v4.25.0`
- **THEN** o módulo retorna `temAtualizacao: true`, `versaoAtual: "v4.24.0"`, `versaoMaisRecente: "v4.25.0"` e grava o cache com timestamp atual em `.git/governanca-update-cache.json`.

#### Scenario: Cache válido dentro da janela de 24 horas evita consulta de rede
- **GIVEN** um arquivo `.git/governanca-update-cache.json` gravado há menos de 24 horas com `ultimaTag: "v4.25.0"`
- **WHEN** a verificação de atualização é executada novamente
- **THEN** o módulo reutiliza `ultimaTag` do cache sem disparar `git ls-remote`.

#### Scenario: Falha de rede, timeout ou ausência de .copier-answers.yml nunca quebra o fluxo
- **GIVEN** um repositório sem `.copier-answers.yml` ou sem conectividade de rede (timeout/erro no `git ls-remote`)
- **WHEN** a verificação de atualização é executada
- **THEN** o módulo retorna `temAtualizacao: false` silenciosamente sem lançar exceção e sem bloquear o caller.

### Requirement: Notificação não-bloqueante no post-commit (Lefthook) e no SessionStart (hook-agente)
O sistema MUST exibir o aviso de atualização disponível no `post-commit` do `template/lefthook.yml` (via `lefthook-runner.mjs`) e injetar o alerta no início de `obterMensagemSessao` em `template/scripts/hook-agente.mjs`, sem truncamento prematuro e com código de saída `0`.

#### Scenario: Exibição de aviso após commit bem-sucedido via post-commit
- **GIVEN** um repositório consumidor com versão desatualizada em `.copier-answers.yml`
- **WHEN** `node scripts/lib/lefthook-runner.mjs post-commit` é executado após um commit
- **THEN** o comando imprime no terminal a mensagem informando a versão atual, a nova versão e o comando de atualização (`/atualizar-governanca` ou `uvx copier update`), encerrando com código `0`.

#### Scenario: Injeção do aviso no início de SessionStart sem corte pelo limite de 600 chars
- **GIVEN** um repositório com mudança ativa extensa em `openspec/changes/` e atualização disponível detectada
- **WHEN** `hook-agente.mjs session-start` gera a mensagem de sessão
- **THEN** o aviso de atualização aparece imediatamente após `"Governança Agêntica Ativa."` antes do resumo da mudança ativa, preservando visibilidade integral dentro dos 600 caracteres.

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
