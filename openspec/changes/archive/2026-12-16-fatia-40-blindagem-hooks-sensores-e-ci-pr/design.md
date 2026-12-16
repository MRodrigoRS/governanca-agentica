# Design Técnico: Fatia 40 — Blindagem de Hooks, Sensores, CI de PRs e `copier update`

## Contratos, Dados e Schemas

### 1. Segmentação de Comandos e Guardas (`template/scripts/lib/hook-guards.mjs`)
- Introduzir helper puro `segmentarComandosShell(comando)` que remove trechos entre aspas simples/duplas preservando delimitadores e separa segmentos por `;`, `&&`, `||` e `|`.
- `detectarBypassGit(comando)`:
  - Retorna `true` se qualquer segmento contiver `--no-verify`, `LEFTHOOK=0` (ou `$env:LEFTHOOK='0'`), `git -c core.hooksPath=...`, ou se um segmento for `git(\.exe)?` com flags globais opcionais (`-C <dir>`, `-c <k=v>`, `--git-dir=...`, `--work-tree=...`) seguido de `commit` e flag `-n` / `-[a-zA-Z]*n[a-zA-Z]*` **no mesmo segmento**.
  - Evita o falso positivo empírico onde `git commit -m "ok"; git log -n 5` era bloqueado indevidamente.
- `detectarComandoSensivelOuDestrutivo(comando)`:
  - Avalia cada segmento de `segmentarComandosShell` aceitando `git(.exe)?` com flags globais opcionais (`-C`, `-c`) antes de `commit|push|tag|reset --hard|clean -f|restore .|checkout .`.
- `ehComandoLeituraEnv(comando)`:
  - Avalia cada segmento aceitando leitores `cat|type|Get-Content|gc|more|head|tail|less|grep|sed|awk|bat` com quaisquer flags intermediárias (`-Path`, `-n 20`, `-i`, etc.) e argumento `.env` ou `.env.<variante>` (com ou sem aspas), mantendo isenção explícita para `.env.example`, `.env.template` e `.env.sample`.
- `FERRAMENTAS_MUTACAO`: `Set(['write_file', 'edit_file', 'write_to_file', 'replace_file_content', 'multi_replace_file_content', 'Write', 'Edit'])`.
- `extrairConteudoMutacao(args)`: extrai `Content`, `Replacement`, `CodeContent`, `ReplacementContent`, `new_string`, `content`, ou concatena `Edits`/`ReplacementChunks`.
- `validarMutacaoConteudoArquivo(caminhoArquivo, conteudo)`:
  - Amplia verificação de `location.reload`/`location.assign`/`location.replace`/`window.location.href =` para `.ts`/`.js` (exceto arquivos de teste e scripts de governança).
  - Detecta `{ only: true }` (`node:test`) além de `.only(`.
- `persistirHandoffPreCompact(raiz)` (em `hook-guards.mjs` para manter `hook-agente.mjs` ≤ 350 linhas úteis):
  - Lê `openspec/changes/` ativas e `git status --short` (falha silenciosa se fora de Git).
  - Se `.agents/handoff.md` já existir com `**Status:** Em andamento` preenchido manualmente, preserva `**Contexto:**` e atualiza a seção `**Arquivos tocados:**` e timestamp; caso contrário, gera um `.agents/handoff.md` estruturado compatível com `resumirHandoffAvulso`.

### 2. Manifestos de Hooks (`template/.agents/hooks.json` e `.agents/hooks.json`)
- Atualizar `matcher` de `PreToolUse` para:
  `run_command|Bash|write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content|Write|Edit|read_file|view_file|Read`
- Adicionar `PostToolUse` (para ferramentas de mutação chamando `post-tool-claude`) e `PreCompact` (chamando `pre-compact`).
- Em `.agents/hooks.json` da raiz da matriz, substituir `node ../template/scripts/hook-agente.mjs` pelo mesmo bootstrap portátil via `node -e` que verifica `template/scripts/hook-agente.mjs` e `../template/scripts/hook-agente.mjs`, funcionando tanto com `cwd` na raiz quanto em `.agents/`.

### 3. Cerimônia Via 2 (`classificar-cerimonia.mjs` e `verificar-governanca.mjs`)
- `temDeltaAtivo` em `classificar-cerimonia.mjs`: exige que a subpasta em `openspec/changes/` contenha ao menos `proposal.md` ou `tasks.md` (pasta vazia deixa de aprovar Via 2).
- `auditarEscalonamentoEDeltas` em `verificar-governanca.mjs`:
  - Dispara auditoria do delta sempre que `(arquivosProducao.length > 0 || arquivosBanco.length > 0 || arquivosManifesto.length > 0)` e `(possuiMudancaAtiva || possuiMudancaArquivadaStaged)`.
  - Audita `mudancasAtivas` **e** `subpastasArchiveStaged` de forma independente (removendo o `else` que pulava `archive/` quando havia outra pasta ativa).

### 4. Sensores Estáticos (`template/scripts/lib/sensores-codigo.mjs`)
- `verificarLocationReload`: inspeciona `ehArquivoDeFrontend(arq)` **ou** arquivos `.ts`/`.js` de produção (`ehArquivoDeProducao(arq)` excluindo `template/scripts/`), buscando `location.reload(`, `window.location.reload(`, `location.assign(`, `window.location.assign(`, `location.replace(`, `window.location.replace(` e `window.location.href =`.
- `verificarIntegridadeDeTestes`:
  - Adiciona detecção de `/\{\s*only\s*:\s*true\s*\}/` (`node:test`).
  - Expande `padroesMockBanco` para cobrir `session`, `mock.method`/`mock.module` (`node:test`), `sinon.stub`/`sinon.mock`, `typeorm`, `sequelize`, `knex`, `mongoose` e `supabase`.
- Orçamento de linhas úteis: `sensores-codigo.mjs` permanece ≤ 330 linhas úteis (abaixo do teto de 350 do Artigo 14).

### 5. CI de Pull Requests (`template/.github/workflows/ci.yml` e `.github/workflows/ci.yml`)
- No job de governança (`governanca-e-specs` no template e `sintaxe-e-validacao` na matriz):
  - Usar `ref: ${{ github.event.pull_request.head.sha }}` no `actions/checkout@v4` (vazio em `push`, usa `HEAD`; em `pull_request`, faz checkout do commit real da PR em vez do commit sintético `Merge <sha> into <sha>`).
  - Na matriz (`.github/workflows/ci.yml`), adicionar os passos `Validar Mensagem de Commit (Conventional Commits PT-BR)` e `Validar OpenSpec`.

### 6. `copier.yml` e Teste E2E de `copier update`
- Adicionar `".mcp.json"` em `_skip_if_exists` no `copier.yml`.
- Adicionar teste em `tests/copier-e2e-e-consistencia.test.mjs` que executa `copier copy` → comita no repo temporário → customiza `.mcp.json` e `openspec/roadmap.md` → comita → executa `uvx copier update --defaults --vcs-ref=HEAD --skip-answered` e comprova preservação integral das customizações.

## Interface e Estados Assíncronos

Não se aplica: esta fatia atua exclusivamente em scripts determinísticos CLI (`template/scripts/`), manifestos JSON/YAML de hooks/CI/Copier e suíte de testes automatizados (`tests/`), sem interface gráfica ou rotas web.

## Regras de Negócio e Segurança

- **Zero Dependências Externas:** todos os módulos mantêm exclusivamente Node.js ESM nativo (`node:fs`, `node:path`, `node:child_process`).
- **Teto Anti-Monólito (Artigo 14):** `hook-agente.mjs`, `hook-guards.mjs`, `verificar-governanca.mjs`, `classificar-cerimonia.mjs` e `sensores-codigo.mjs` permanecem rigorosamente ≤ 350 linhas úteis (verificado por `tests/blindagem-motor-e-agregador.test.mjs`).
- **Padrão Universal Puro (D40):** zero wrappers proprietários criados; apenas `.agents/hooks.json` universal.
- **Falha Segura no `PreCompact`:** erros de I/O ou ambiente fora de Git nunca interrompem a compactação da sessão (`exit 0` garantido).
- **Fontes Consultadas:** documentação oficial de GitHub Actions (`actions/checkout@v4` e `github.event.pull_request.head.sha`), hooks de ciclo de vida (`PreToolUse`, `PostToolUse`, `PreCompact`) e `copier update` registradas no parecer `docs/relatorios/auditoria-governanca/2026-12-16/01-pesquisador-ecossistema.md` e `03-motor-vs-regra.md`.
