# Parecer de Auditoria e Evolução — Matriz `governanca-agentica`

> **Data:** 2026-12-16  
> **Versão auditada:** `v4.25.1` (`D1`–`D67`, 19 skills no template + 1 exclusiva da matriz, 224 testes em 43 arquivos)  
> **Modo:** Congelamento estrito de `template/`, `tests/`, `openspec/roadmap.md` e `openspec/changes/`  
> **Insumos empíricos (`docs/relatorios/feedback-governanca/`):** Nenhum relatório registrado nesta rodada.  
> **Painel Read-Only (`pro`):** Subagente 1 (*Pesquisador de Padrões & Ecossistema*), Subagente 2 (*Auditor de Coerência, Qualidade de Skills & Redundância*), Subagente 3 (*Auditor Motor × Regra*).

---

## Resumo Executivo (Top 5 Achados de Maior Alavancagem)

1. **Diluição de contexto na abertura (`~12.400 tokens`):** `template/AGENTS.md` (92 linhas) referencia `@[constitution.md](constitution.md)` (202 linhas / ~9.1k tokens) inteiro na abertura e repete um catálogo de 23 atalhos de skills + regras setoriais já presentes em `.agents/rules/`. Evidência empírica de 2025–2026 (*IFScale*, ETH Zurich / ICLR 2026) mostra degradação de seguimento e +20% de custo acima desse patamar.
2. **Furos críticos no Motor Determinístico (`verificar-governanca.mjs`, `hook-agente.mjs` e `ci.yml`):**
   - `template/scripts/hook-agente.mjs` já está em **360 linhas úteis** (acima do teto de 350 do Artigo 14) e escapou da suíte anti-monólito (`tests/blindagem-motor-e-agregador.test.mjs:248`).
   - Renomeações (`git mv` / `R...`) **nunca disparam** o Sensor Anti-Apodrecimento em `sensores-indices.mjs:126-135`; `Red` sem `\b` em `auditar-openspec.mjs:237` aprova qualquer palavra PT-BR com `"red"` (`rede`, `redesign`, `reduzir`); e PRs no GitHub Actions pulam `validar-commit-msg.mjs` e `--ci` por causa do commit sintético `Merge <sha> into <sha>`.
3. **Ponte quebrada entre auditorias e `planejar-auditoria`:** `planejar-auditoria/SKILL.md` promete ingerir `docs/relatorios/auditoria-seguranca/` e `docs/relatorios/auditoria-ux/`, mas `auditoria-seguranca` gera apenas artefato efêmero de chat e `auditoria-ux-analytics` não persiste relatório em disco.
4. **Contradições normativas e ecos pré-D44:** 4 arquivos citam `"Artigo 3"` para *Zero Segredos* (o correto é **Artigo 4**); `refinar-ideia` e `atualizar-governanca` ainda instruem o layout de roadmap antigo (pré-D44); a ordem do fechamento atômico do Gate 2 diverge em 4 documentos; e `README.md`, `00_INDICE_E_DECISOES.md`, `docs/arquitetura.md` e `openspec/project.md` acumulam derivas de versão/contagens.
5. **Alinhamento ao ecossistema 2026:** OpenSpec v2 substituiu `/opsx-*` por `/openspec-*` + `openspec-verify-change`; ferramentas Browser CLI (`@playwright/cli` / `agent-browser`) cortam ~70–75% dos tokens frente ao Playwright MCP; e o padrão `agentskills.io` recomenda `description` imperativa com *negative triggers*, `disable-model-invocation` e *progressive disclosure* via `references/`.

---

## 1. Cortes & Simplificações (Anti-Diluição)

O que remover, enxugar ou mover para sob demanda **sem perder rigor**:

1. **Manter `AGENTS.md` + `@[constitution.md]` sempre carregados, enxugando a duplicação interna (`~12.4k → ~4.5k tokens`):**
   - **Decisão humana (2026-12-16):** manter `template/AGENTS.md` e `@[constitution.md](constitution.md)` sempre carregados na abertura para não depender de o agente lembrar de abrir a Constituição.
   - Enxugar a duplicação interna em ambos: `template/constitution.md` mantém os **14 Artigos completos** (~90 linhas / ~3k tokens) sem repetir checklists detalhados que já moram nas `.agents/rules/*.md` (carregadas automaticamente por área/`glob`) nem micro-procedimentos de skills; `template/AGENTS.md` (~55 linhas / ~1.5k tokens) vira mapa curto sem repetir a Constituição nem descrições longas das 19 skills `[fonte: https://arxiv.org/html/2602.11988v1]`, `[fonte: https://www.humanlayer.dev/blog/writing-a-good-claude-md]`, `[fonte: https://agentskills.io/specification]`.
2. **Eliminar 3 cópias pesadas de checklists de AppSec e UI em skills:**
   - `auditoria-seguranca/SKILL.md:19-40`, `revisar-fatia/SKILL.md:39-64` e `vistoria-ui/SKILL.md:63-65` reescrevem controles já definidos em `template/.agents/rules/backend-seguranca-dados.md.jinja` e `web-ui-pwa.md.jinja`.
   - **Corte:** manter os controles técnicos em fonte única nas rules e deixar nas skills apenas o papel forense/estrutural exclusivo (ou mover o roteiro detalhado para `references/`).
3. **Desidratar a Tabela das 4 Vias repetida em 5 skills:**
   - `auditoria-seguranca:66-70`, `vistoria-ui:75-79`, `planejar-auditoria:33-40`, `depuracao-sistematica:43-46` e `revisar-conhecimento:66-69` repetem os critérios numéricos das Vias `1a / 1b / 1.5 / 2`.
   - **Corte:** manter critérios em fonte única em `ciclo-especificacao/SKILL.md §1` e substituir nas demais por 1 linha de referência.
4. **Aplicar *Progressive Disclosure* (`SKILL.md` ≤ 80 linhas) nas 4 skills mais densas:**
   - `ciclo-especificacao` (136 linhas / 18.1 KB; super-bullets em `L49` com 1.285 chars e `L114` com 1.020 chars): mover moldes dos 4 pilares OpenSpec e tabela de Prova de Runtime para `references/`.
   - `revisar-fatia` (112 linhas): mover o modelo de laudo do Inspetor Forense (`L33-79`) para `references/roteiro-inspetor-forense.md`.
   - `mesa-de-descoberta` (120 linhas): mover o molde YAML de capítulo (`L75-102`) para `references/molde-capitulo.md`.
   - `atualizar-governanca` (85 linhas): mover o roteiro legado de migração v3 → v4 (`L33-53`) para `references/migracao-v3-para-v4.md`.
   - *Nota técnica:* os testes em `tests/*-skill.test.mjs` e `tests/template-docs.test.mjs` hoje inspecionam apenas `SKILL.md`; ao adotar `references/`, expandir a varredura de integridade referencial para `references/*.md`.
5. **Cortar duplicações menores:**
   - Exemplos extensos do `grill-me` repetidos em `inicializar-stack/SKILL.md:27-36` e `refinar-ideia/SKILL.md:48-64` (reduzir para 3 linhas).
   - `reuso-e-modularizacao/SKILL.md:31-56` que repete o Artigo 14 inteiro (substituir por ponteiro + instrução prática de rodar `node scripts/painel-projeto.mjs --json`).
   - Evitar que `template/constitution.md` (202 linhas / 36.4 KB) continue absorvendo micro-procedimentos operacionais (como formato completo de `docs/relatorios/feedback-governanca/` em `L126` ou caminhos de prints em `L50`).
   - Em `vistoria-ui/SKILL.md:67`, deixar `gerar-prompt-ui.mjs` condicional (apenas para páginas com problemas relevantes ou nota baixa, em vez de obrigatório até para páginas nota 9/10).

---

## 2. Contradições, Qualidade de Skills & Furos Motor × Regra

### 2.1 Contradições Normativas e Derivas Documentais

| Severidade | Achado Objetivo | Arquivo(s) e Linha(s) |
|---|---|---|
| **Alta** | **Artigo 3 vs. Artigo 4 (Zero Segredos):** cita `"Artigo 3"` para Zero Segredos, mas em `template/constitution.md:58-69` o Artigo 3 é *Zero Testes Quebrados* e Zero Segredos é o **Artigo 4**. | `template/docs/particularidades.md:6`, `template/docs/runbook.md:4,60`, `docs/particularidades.md:4` |
| **Alta** | **Ponte quebrada com `planejar-auditoria`:** `planejar-auditoria` lê `docs/relatorios/auditoria-seguranca/` e `docs/relatorios/auditoria-ux/` (`00-resumo-executivo.md` / `00-parecer-consolidado.md`), mas `auditoria-seguranca` emite apenas artefato efêmero `auditoria-seguranca.md` e `auditoria-ux-analytics` não salva relatório em disco (`00-parecer-consolidado.md` é de `revisar-conhecimento`). | `template/.agents/skills/planejar-auditoria/SKILL.md:3,7,16-17,27`, `auditoria-seguranca/SKILL.md:47-50`, `auditoria-ux-analytics/SKILL.md:42-50`, `template/docs/guia-skills-e-documentos.md:73` |
| **Alta** | **Ordem conflitante no fechamento do Gate 2:** `constitution.md` lista `archive → entregas → roadmap/matriz → commit`; `ciclo-especificacao` lista `matriz → entregas → roadmap → archive` com duplicidade `§6.6.3`/`§6.6.4`; `template/AGENTS.md` omite `docs/entregas/`; `revisar-fatia` cobra `REQ-XX [x]` e `docs/entregas/` no Duelo **pré-Gate 2** (antes da aprovação humana). | `template/constitution.md:126`, `template/AGENTS.md:37`, `ciclo-especificacao/SKILL.md:121-128`, `revisar-fatia/SKILL.md:95-96` |
| **Média** | **Sobras pré-D44 em skills:** `refinar-ideia` ainda manda criar `### fatia-YY-<slug>` em *"seção de onda"* e usa `### [ ] Pendente — fatia-02a`; `atualizar-governanca` ensina layout antigo de 2 seções (`## 2. Fila de Fatias Incrementais`) e comita sem pedir aval humano (Artigo 11); `sintetizar-conhecimento` `description` cita `"fatias incrementais"` no plural. | `refinar-ideia/SKILL.md:98,110-112`, `atualizar-governanca/SKILL.md:38-43,60-62,81-84`, `sintetizar-conhecimento/SKILL.md:3` |
| **Média** | **PR Template contradiz D38:** marca o Inspetor Forense (`/revisar`) como checkbox obrigatório, embora D38/Constituição o tornem opcional sob demanda. | `template/.github/pull_request_template.md:4-7` vs. `template/constitution.md:126,167` |
| **Média** | **Aliases `/` e esteira divergentes:** `/podar` (só em `refinar-ideia:19`), `/auditar-conhecimento` (falta em `AGENTS.md` e Cola Rápida), `/grill-me` (falta no Guia e `AGENTS.md` raiz), 10 skills distribuídas sem `/` em `AGENTS.md:69`; esteira em `explorar-produto:13` omite `/planejar-auditoria` e `/auditar-ux`. | `AGENTS.md:65,69`, `template/AGENTS.md:62,66`, `template/docs/guia-skills-e-documentos.md:13,65`, `explorar-produto/SKILL.md:13` |
| **Média** | **Contradições menores de UI e PowerShell 5.1:** `Loading` aceita `spinner` na `constitution.md:88` vs. proíbe spinner bloqueante em `web-ui-pwa.md.jinja:41`; `catalogo-reuso.md:12` inclui `400ms` vs. `150ms/250ms` em `web-ui-pwa.md.jinja:56`; `AGENTS.md:42` usa `&&` (inválido no PowerShell 5.1) e `openspec/project.md:34` usa `tests/**/*.test.mjs`. | `template/constitution.md:88`, `template/.agents/rules/web-ui-pwa.md.jinja:41,56`, `template/docs/catalogo-reuso.md:12`, `AGENTS.md:42`, `openspec/project.md:34` |
| **Baixa** | **Derivas de versão/contagens e Mapa §4 incompleto:** `README.md:120-130,139,158` (`18` skills, só 10 na árvore, `D1–D66`); `00_INDICE_E_DECISOES.md:1,91,108` (`v4.0.0`, `172 testes` vs. 224 reais, `D65` `44px` sem nota `v4.25.1`); `docs/arquitetura.md:3,31,62,112` (`v4.0.0`, `D1–D41`, `D1–D63`); `AGENTS.md:3` (`v4.0.0`); `openspec/project.md:5,60` (`Fatias 01–12` vs. 39); `CONTRIBUTING.md:26,62` (`4.0.0-alpha.1`, branch obsoleta); `guia-skills-e-documentos.md §4` omite `lefthook.yml`, `ci.yml`, `pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`, `README.md` e scripts centrais. | Arquivos listados ao lado |

### 2.2 Inventário e Qualidade das 20 Skills (`G` Gatilho / `C` Clareza / `PD` Progressive Disclosure — 0 a 10)

| Skill | Linhas (Tot / Úteis) | G | C | PD | Diagnóstico Sintético |
|---|---:|:---:|:---:|:---:|---|
| `ciclo-especificacao` | 136 / 109 | 6 | 5 | 4 | Maior gargalo de diluição: super-bullets (`L49`, `L114`), `description` sem `/proxima-fatia`/`/fix`/negativo, `L112` omite `### Corrigido`, `L79` fixa `[LIN-XXX]`, precisa de `references/`. |
| `inicializar-stack` | 136 / 106 | 7 | 7 | 7 | Usa `references/catalogo-stacks.md`, mas cita `/opsx-*` (`L104`, OpenSpec v1), tem `3.` duplicado (`L126-127`) e omite `.agents/`/`docs/` na preservação (`L96`). |
| `refinar-ideia` | 136 / 100 | 6 | 6 | 5 | Pré-D44 em `L98,110-112`; `description` sem aliases/negativo; repete exemplo longo de `grill-me` (`L48-64`). |
| `mesa-de-descoberta` | 120 / 85 | 7 | 8 | 6 | Falta fronteira negativa no `description`; molde YAML (`L75-102`) cabe em `references/`; `L119` trata `matriz-requisitos.md` como opcional. |
| `revisar-fatia` | 112 / 93 | 6 | 6 | 5 | Duelo pré-Gate 2 cobra `REQ-XX [x]` e `docs/entregas/` (`L95-96`); **sem fallback CLI** (`L26`); repete 25+ controles das rules; laudo (`L33-79`) cabe em `references/`. |
| `vistoria-ui` | 102 / 74 | 7 | 8 | 6 | `description` sem comandos/negativo; `L67` força `gerar-prompt-ui.mjs` em toda página; rubrica/template (`L84-101`) cabem em `references/`. |
| `sintetizar-conhecimento` | 89 / 67 | 6 | 8 | 8 | `description` cita `"fatias incrementais"` (plural pré-D44); exemplo (`L77-86`) omite `Requisitos Cobertos:`. |
| `atualizar-governanca` | 85 / 57 | 7 | 6 | 6 | Layout v3→v4 desatualizado (`L38-43`), inventário incompleto (`L60-62`), comita sem aprovação humana (`L81-84`); migração v3→v4 cabe em `references/`. |
| `planejar-proxima-fatia` | 83 / 60 | 8 | 9 | 8 | Excelente clareza; falta *quando não usar* no `description` e alinhar momento exato de `[~]` na `matriz-requisitos.md` (`L81` vs `ciclo-especificacao:52`). |
| `reuso-e-modularizacao` | 81 / 63 | 7 | 6 | 7 | `§2` (`L31-56`) duplica Artigo 14; `L68` não instrui usar `node scripts/painel-projeto.mjs --json`. |
| `revisar-conhecimento` | 79 / 57 | 7 | 8 | 8 | Fluxo sólido; falta `/revisar-conhecimento`/`/auditar-conhecimento` e contraste no `description`; `Model: "pro"` (`L11,41`) acoplado a harness. |
| `explorar-produto` | 77 / 56 | 7 | 8 | 8 | Fronteira boa no corpo (`L13`), mas ausente no `description`; esteira `L13` desatualizada; `L25,28` supõem `src/` literal. |
| `mapear-brownfield` | 74 / 53 | 7 | 8 | 8 | Clara; falta `/mapear-projeto` e contraste Greenfield no `description`; Passo 3 omite `matriz-requisitos.md`. |
| `auditoria-seguranca` | 71 / 52 | 6 | 6 | 6 | Não persiste em `docs/relatorios/auditoria-seguranca/`; **sem fallback CLI** (`L17,43`); numeração `#11` duplicada (`L30,38`) e `#27` órfão (`L49`). |
| `planejar-auditoria` | 62 / 46 | 7 | 8 | 8 | Limpa, mas aponta para pastas/arquivos inexistentes nas skills produtoras (`L16-17,27`); falta *quando não usar* no `description`. |
| `auditoria-produto` | 59 / 46 | 8 | 9 | 8 | Muito bem desenhada; falta fronteira negativa no `description` e caminho completo de `prints/` (`L27`). |
| `auditoria-ux-analytics` | 51 / 35 | 7 | 7 | 8 | Sem congelamento explícito e sem relatório persistente em `docs/relatorios/auditoria-ux/`; `L50` omite `Via 1b`/`Via 1.5`/`/planejar-auditoria`. |
| `auditar-governanca` *(matriz)* | 51 / 39 | 9 | 9 | 9 | Excelente clareza; falta *quando não usar* no `description` e definir se `01-..03-` também são persistidos. |
| `depuracao-sistematica` | 49 / 36 | 9 | 9 | 9 | Referência de qualidade; falta apenas *quando não usar* breve no `description`. |
| `preparar-prompt-ui` | 43 / 33 | 8 | 9 | 9 | Cirúrgica; falta apenas *quando não usar* no `description`. |

**Observação transversal (`agentskills.io`):** nenhuma das 20 skills usa fraseamento imperativo com *negative triggers* (`Use when... Do not use for...`) nem campos opcionais modernos (`disable-model-invocation: true` para skills estritamente manuais como auditorias/atualização, `allowed-tools` ou `compatibility`) `[fonte: https://agentskills.io/specification]`, `[fonte: https://agentskills.io/skill-creation/optimizing-descriptions]`.

---

### 2.3 Furos Motor × Regra & Falsos Positivos/Negativos

#### Furos Críticos de Enforcement (Prometido vs. Executado)
1. **Catraca Anti-Monólito violada em `hook-agente.mjs` (`360` linhas úteis / `437` totais):**
   - `template/scripts/hook-agente.mjs` excedeu o teto de 350 linhas úteis (Artigo 14), mas `tests/blindagem-motor-e-agregador.test.mjs:248-262` audita apenas `verificar-governanca.mjs` (285 úteis) e `lib/*.mjs`, ignorando os demais scripts raiz (`hook-agente.mjs`, `validar-commit-msg.mjs`, `painel-projeto.mjs`, `gerar-prompt-ui.mjs`). Além disso, `.agents/rules/matriz-governanca.md:23`, `docs/particularidades.md:37` e `docs/arquitetura.md:76` ainda citam de forma obsoleta que `verificar-governanca.mjs` excede 350 linhas.
2. **PRs no GitHub Actions pulam `validar-commit-msg.mjs` e `--ci`:**
   - `template/.github/workflows/ci.yml:38-41`, `template/scripts/validar-commit-msg.mjs:45-53` e `template/scripts/verificar-governanca.mjs:90-97`: em `pull_request`, o checkout cria um commit sintético `Merge <sha> into <sha>`; ambos os scripts fazem `exit 0` imediato para `Merge `, deixando commits de PR sem validação de formato nem cerimônia.
3. **Bypass da Via 2 para banco/pacotes com pasta vazia em `openspec/changes/`:**
   - `template/scripts/lib/classificar-cerimonia.mjs:157-171` aprova `Via 2` se existir *qualquer* subpasta em `openspec/changes/` (mesmo vazia). Em `template/scripts/verificar-governanca.mjs:161`, `auditarPastaMudancaOpenSpec` só roda se `arquivosProducao.length > 0`, mas `schema.prisma`, `.sql` e `package.json` não são classificados como `ehArquivoDeProducao` (`classificar-arquivos.mjs:169-182`). E se coexistirem pasta ativa + `archive/` staged (`verificar-governanca.mjs:163-182`), o `else` pula a auditoria do `archive/`.
4. **Bypass de `.env*`, `--no-verify` e `LEFTHOOK=0` + matchers incompletos em `hook-agente.mjs`:**
   - `template/scripts/hook-agente.mjs:69-118`: `detectarBypassGit` e `detectarComandoSensivelOuDestrutivo` não interceptam `git -C dir commit -n`, `git -c core.hooksPath=/dev/null commit`, `cmd;git commit -n`, `git.exe` nem `LEFTHOOK=0 git commit`.
   - `ehComandoLeituraEnv` (`L116`) não bloqueia aspas (`cat ".env"`), variantes `.env.local`/`.env.production` (exige `\s|$` logo após `.env`), flags antes do caminho (`Get-Content -Path .env`, `head -n 20 .env`) nem leitores alternativos (`less`, `grep`, `sed`).
   - `template/.agents/hooks.json:6` e `hook-agente.mjs:187-189, 219-257`: `PostToolUse` (`post-tool-claude`) está implementado mas desconectado dos `hooks.json`; `processarPreToolClaude` não chama `validarMutacaoConteudoArquivo`; o matcher cobre apenas `write_file|edit_file|read_file|view_file|Read` (cego para `write_to_file`, `replace_file_content`, `multi_replace_file_content`, `Write`, `Edit`, `Bash`); e `.agents/hooks.json:10,19` na raiz usa `../template/scripts/hook-agente.mjs` (quebra se `cwd` for a raiz).
5. **Quebras silenciosas no CI do template (`template/.github/workflows/ci.yml:79-82, 127`):**
   - `npm run | grep -q "lint"` (idem `test`, `build`, `typecheck|type-check`) faz match por substring (um `lint:fix` sem `lint` dispara `npm run lint` e quebra); `npm run typecheck || npm run type-check` mascara falha real de `typecheck`; e `ls *.sln || ls *.csproj` (`L127`, também em `lefthook-runner.mjs:98-100`) só detecta `.csproj` na raiz.
6. **Gaps de paridade no CI/Lefthook da matriz e `copier.yml`:**
   - `lefthook.yml:5` e `.github/workflows/ci.yml:28-42` esquecem 4 scripts no `syntax-check`: `painel-projeto.mjs`, `metricas-git.mjs`, `painel-html.mjs` e `verificar-atualizacao.mjs`.
   - O CI da matriz não roda `validar-commit-msg.mjs`, `openspec validate` nem `gitleaks`.
   - `copier.yml:16-38` não protege `.mcp.json` em `_skip_if_exists` (risco de sobrescrita no `copier update`).
   - `template/AGENTS.md:42` omite `painel-projeto.mjs` e `gerar-prompt-ui.mjs` da lista de scripts isentos.
7. **Regras constitucionais com enforcement parcial:**
   - `sensores-codigo.mjs:83` e `hook-agente.mjs:126`: `location.reload` só varre `.tsx/.jsx/.vue/.svelte/.html`, ignorando `.ts`/`.js` e `location.assign`/`replace`.
   - `sensores-codigo.mjs:109-114`: Anti-Mock de Banco não detecta `session` em JS/TS (citado no Artigo 2.6), `node:test` (`mock.method`/`mock.module`), `sinon`, `typeorm`, `sequelize`, `knex`, `mongoose`, `supabase`.
   - `template/lefthook.yml:32`: roda apenas `npm run --if-present typecheck` (ignora `type-check`, `eslint`/`biome`, `mypy`/`pyright`, `cargo check`).

#### Falsos Positivos (FP) e Falsos Negativos (FN) nos Sensores
- **FN crítico (`sensores-indices.mjs:126-135` + `git-diff-helper.mjs:20-25`):** `git mv` (`R100\tantigo\tnovo`) guarda apenas o caminho *novo* em `item.arquivo`; renomear arquivos listados em `docs/catalogo-reuso.md` ou `docs/arquitetura.md §5` **nunca** é detectado.
- **FP/FN Windows & Linux (`git-diff-helper.mjs:30-45, 58, 91-100`):** ausência de `-c core.quotePath=false` quebra nomes com acentos PT-BR/espaços; `execSync(\`git show "${ref}"\`)` expande `$id` no `/bin/sh` em rotas dinâmicas (`src/routes/$id.tsx`).
- **FP (`sensores-indices.mjs:62-72`):** `if (caminho.includes('/')) return true` bloqueia tokens técnicos entre crases como `` `application/json` ``, `` `DD/MM/AAAA` `` ou `` `desktop/mobile` `` como se fossem arquivos inexistentes.
- **FN grave (`auditar-openspec.mjs:237`):** `/(Vermelho|Red|teste falhando|Test-First|TDD)/i` sem `\b` aprova qualquer palavra PT-BR contendo `"red"` (`rede`, `redesign`, `redirecionar`, `reduzir`, `credencial`).
- **FN (`auditar-openspec.mjs:102-110, 193, 275`):** regex `###\s+(?:\[[ x~]\]\s+)?fatia-` ignora o formato ``### `[x] Concluído` — `fatia-XX` `` (usado na própria matriz); `/ENTRA/i` casa com `"entrada"`/`"central"`; `specs/*.md` sem `## ADDED/MODIFIED Requirements` passa vazio; `.includes(fatiaCanonica)` casa até em `Depende de:` de outra fatia.
- **FP (`auditar-matriz-requisitos.mjs:44-49, 74`):** `ehCaminhoArquivoLocal` não recebeu a calibração da Fatia 23 (SemVer `v4.3.0` ou `res.status` em `Prova Real` gera erro fatal).
- **FN (`auditar-entregas.mjs:36, 46` e `sensores-codigo.mjs:163-198`):** lê `docs/entregas/` e `.env.example` do disco em vez do staging/CI (esqueceu `git add` → passa local, quebra no CI).
- **FN (`sensores-codigo.mjs:55, 66-78, 105-120, 278-285`):** `limpa.startsWith('*')` ignora código válido (`*ptr = 1`); `.includes('drizzle/')` isenta lógica de domínio em pastas com esse trecho; `marcadoresAssercoes` aceita `import assert` como asserção e ignora `test('x', { only: true })`; válvula `arquivo-extenso-justificado` desliga a catraca permanentemente (permite crescer sem teto).
- **Divergência (`metricas-git.mjs:18-29, 72-75`):** falta `bun.lock` em `LOCKFILES_IGNORADOS`; alerta `> 350` conta comentários e ignora isenções do Artigo 14.

#### Saúde de Testes e Cobertura (`tests/*.test.mjs` — 43 arquivos, 224 testes)
- **Lacunas prioritárias:** sem varredura anti-monólito em todos os `template/scripts/*.mjs`; sem trava de paridade `syntax-check` no CI/Lefthook; sem teste E2E de `copier update` (3-way merge) nem dos perfis `jogo`/`desktop`/`mobile`; sem testes de `git mv` (`R...`); sem testes `--ci` em `auditar-entregas.mjs`, `auditar-matriz-requisitos.mjs` e `sensores-indices.mjs`; `tests/desburocratizacao-sdd-v4.test.mjs:432` ainda itera `Artigo 1..13` (omite Artigo 14).

### 2.4 Radar do Ecossistema (Pesquisa Web Viva 2025–2026)

- **Context Engineering & `AGENTS.md` enxuto:** *IFScale* e *Evaluating AGENTS.md* (ETH Zurich / ICLR 2026) comprovam que instruções excessivamente prescritivas na abertura degradam performance e elevam custo >20%; OpenAI e HumanLayer convergem em `AGENTS.md` como mapa curto + carregamento progressivo `[fonte: https://arxiv.org/abs/2507.11538]`, `[fonte: https://arxiv.org/html/2602.11988v1]`, `[fonte: https://www.humanlayer.dev/blog/writing-a-good-claude-md]`, `[fonte: https://openai.com/index/harness-engineering/]`.
- **Agent Skills (`agentskills.io`):** descrições imperativas (`Use when... Do not use for...`), campos `disable-model-invocation`, `allowed-tools`, `compatibility`, validação via `skills-ref validate` e *trigger evals* (`should_trigger: true/false`) — benchmark da Vercel mostrou falha de invocação em ~56% sem calibração `[fonte: https://agentskills.io/specification]`, `[fonte: https://agentskills.io/skill-creation/optimizing-descriptions]`, `[fonte: https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals]`, `[fonte: https://www.agensi.io/learn/how-to-eval-benchmark-skill-md]`.
- **OpenSpec v2:** substituiu `/opsx:*` por skill routers `.agents/skills/openspec-*` + `openspec-verify-change` e consolidou `openspec/schemas/<nome>/schema.yaml` `[fonte: https://openspec.dev/docs/upgrade-to-2]`, `[fonte: https://openspec.dev/docs/schemas/schema-yaml]`.
- **Browser CLI token-efficient:** `@playwright/cli` e `vercel-labs/agent-browser` economizam ~70–75% de tokens frente ao Playwright MCP (~27k vs ~110k+ tokens) `[fonte: https://playwright.dev/agent-cli/introduction]`, `[fonte: https://agent-browser.dev/]`.
- **Lifecycle Hooks avançados:** `Stop` (bloquear término com teste quebrado), `PreCompact` (persistir handoff automaticamente antes da compactação) e `PostToolUse` ativo `[fonte: https://code.claude.com/docs/en/hooks]`, `[fonte: https://developers.googleblog.com/tailor-gemini-cli-to-your-workflow-with-hooks/]`, `[fonte: https://www.anthropic.com/research/harness-design-long-running-apps]`.
- **Monorepos, Worktrees e GC:** `AGENTS.md` aninhados por pacote `[fonte: https://agents.md/]`, `skills-lock.json` `[fonte: https://github.com/vercel-labs/skills]`, worktrees isolados e linters arquiteturais + *garbage collection* periódica `[fonte: https://openai.com/index/harness-engineering/]`.

---

## 3. Propostas Roteadas por Via (Aguardando Aprovação Humana)

### 3.1 Correções Pontuais (`Via 1a /fix`)
1. **Fix `git-diff-helper.mjs` + `sensores-indices.mjs` (rename `R...` + `execFileSync` + `-c core.quotePath=false`):** fechar o falso negativo de `git mv`, eliminar expansão `$id` no `/bin/sh` e calibrar `ehPonteiroDeDisco` contra MIME/datas (`application/json`, `DD/MM/AAAA`).
2. **Fix `auditar-openspec.mjs` + `auditar-matriz-requisitos.mjs`:** `\bRed\b` em `tasks.md`, aceitar ``### `[x] ...` — `fatia-XX` `` e `\bO que ENTRA\b` no roadmap, e aplicar `ehPonteiroDeDisco` calibrado na coluna `Prova Real`.
3. **Fix `auditar-entregas.mjs` + `sensores-codigo.mjs` (`.env.example`):** ler arquivos a partir do alvo Git (`--staged` / `--ci`) em vez de `existsSync`/`readFileSync` direto no disco.
4. **Fix `template/.github/workflows/ci.yml`:** checar chaves exatas de `package.json.scripts` via `node -e` (removendo `npm run | grep -q` e `|| npm run type-check`) e detectar `.csproj` em subpastas.

### 3.2 Limpeza & Refatoração Interna (`Via 1.5` — sem alterar contratos)
1. **Desmonolitizar `template/scripts/hook-agente.mjs` (`360 → ≤ 250` linhas úteis):** extrair guardas para `template/scripts/lib/hook-guards.mjs`, estender `tests/blindagem-motor-e-agregador.test.mjs` para cobrir **todos** os `.mjs` sob `template/scripts/`, e atualizar os textos obsoletos sobre `verificar-governanca.mjs` em `.agents/rules/matriz-governanca.md:23`, `docs/particularidades.md:37` e `docs/arquitetura.md:76`.
2. **Alinhamento normativo e faxina documental da matriz:**
   - Corrigir `"Artigo 3"` → `"Artigo 4"` (Zero Segredos) em `template/docs/particularidades.md:6`, `template/docs/runbook.md:4,60` e `docs/particularidades.md:4`.
   - Unificar sequência do Gate 2 em `constitution.md:126`, `template/AGENTS.md:37`, `ciclo-especificacao:121-128` e `revisar-fatia:95-96`; marcar `/revisar` como opcional em `pull_request_template.md:4-7`.
   - Corrigir instruções pré-D44 em `refinar-ideia`, `atualizar-governanca` (incluindo aprovação humana no Artigo 11) e `sintetizar-conhecimento`; corrigir numeração `#01..#27` em `auditoria-seguranca`, `3.` duplicado em `inicializar-stack:126-127`, fallback CLI em `revisar-fatia` e `auditoria-seguranca`, e `Loading`/durações de UI.
   - Atualizar versões/contagens/comandos em `README.md`, `00_INDICE_E_DECISOES.md`, `docs/arquitetura.md`, `AGENTS.md` (trocar `&&` em `L42`), `openspec/project.md`, `CONTRIBUTING.md`, `template/AGENTS.md:42` e `metricas-git.mjs` (`bun.lock`).
   - Sincronizar os 4 scripts faltantes no `syntax-check` de `lefthook.yml` e `.github/workflows/ci.yml` com guarda permanente em `tests/autogovernanca-dogfooding.test.mjs`, e atualizar `tests/desburocratizacao-sdd-v4.test.mjs:432` para `Artigo 1..14`.
3. ***Progressive Disclosure* e anti-duplicação nas skills:**
   - Extrair moldes/checklists longos de `ciclo-especificacao`, `revisar-fatia`, `mesa-de-descoberta` e `atualizar-governanca` para `references/`, cortar tabelas repetidas das 4 Vias e checklists duplicados das Rules, e estender `tests/template-docs.test.mjs` para validar referências em `references/*.md`.

### 3.3 Apostas Futuras (`openspec/radar-oportunidades.md`)
1. **Schema OpenSpec v2 customizado (`openspec/schemas/governanca-v4/schema.yaml`) + via leve (`specs + tasks`):** substituir validações artesanais de cabeçalho/contagem de linhas por schema nativo do OpenSpec v2.
2. **Suporte a Monorepo (`AGENTS.md` aninhados por pacote) e `skills-lock.json`:** habilitar descoberta hierárquica de instruções e travamento de versão de skills externas instaladas via `npx skills add`.
3. **Fluxo `git worktree` isolado por fatia/subagente:** evoluir `fluxo_git` no Copier para suportar trabalho paralelo sem colisão de working tree.
4. **Linters de fronteira arquitetural + *Garbage Collection* periódica:** sensor opcional de dependências entre camadas e rotina agendada de limpeza de entropia documental/código.
5. **Pipeline de *Trigger Evals* (`should_trigger: true/false`) e `skills-ref validate`:** benchmark automatizado para medir acurácia de disparo das 19 skills em modelos menores e de fronteira.

### 3.4 Candidatas a Nova Fatia (`Via 2` → `openspec/roadmap.md`)

#### Candidata 1 — `fatia-40-blindagem-hooks-sensores-e-ci-pr`
- **Objetivo de Valor:** Fechar os furos reais de enforcement determinístico no `hook-agente.mjs`, nos sensores de código/cerimônia e no CI de Pull Requests, garantindo que regras constitucionais críticas (`.env*`, `--no-verify`, PRs, anti-mock e `copier update`) tenham bloqueio efetivo e testado.
- **Entidades / Contratos Tocados:** `template/scripts/hook-agente.mjs`, `template/scripts/lib/hook-guards.mjs`, `template/scripts/verificar-governanca.mjs`, `template/scripts/lib/classificar-cerimonia.mjs`, `template/scripts/lib/sensores-codigo.mjs`, `template/.agents/hooks.json`, `.agents/hooks.json`, `template/.github/workflows/ci.yml`, `.github/workflows/ci.yml`, `copier.yml`, `tests/`.
- **O que ENTRA:**
  - Endurecer `ehComandoLeituraEnv` (`".env"`, `.env.*`, flags intermediárias) e `detectarBypassGit` (`git -C/-c`, `LEFTHOOK=0`, encadeamentos `;`/`&&`); atualizar matchers de ferramentas em `hooks.json` e corrigir caminho relativo em `.agents/hooks.json`.
  - Conectar ou formalizar o contrato de `PostToolUse` e adicionar `PreCompact` (persistência automática de handoff) no `hook-agente.mjs`.
  - Corrigir validação de PR no CI (inspecionar commits reais da branch em vez de `Merge ` sintético) e adicionar `validar-commit-msg.mjs` + `openspec validate` no CI da matriz.
  - Fechar bypass de `Via 2` para commits só de banco/pacotes e auditoria simultânea de `archive/` + pasta ativa; expandir `location.reload` para `.ts`/`.js` e anti-mock para `session`, `node:test` (`{ only: true }`, `mock.method`), `sinon` e ORMs principais.
  - Adicionar teste E2E de `copier update` (3-way merge) e decidir proteção de `.mcp.json` em `_skip_if_exists`.
- **O que FICA DE FORA:** Geradores de wrappers proprietários por IDE (proibidos por D40), linters arquiteturais de camadas e *worktrees*.

#### Candidata 2 — `fatia-41-contratos-auditorias-e-coerencia-documental`
- **Objetivo de Valor:** Fechar o ciclo ponta a ponta entre todas as skills de auditoria e `planejar-auditoria`, eliminando ponteiros mortos e impedindo futuras derivas entre skills, comandos `/` e o Guia Humano.
- **Entidades / Contratos Tocados:** `template/.agents/skills/auditoria-seguranca/SKILL.md`, `template/.agents/skills/auditoria-ux-analytics/SKILL.md`, `template/.agents/skills/planejar-auditoria/SKILL.md`, `template/docs/guia-skills-e-documentos.md`, `template/AGENTS.md`, `tests/guia-skills-e-documentos.test.mjs`, `tests/template-docs.test.mjs`.
- **O que ENTRA:**
  - Padronizar persistência de relatório em `docs/relatorios/auditoria-seguranca/AAAA-MM-DD/00-resumo-executivo.md` e `docs/relatorios/auditoria-ux/AAAA-MM-DD/00-resumo-executivo.md` (com congelamento explícito em `auditoria-ux-analytics`), fechando a ingestão real por `planejar-auditoria`.
  - Completar o Mapa (§4) de `template/docs/guia-skills-e-documentos.md` com arquivos de infraestrutura e scripts centrais distribuídos pelo Copier.
  - Criar trava automatizada em `tests/` verificando paridade de aliases `/` entre `SKILL.md`, `template/AGENTS.md` e `guia-skills-e-documentos.md`, links dentro de `skills/*/references/*.md` e contagens vivas de skills/decisões.
- **O que FICA DE FORA:** Refatoração arquitetural de `AGENTS.md` / `constitution.md` e migração OpenSpec v2 (tratadas na Candidata 3).

#### Candidata 3 — `fatia-42-anti-diluicao-agents-skills-e-openspec-v2`
- **Objetivo de Valor:** Reduzir em ~65% o consumo de tokens na abertura de sessão (~12.4k → ~4.5k tokens) **mantendo `AGENTS.md` + `@[constitution.md]` sempre carregados** (decisão humana), elevar a acurácia de disparo das 19 skills seguindo `agentskills.io` e modernizar o fluxo para OpenSpec v2 e Browser CLI token-efficient.
- **Entidades / Contratos Tocados:** `template/AGENTS.md`, `template/constitution.md`, `template/.agents/rules/*.jinja`, `template/.agents/skills/*/SKILL.md`, `template/.agents/skills/inicializar-stack/SKILL.md`, `template/.agents/skills/ciclo-especificacao/SKILL.md`, `tests/`.
- **O que ENTRA:**
  - Manter `template/AGENTS.md` e `@[constitution.md]` carregados na abertura, enxugando apenas a duplicação interna (`constitution.md` com os 14 Artigos em ~90 linhas e `AGENTS.md` como mapa curto de ~55 linhas sem repetir a Constituição nem descrições longas das 19 skills); manter checklists detalhados por camada exclusivamente em `.agents/rules/*.md` (carregadas automaticamente por `glob`).
  - Padronizar o frontmatter `description` das 20 skills em modo imperativo com *negative triggers* (`Use when... Do not use for...`) e adotar `disable-model-invocation: true` nas skills estritamente manuais.
  - Atualizar referências de OpenSpec v1 (`/opsx-*`) para OpenSpec v2 (`/openspec-*` + `openspec-verify-change`) e priorizar `@playwright/cli` / `agent-browser` antes do Playwright MCP na Prova de Runtime (`web-ui`).
- **O que FICA DE FORA:** Remoção de `@[constitution.md]` da abertura (rejeitada pelo humano), criação de `openspec/schemas/governanca-v4/schema.yaml` customizado e *trigger evals* automatizados (ficam em `openspec/radar-oportunidades.md`).

---

## 4. Regra de Conversão com Qualidade

Nenhuma proposta deste parecer foi implementada automaticamente (congelamento estrito respeitado). Após sua aprovação:
- **Itens de `Via 1a /fix` e `Via 1.5`** podem ser executados em lotes controlados com `Test-First` e aprovação humana no Gate 2.
- **Itens de `openspec/radar-oportunidades.md`** podem ser estacionados sem tocar em código.
- **Cada candidata de `Via 2`** aprovada entra **uma fatia por vez** em `openspec/roadmap.md`, seguindo o ciclo completo (`Gate 1` com 4–8 tarefas atômicas → `Test-First` → `Gate 2`).
