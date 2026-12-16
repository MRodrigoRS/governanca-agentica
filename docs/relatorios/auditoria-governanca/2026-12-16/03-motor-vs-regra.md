# Parecer Técnico — Subagente 3: Auditor Motor × Regra (`governanca-agentica` v4.25.1)

> **Data:** 2026-12-16 | **Modelo:** `pro` (*read-only*)

Auditoria read-only concluída sobre `template/scripts/*.mjs`, `template/scripts/lib/*.mjs`, `template/.agents/hooks.json`, `.agents/hooks.json`, `copier.yml`, `template/lefthook.yml`, `lefthook.yml`, `template/.github/workflows/ci.yml`, `.github/workflows/ci.yml`, `tests/*.test.mjs`, `template/constitution.md`, `template/AGENTS.md`, `template/.agents/rules/*.jinja` e `.agents/rules/*.md`.

---

## A. Furos Motor × Regra (Prometido vs. Executado)

1. **`template/scripts/hook-agente.mjs` já excede 350 linhas úteis e escapou da suíte anti-monólito**
   - **Onde:** `template/scripts/hook-agente.mjs` (**360 linhas úteis** / 437 totais), `tests/blindagem-motor-e-agregador.test.mjs:248-262`, `.agents/rules/matriz-governanca.md:23`, `docs/particularidades.md:37`, `docs/arquitetura.md:76`.
   - **Furo:** Na matriz, `template/scripts/*.mjs` são arquivos de produção (`classificar-arquivos.mjs:113-127`). `hook-agente.mjs` já passou do teto (estava em 357 antes de `91b417cb` e 360 hoje), então a catraca em `sensores-codigo.mjs:297` deixa passar enquanto não crescer. Enquanto isso, `tests/blindagem-motor-e-agregador.test.mjs:248-253` só audita `verificar-governanca.mjs` (285 linhas úteis) e `lib/*.mjs`, ignorando `hook-agente.mjs`, `validar-commit-msg.mjs`, `painel-projeto.mjs` e `gerar-prompt-ui.mjs`. Além disso, `matriz-governanca.md:23`, `docs/particularidades.md:37` e `docs/arquitetura.md:76` ainda afirmam de forma obsoleta que `verificar-governanca.mjs` excede 350 linhas.

2. **Brecha de Bypass da Via 2 quando há pasta vazia/alheia em `openspec/changes/` + mudança sem código `.ts/.js` (ex.: banco/pacotes)**
   - **Onde:** `template/scripts/lib/classificar-cerimonia.mjs:157-171` e `template/scripts/verificar-governanca.mjs:127-166`.
   - **Furo:** Em `classificar-cerimonia.mjs:169-171`, basta existir *qualquer* subdiretório em `openspec/changes/` (mesmo vazio ou de outra fatia) para `validarCerimoniaNoCommit` aprovar `Via 2`. E em `verificar-governanca.mjs:161`, `auditarPastaMudancaOpenSpec` só roda se `arquivosProducao.length > 0`. Como `schema.prisma`, `.sql` e `package.json` retornam `false` em `ehArquivoDeProducao` (`classificar-arquivos.mjs:169-182`), alterar banco ou instalar pacotes novos com uma pasta vazia `openspec/changes/dummy/` passa ileso tanto no `verificar-governanca.mjs` quanto no `validar-commit-msg.mjs`.
   - **Agravante:** Em `verificar-governanca.mjs:163-182`, se existir uma pasta ativa em `openspec/changes/` e ao mesmo tempo houver `openspec/changes/archive/<fatia>/` staged, o `else` (linhas 167-182) nunca executa e o delta arquivado não passa por `auditarPastaMudancaOpenSpec`.

3. **Hook `PostToolUse` (`post-tool-claude`) implementado e testado, mas desconectado dos `hooks.json`; paridade parcial nos matchers/ferramentas**
   - **Onde:** `template/scripts/hook-agente.mjs:172-290, 421-426`, `template/.agents/hooks.json:1-24`, `.agents/hooks.json:1-24`.
   - **Furo:** Ambos os `hooks.json` configuram apenas `PreToolUse` e `SessionStart` (`PostToolUse` não está plugado). Em `hook-agente.mjs:219-257`, `processarPreToolClaude` não chama `validarMutacaoConteudoArquivo` (logo não bloqueia `location.reload`, `.only(` nem placeholders no `PreToolUse` Claude). Em `template/.agents/hooks.json:6` e `hook-agente.mjs:187-189`, o matcher/handler cobre apenas `write_file|edit_file|read_file|view_file|Read`, ficando cego se o harness usar `write_to_file`, `replace_file_content`, `multi_replace_file_content` (Antigravity) ou `Write`/`Edit`/`Bash` (Claude Code). Além disso, `.agents/hooks.json:10,19` na raiz usa caminho relativo rígido `../template/scripts/hook-agente.mjs`, que quebra se o harness disparar o hook com `cwd` na raiz do repo em vez de `.agents/`.

4. **Bypass de `--no-verify`/`-n`, `LEFTHOOK=0` e leitura de `.env*` via shell no `hook-agente.mjs`**
   - **Onde:** `template/scripts/hook-agente.mjs:69-118`.
   - **Furos:**
     - `detectarBypassGit` (linha 76) e `detectarComandoSensivelOuDestrutivo` (linha 87) exigem `git\s+commit|push|tag`. Flags antes do subcomando (`git -C subdir commit -n`, `git -c core.hooksPath=/dev/null commit`), encadeamentos sem espaço (`cmd;git commit -n`), `git.exe` ou desativação via `LEFTHOOK=0 git commit ...` não são interceptados.
     - `ehComandoLeituraEnv` (linha 116: `/(^|\s)(cat|type|Get-Content|gc|more|head|tail)\s+([^\s]*\.env(?!\.(?:example|template|sample)))(\s|$)/i`) **não bloqueia**: (a) caminhos entre aspas (`cat ".env"`, pois termina com `"` e `semStrings` removeu o conteúdo entre aspas); (b) variantes `.env.local`/`.env.production` (pois exige `\s|$` logo após `.env`); (c) flags antes do caminho (`Get-Content -Path .env`, `head -n 20 .env`); nem (d) outros leitores (`less`, `grep`, `sed`, `node -e`, `python -c`).

5. **PRs no GitHub Actions pulam validação de `commit-msg` e de cerimônia `--ci`**
   - **Onde:** `template/.github/workflows/ci.yml:38-41`, `template/scripts/validar-commit-msg.mjs:45-53`, `template/scripts/verificar-governanca.mjs:90-97`.
   - **Furo:** Em eventos `pull_request`, o `actions/checkout` cria um commit sintético `Merge <sha> into <sha>`. `git log -1 --pretty=%B` lê essa mensagem de merge, e tanto `validar-commit-msg.mjs:46` quanto `auditarCerimoniaModoCi` (`verificar-governanca.mjs:91`) aceitam `Merge ` imediatamente com `exit 0`. Resultado: nenhum commit de PR é validado em formato, PT-BR ou cerimônia no CI.

6. **Quebras silenciosas e falsos bloqueios em comandos npm no CI do template (`template/.github/workflows/ci.yml`)**
   - **Onde:** `template/.github/workflows/ci.yml:79-82` e `127`.
   - **Furo 1:** `npm run | grep -q "lint"` (idem `test`, `build`, `typecheck|type-check`) faz match por substring no output inteiro de `npm run` (nomes e comandos). Um script `lint:fix` ou `test:unit` sem script `lint` ou `test` dispara `npm run lint` / `npm test` e quebra com `Missing script`.
   - **Furo 2:** `npm run typecheck || npm run type-check` mascara uma falha real de `typecheck` tentando rodar `type-check` em seguida.
   - **Furo 3:** Linha 127 (`ls *.sln || ls *.csproj`) e `lefthook-runner.mjs:98-100` só detectam projetos .NET na raiz (ignoram `src/App/App.csproj` se não houver `.sln` na raiz).

7. **Gap de paridade no CI/Lefthook da Matriz e no `copier.yml`**
   - **Onde:** `.github/workflows/ci.yml:28-42, 52-94`, `lefthook.yml:5`, `copier.yml:16-38`.
   - **Furos:**
     - `lefthook.yml:5` e `.github/workflows/ci.yml:28-42` checam sintaxe de 14 scripts, mas **esquecem 4 scripts recentes**: `painel-projeto.mjs`, `metricas-git.mjs`, `painel-html.mjs` e `verificar-atualizacao.mjs`.
     - O CI da matriz não executa `validar-commit-msg.mjs`, `openspec validate` nem `gitleaks`, e `lefthook.yml` (raiz) também não executa `openspec validate`.
     - `copier.yml:16-38` não inclui `.mcp.json` em `_skip_if_exists`, embora `template/docs/guia-skills-e-documentos.md:114` e `inicializar-stack/SKILL.md` orientem que o usuário/agente customize `.mcp.json` (risco de conflito/sobrescrita no `copier update`).
     - `template/AGENTS.md:42` omite `painel-projeto.mjs` e `gerar-prompt-ui.mjs` ao listar os scripts isentos (já listados em `classificar-arquivos.mjs:134-135`).

8. **Regras constitucionais/modulares sem enforcement determinístico ou com cobertura parcial**
   - **Onde:** `template/constitution.md:5, 48, 83, 144`, `template/scripts/lib/sensores-codigo.mjs:83-157`, `template/lefthook.yml:30-35`, `template/scripts/verificar-governanca.mjs:240-246`.
   - **Furos:**
     - `Artigo 6.1` (`location.reload`): `sensores-codigo.mjs:83` e `hook-agente.mjs:126` só varrem `.tsx/.jsx/.vue/.svelte/.html`, ignorando `.ts` e `.js` (ex.: `src/lib/auth.ts`, `public/app.js`), e ignoram `location.assign`/`location.replace`/`location.href=` sem espaço.
     - `Artigo 2.6` (Anti-Mock de Banco): `sensores-codigo.mjs:109-114` não detecta `session` em JS/TS (`vi.mock('@/lib/session')` — embora `session` esteja citado na Constituição), nem `node:test` (`mock.method`/`mock.module`), `sinon`, `typeorm`, `sequelize`, `knex`, `mongoose` ou `supabase`.
     - `Artigo 10.3` vs `verificar-governanca.mjs:240`: Constituição exige `CHANGELOG.md` em `feat, fix, perf, refactor`; o script exige até em `style` (Via 1b) quando toca `.tsx`.
     - `Artigo 1.2 / 3.2` (tipagem estrita/linter bloqueando commits): `template/lefthook.yml:32` roda apenas `npm run --if-present typecheck` (ignora `type-check`, `eslint`/`biome`, `mypy`/`pyright`, `cargo check`/`clippy`).
     - `ehCommitDeFundacao` (`classificar-cerimonia.mjs:130-147`): enquanto `openspec/changes/archive/` estiver vazio, qualquer commit que toque `openspec/roadmap.md` é tratado como fundação e desliga validações de delta, banco e pacotes.

---

## B. Riscos de Falsos Positivos / Falsos Negativos nos Sensores

1. **`sensores-indices.mjs` + `git-diff-helper.mjs`: Renomeações (`R...`) nunca disparam o Sensor Anti-Apodrecimento (FN crítico)**
   - **Caminho/Linha:** `template/scripts/lib/git-diff-helper.mjs:20-25` e `template/scripts/lib/sensores-indices.mjs:126-135`.
   - **Cenário:** Ao executar `git mv src/Botao.tsx src/NovoBotao.tsx`, `git diff --name-status` retorna `R100\tsrc/Botao.tsx\tsrc/NovoBotao.tsx`. `parsearNameStatus` guarda em `item.arquivo` apenas o **novo** caminho (`colunas[colunas.length - 1]`). Em seguida, `auditarPonteirosTabela` compara `p.caminho` (`src/Botao.tsx`) com `item.arquivo` (`src/NovoBotao.tsx`). Nunca há match; renomear arquivos catalogados em `docs/catalogo-reuso.md` ou `docs/arquitetura.md §5` passa silenciosamente.

2. **`git-diff-helper.mjs`: Shell interpolation com `$` e `core.quotePath` com acentos PT-BR (FP/FN Windows & POSIX)**
   - **Caminho/Linha:** `template/scripts/lib/git-diff-helper.mjs:30-45, 58, 91-100`.
   - **Cenário:** (a) Sem `-c core.quotePath=false`, caminhos com espaço ou acentos PT-BR (ex.: `docs/revisão.md`) vêm entre aspas octais, quebrando `existsSync` e `git show "${ref}"`; (b) `execSync(\`git show "${ref}"\`)` expande variáveis no `/bin/sh` do CI Linux para rotas dinâmicas como `src/routes/$id.tsx` (`$id` vira vazio -> `git show` falha -> fallback silencioso lê o working tree ou retorna `''` em `lerConteudoAnterior`, zerando `linhasAnterior`).

3. **`sensores-indices.mjs`: Falso Positivo com `/` em crases no `catalogo-reuso.md` ou `arquitetura.md §5`**
   - **Caminho/Linha:** `template/scripts/lib/sensores-indices.mjs:62-72` (linha 68: `if (caminho.includes('/')) return true;`).
   - **Cenário:** Qualquer token técnico sem espaço contendo `/` entre crases numa linha de tabela ou lista — ex. `` `application/json` ``, `` `text/csv` ``, `` `DD/MM/AAAA` ``, `` `desktop/mobile` ``, `` `/api/saude` `` — é classificado como ponteiro de disco e **bloqueia o commit** por arquivo inexistente.
   - **FN adicional:** `auditarPonteirosTabela` (linha 152) usa `existsSync` no disco em vez do index/HEAD; arquivo não-staged passa localmente e quebra no CI.

4. **`auditar-openspec.mjs`: Falso Negativo de `Red` em português, bypass de `roadmap.md` com crases, e FP de `TODO:`/`Migração de UI`**
   - **Caminho/Linha:** `template/scripts/lib/auditar-openspec.mjs:13-23, 39-40, 102-110, 193, 219-220, 237, 247, 275`.
   - **Cenários:**
     - **FN grave (`tasks.md:237`):** `/(Vermelho|Red|teste falhando|Test-First|TDD)/i` não usa `\b` em `Red` — qualquer palavra portuguesa com `"red"` (**`rede`**, **`redesign`**, **`redirecionar`**, **`reduzir`**, **`credencial`**, **`arredondar`**) aprova o requisito Test-First sem menção real a TDD.
     - **FN (`roadmap.md:102-110`):** A regex `/^\n?###\s+(?:\[[ x~]\]\s+)?fatia-/i` ignora blocos no formato ``### `[x] Concluído` — `fatia-XX-...` `` (inclusive o formato da própria matriz em `openspec/roadmap.md:23,443-481`). Além disso, `/ENTRA/i` (linha 109) casa com `"entrada"`, `"central"`, `"entrar"`.
     - **FN (`specs/*.md:193`):** Só exige `### Requirement:` / `#### Scenario:` / `WHEN` / `THEN` quando houver `## ADDED Requirements` ou `## MODIFIED Requirements`; um `spec.md` sem esses cabeçalhos passa vazio.
     - **FN (`extrairNomeFatiaCanonica:39-40` e `roadmap.md:275`):** Mudanças sem prefixo `fatia-` pulam vínculo com roadmap e `auditar-entregas.mjs`; e `.includes(fatiaCanonica)` passa mesmo se o identificador aparecer apenas em `Depende de:` de outra fatia.
     - **FP (`MARCADORES_PREGUICA:13-23, 247` e `design.md:219-220`):** `includes('TODO:')` bloqueia deltas legítimos que citam `"TODO:"`; e `regexMigracaoUi` em todo o `design.md` pode disparar falso positivo se o texto discutir *"não é Refatoração de UI"*.

5. **`auditar-matriz-requisitos.mjs`: Falso Positivo em `Prova Real` não calibrada (D51)**
   - **Caminho/Linha:** `template/scripts/lib/auditar-matriz-requisitos.mjs:44-49, 74, 204, 214-225`.
   - **Cenários:** `ehCaminhoArquivoLocal` (`valor.includes('/') || valor.includes('.')`) não recebeu a calibração da Fatia 23 (`ehPonteiroDeDisco`). Se a coluna `Prova Real` de um `REQ` `[x] Entregue` citar `` `tests/auth.test.ts` (`v4.3.0` / `res.status` / `npm test`) ``, `v4.3.0` e `res.status` disparam erro fatal de ponteiro inexistente. Adicionalmente, `semBordas.split('|')` (linha 74) quebra se uma célula tiver `\|` ou `||`, e `Fonte` (linha 204) só audita prefixos `docs/`, `openspec/`, `src/`.

6. **`auditar-entregas.mjs`: Falso Negativo em arquivo não-staged (`--staged` vs `--ci`)**
   - **Caminho/Linha:** `template/scripts/lib/auditar-entregas.mjs:36, 46`.
   - **Cenário:** Verifica `existsSync`/`readFileSync` diretamente no disco em vez de checar se `docs/entregas/fatia-XX-*.md` está staged (`listaArquivos` / `lerConteudoAlvo`). Se o agente criar o arquivo e esquecer `git add`, o `pre-commit` local aprova e o CI falha no push.

7. **`sensores-codigo.mjs`: Edge cases em contagem de linhas, testes, `.env.example` e válvula permanente**
   - **Caminho/Linha:** `template/scripts/lib/sensores-codigo.mjs:55, 66-78, 105-120, 163-198, 229-258, 278-285`.
   - **Cenários:**
     - **FN (linha 55):** `limpa.startsWith('*')` ignora linhas de código válidas iniciadas por `*` (`*ptr = 1;` ou continuação `* valor`).
     - **FN (linhas 66-78):** `.includes('migrations/')`, `.includes('drizzle/')`, `.includes('components/ui/')`, `.includes('generated/')`, `.includes('addons/')` isenta qualquer arquivo do projeto cujo caminho contenha esses trechos.
     - **FN (linhas 105-120):** `marcadoresAssercoes` aceita `import assert from ...` ou comentário `// should pass` como asserção real; e `.only` ignora `test('x', { only: true })`, `fit(`, `fdescribe(`, `it.skip`, `test.skip`, `#[ignore]`.
     - **FN/FP `.env.example` (linhas 163-198, 229-258):** Lê `.env.example` do disco e não do staging; `/=\s*([A-Za-z0-9_\-]{32,})/` não detecta segredo entre aspas; `regexesVariaveis` ignora `process.env['KEY']`, não ignora comentários/regex e falta `VERCEL*`/`NEXT_RUNTIME` em `variaveisIgnoradas`.
     - **FN permanente (linhas 278-285):** Uma vez adicionada `governanca:arquivo-extenso-justificado`, a catraca nunca mais verifica crescimento daquele arquivo.

8. **`metricas-git.mjs` & `classificar-cerimonia.mjs` & `gerar-prompt-ui.mjs`**
   - `metricas-git.mjs:18-29, 72-75, 230`: `LOCKFILES_IGNORADOS` não inclui `bun.lock`; `acimaLimite350` conta comentários e ignora isenções do Artigo 14 (`components/ui/`, `.d.ts`).
   - `classificar-cerimonia.mjs:68, 93-97`: `verificarLinhasSobAdicionadoChangelog` usa `.match()` único (pode casar com versão anterior) e ignora bullets `*`; `verificarContrabandoStyle` ignora `.mjs`, `.cjs`, `.gd`, `.py` e operadores `?:`, `for`, `while`, `&&`, `||`.
   - `gerar-prompt-ui.mjs:41, 47`: `rel.startsWith('..')` bloqueia arquivo legítimo `..foo.txt`; `ehArquivoSensivel` não bloqueia `.npmrc`, `.pypirc`, `.p12`, `.pfx`, `id_rsa`, `credentials.json`.

---

## C. Saúde da Catraca Anti-Monólito e Cobertura de Testes

### 1. Inventário de Linhas em `template/scripts/` (via `contarLinhasUteisCodigo`)

| Arquivo | Linhas Úteis | Linhas Totais | Status (Teto: 350 úteis) |
|---|---:|---:|---|
| `template/scripts/hook-agente.mjs` | **360** | 437 | **ACIMA DO TETO (+10)** — protegido apenas por catraca e omitido dos testes |
| `template/scripts/verificar-governanca.mjs` | 285 | 327 | Zona de alerta (65 de folga) |
| `template/scripts/lib/sensores-codigo.mjs` | 274 | 314 | Zona de alerta (76 de folga) |
| `template/scripts/lib/auditar-openspec.mjs` | 271 | 309 | Zona de alerta (79 de folga) |
| `template/scripts/lib/metricas-git.mjs` | 244 | 286 | Saudável |
| `template/scripts/lib/auditar-matriz-requisitos.mjs` | 242 | 281 | Saudável |
| `template/scripts/lib/sensores-indices.mjs` | 239 | 277 | Saudável |
| `template/scripts/lib/painel-html.mjs` | 231 | 256 | Saudável |
| `template/scripts/lib/classificar-cerimonia.mjs` | 225 | 265 | Saudável |
| `template/scripts/lib/verificar-atualizacao.mjs` | 181 | 229 | Saudável |
| `template/scripts/lib/classificar-arquivos.mjs` | 149 | 183 | Saudável |
| `template/scripts/lib/lefthook-runner.mjs` | 143 | 180 | Saudável |
| `template/scripts/lib/sensores-maturidade.mjs` | 139 | 169 | Saudável |
| `template/scripts/lib/git-diff-helper.mjs` | 120 | 138 | Saudável |
| `template/scripts/validar-commit-msg.mjs` | 104 | 136 | Saudável |
| `template/scripts/painel-projeto.mjs` | 88 | 111 | Saudável |
| `template/scripts/gerar-prompt-ui.mjs` | 65 | 84 | Saudável |
| `template/scripts/lib/auditar-entregas.mjs` | 50 | 71 | Saudável |

### 2. Inventário e Lacunas de Cobertura em `tests/*.test.mjs` (43 suítes)

- **Lacunas críticas de comportamento:**
  1. Teto anti-monólito incompleto (`tests/blindagem-motor-e-agregador.test.mjs:248`).
  2. Paridade `syntax-check` CI/Lefthook (`tests/autogovernanca-dogfooding.test.mjs:174-193`) deixou 4 scripts de fora.
  3. `copier update` sem teste E2E (`tests/copier-e2e-e-consistencia.test.mjs`), nem perfis `jogo`/`desktop`/`mobile`.
  4. Renomeação `git mv` (`R...`) nunca testada em `tests/reuso-e-modularizacao.test.mjs` / `tests/calibracao-empirica.test.mjs`.
  5. Modo `--ci` sem testes para `auditar-entregas.mjs`, `auditar-matriz-requisitos.mjs`, `sensores-indices.mjs`, nem PR `Merge` commit.
  6. Edge cases de `hook-agente.mjs` (`cat ".env"`, `.env.local`, `Get-Content -Path .env`, `git -C dir commit -n`, `LEFTHOOK=0`, `pre-tool-claude` com `Write`/`Edit`).
  7. Edge cases de `auditar-openspec.mjs` / `auditar-matriz-requisitos.mjs` / `sensores-codigo.mjs`.
  8. `lefthook-runner.mjs` multi-stack (Python/Rust/.NET/Godot e `post-commit` integrado).
- **Testes frágeis:** `tests/desburocratizacao-sdd-v4.test.mjs:432` ainda itera `Artigo 1..13` (omite Artigo 14).

---

## D. Correções e Melhorias Recomendadas

### Via 1a (`/fix`)
1. Corrigir bug de rename (`R...`) em `sensores-indices.mjs` + `git-diff-helper.mjs` (`-c core.quotePath=false`, `execFileSync`).
2. Corrigir `ehComandoLeituraEnv` e `detectarBypassGit` em `hook-agente.mjs`.
3. Corrigir falsos positivos/negativos de `auditar-openspec.mjs` (`\bRed\b`, heading ``### `[x] ...` — `fatia-XX` ``, `\bO que ENTRA\b`) e `auditar-matriz-requisitos.mjs` (`ehPonteiroDeDisco`).
4. Corrigir `auditar-entregas.mjs` e `verificarVariaveisAmbiente` para ler o alvo Git (`--staged` vs `--ci`).
5. Corrigir `template/.github/workflows/ci.yml` (`node -e` para chaves exatas de `package.json.scripts`, remover `|| npm run type-check`, detectar `.csproj` em subpastas).

### Via 1.5
1. Desmonolitizar `template/scripts/hook-agente.mjs` (360 → ≤ 250 linhas úteis) + atualizar `tests/blindagem-motor-e-agregador.test.mjs` e docs obsoletos.
2. Sincronizar `lefthook.yml`, `.github/workflows/ci.yml` e `tests/autogovernanca-dogfooding.test.mjs` com os 4 scripts faltantes + `bun.lock` em `metricas-git.mjs`.
3. Alinhar `classificar-cerimonia.mjs` + `verificar-governanca.mjs` na Via 2 sem código JS/TS e `archive/` simultâneo.
4. Adicionar guard `ehExecucaoDireta` (`import.meta.url`) em `painel-projeto.mjs` e `gerar-prompt-ui.mjs` + sincronizar `template/AGENTS.md:42`.
5. Expandir testes E2E do Copier (`copier update` + perfis `jogo`/`desktop`/`mobile`) e avaliar `.mcp.json` no `_skip_if_exists`.

### Via 2
1. Endurecimento de `PreToolUse` / `PostToolUse` multi-harness, `location.reload` em `.ts`/`.js`, e anti-mock (`node:test`, `sinon`, `session`, ORMs).
2. Validação de commits de PR e Gitleaks/OpenSpec no CI da Matriz + revisão da válvula `governanca:arquivo-extenso-justificado`.
