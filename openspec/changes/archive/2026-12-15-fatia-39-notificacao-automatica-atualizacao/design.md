# Design Técnico — Fatia 39: Notificação Automática de Atualização

## Contratos, Dados e Schemas
1. **Módulo `template/scripts/lib/verificar-atualizacao.mjs` (ESM puro, zero dependências externas, `<= 350` linhas):**
   - `parsearCopierAnswers(conteudo)`: extrai `_commit` e `_src_path` do `.copier-answers.yml` via regex simples linha a linha (sem dependência de parser YAML).
   - `normalizarOrigemGit(srcPath)`:
     - `gh:owner/repo` → `https://github.com/owner/repo.git`
     - `https://...` ou `git@...` ou `ssh://...` → mantém como está
     - Caminho local ou vazio → fallback para `https://github.com/MRodrigoRS/governanca-agentica.git`
   - `extrairSemVer(tag)`: extrai `{ major, minor, patch }` de strings como `v4.24.0` ou `v4.12.0-1-gf230f0d` (ignorando pré-releases `alpha`/`beta` quando comparando releases estáveis, e retornando `null` se inválido).
   - `compararSemVer(a, b)`: retorna `-1`, `0` ou `1`.
   - `verificarAtualizacaoGovernanca(raiz, opcoes = {})`:
     - Parâmetros injetáveis para testabilidade sem mock de rede real: `agoraMs`, `ttlMs` (padrão `24 * 60 * 60 * 1000`), `executarLsRemote` (padrão `execFileSync('git', ['ls-remote', '--tags', '--refs', url], { timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] })`).
     - Lê/grava cache em `<raiz>/.git/governanca-update-cache.json` com `{ ultimaChecagemMs, ultimaTag }`. Se `.git` não existir (ou for arquivo de worktree), resolve o diretório Git real ou ignora cache silenciosamente sem falhar.
     - Retorna `{ temAtualizacao, versaoAtual, versaoMaisRecente, mensagem }`.
2. **Integração em `template/scripts/lib/lefthook-runner.mjs` e `template/lefthook.yml`:**
   - Novo caso `'post-commit'` em `executarAcaoLefthook(acao, cwd)`: chama `verificarAtualizacaoGovernanca(cwd)` e, se `temAtualizacao`, imprime aviso formatado no `console.log`. Sempre retorna `0`.
   - Nova seção `post-commit:` em `template/lefthook.yml` executando `node scripts/lib/lefthook-runner.mjs post-commit`.
3. **Integração em `template/scripts/hook-agente.mjs`:**
   - Em `obterMensagemSessao(raiz)`, após `Governança Agêntica Ativa.` (e `telemetriaMatriz`), chama `verificarAtualizacaoGovernanca(raiz)` (capturando qualquer erro) e insere o aviso curto `Atualização da governança disponível: vX -> vY (use /atualizar-governanca).` antes do resumo da mudança ativa.

## Interface e Estados Assíncronos
Não se aplica: entrega puramente de CLI/hooks de terminal e contexto de agente (`cli-biblioteca`), sem interface web ou componentes visuais.

## Regras de Negócio e Segurança
- **Zero bloqueio:** nenhuma falha de I/O, parse, timeout de rede ou ausência de `.copier-answers.yml` pode gerar `exit !== 0` ou impedir `git commit` / `SessionStart`.
- **Anti-travamento:** `git ls-remote` usa `timeout: 2000` ms e `GIT_TERMINAL_PROMPT=0` no `env` para nunca pedir usuário/senha interativamente no meio de um commit ou hook de agente.
- **Segurança & Privacidade:** não armazena credenciais ou tokens no cache `.git/governanca-update-cache.json` (apenas `ultimaChecagemMs` e `ultimaTag`); o cache dentro de `.git/` nunca é versionado pelo Git.
- **Fontes consultadas:** arquitetura interna existente em `template/scripts/hook-agente.mjs`, `template/scripts/lib/lefthook-runner.mjs` e `template/lefthook.yml` (sem bibliotecas externas).
