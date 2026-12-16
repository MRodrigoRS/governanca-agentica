# Parecer — Subagente 2: Coerência, Qualidade de Skills & Redundância (`governanca-agentica` v4.25.1)

> **Data:** 2026-12-16 | **Modelo:** `pro` (*read-only*)

Escopo auditado (100% read-only): `template/constitution.md` (202 linhas), `template/AGENTS.md` (92 linhas), `AGENTS.md` (86 linhas), todas as 4 rules em `template/.agents/rules/` + 2 rules em `.agents/rules/`, todas as 20 skills (19 em `template/.agents/skills/` + `.agents/skills/auditar-governanca/SKILL.md`) + `references/catalogo-stacks.md`, `template/docs/guia-skills-e-documentos.md` (165 linhas), `docs/arquitetura.md`, `00_INDICE_E_DECISOES.md`, `README.md`, `CONTRIBUTING.md`, `copier.yml`, `openspec/` e suíte `tests/` (execução verificada: **224 testes passando em 43 arquivos**).

---

## A. Tabela de Inventário e Qualidade das Skills (20 Skills)

Escala de notas (0–10): **G** = Gatilho (`name` + `description` com quando usar / não usar e sem colisão), **C** = Clareza e executabilidade passo a passo para modelos menores, **PD** = *Progressive Disclosure* e tamanho.

| Skill | Linhas (Totais / Úteis / Bytes) | G | C | PD | Principais Problemas e Riscos de Colisão |
|---|---:|:---:|:---:|:---:|---|
| `ciclo-especificacao` | 136 / 109 / 18.1 KB | 6 | 5 | 4 | **Maior gargalo de diluição do kit:** parágrafos corridos gigantes (`L49` tem 1.285 chars; `L114` 1.020 chars). `description` não cita `/proxima-fatia`, `/fix` nem *quando não usar*. `L112` omite `### Corrigido`; `L123` vs. `L126` duplica/confunde ordem de `openspec archive`; `L79` fixa `[LIN-XXX]`. Templates e checklists deveriam ir para `references/`. |
| `inicializar-stack` | 136 / 106 / 14.1 KB | 7 | 7 | 7 | Já usa `references/catalogo-stacks.md` (bom), mas `SKILL.md` ainda tem 136 linhas. `description` não explicita *quando não usar* (ex.: Brownfield) nem acoplamento automático com `mesa-de-descoberta`. Numeração duplicada `3.` em `L126`/`L127`; `L96` lista arquivos preservados omitindo `.agents/`, `.mcp.json`, `docs/`, `CHANGELOG.md`; Passo 2 omite `openspec/matriz-requisitos.md` para corpus `<= 8`. |
| `refinar-ideia` | 136 / 100 / 9.2 KB | 6 | 6 | 5 | **Contradição com D44 (`planejar-proxima-fatia`):** `description` e `L110-112` ainda mandam criar `fatia-YY` inteira *"na seção de onda apropriada"* (modelo pré-D44) e usam `### [ ] Pendente — fatia-02a` (`L98`) / `### fatia-YY` sem `[ ]` (`L112`). `description` omite `/refinar`, `/podar`, `/linear-inbox`, `/grill-me` e *quando não usar* (`/fix`, `/explorar`). Repete exemplo longo de `grill-me` (`L48-64`) já presente em `inicializar-stack`. |
| `mesa-de-descoberta` | 120 / 85 / 11.1 KB | 7 | 8 | 6 | `description` omite fronteiras negativas com `revisar-conhecimento`, `sintetizar-conhecimento`, `explorar-produto` e gatilho automático Greenfield. Molde YAML/Markdown de capítulo (`L78-102`) incha o arquivo e pode ir para `references/`. `L119` diz *"se `openspec/matriz-requisitos.md` já existir"*, mas o Copier já o cria por padrão. |
| `revisar-fatia` | 112 / 93 / 11.2 KB | 6 | 6 | 5 | `description` omite `/revisar` e *quando não usar* (`Via 1b`). **Contradição de ciclo de vida (`L95-96`):** Duelo pré-Gate 2 cobra `REQ-XX` (`[x]`) e `docs/entregas/fatia-XX-*.md`, que pela `ciclo-especificacao` §6.6 só ocorrem *após* aprovação humana no Gate 2. **Sem fallback sequencial para CLIs** (`L26`). Repete 25+ controles de `web-ui-pwa.md` e `backend-seguranca-dados.md` (`L39-64`); template de laudo (`L33-79`) deveria ir para `references/`. |
| `vistoria-ui` | 102 / 74 / 9.1 KB | 7 | 8 | 6 | `description` omite `/vistoria-ui`, `/auditar-ui` e fronteira com checagem cirúrgica pré-Gate 2 e `/auditar-produto`. Bullets dos 3 papéis (`L63-65`) muito densos; `L67` força `gerar-prompt-ui.mjs` em **toda** página (mesmo nota 9/10). Rubrica e template (`L84-101`) cabem em `references/`. |
| `sintetizar-conhecimento` | 89 / 67 / 8.6 KB | 6 | 8 | 8 | `description` cita *"fatias incrementais"* no plural (`L3`), induzindo pré-fabricação proibida por D44 (o corpo em `L75` corrige para *apenas 1 fatia imediata*). `description` omite `/sintetizar` e contraste com `revisar-conhecimento` / `/fatiar`. Bloco de exemplo (`L77-86`) omite `Requisitos Cobertos:` embora `L88` preencha `matriz-requisitos.md`. |
| `atualizar-governanca` | 85 / 57 / 4.4 KB | 7 | 6 | 6 | `description` omite `/atualizar-governanca` e pré-condição de working tree limpo. **Desatualizada:** roteiro v3→v4 (`L38-43`) ainda ensina layout antigo de 2 seções (`## 2. Fila de Fatias Incrementais`) sem `Mapa Macro de Capacidades`; inventário (`L60-62`) omite `docs/guia-skills-e-documentos.md`, `.gitattributes`, `abrir-painel.bat` e vários `docs/` em `_skip_if_exists`; `L81-84` comita direto sem pedir aval humano (Artigo 11). Seção v3→v4 (`L33-53`) deveria ir para `references/`. |
| `planejar-proxima-fatia` | 83 / 60 / 7.9 KB | 8 | 9 | 8 | Excelente clareza passo a passo e separação convergente vs. divergente. `description` pode adicionar *quando não usar* (fila não-vazia/delta ativo ou `/explorar`). Pequeno descompasso de momento em que marca `[~]` na `matriz-requisitos.md` (`L81` aqui vs. `ciclo-especificacao` `L52`). |
| `reuso-e-modularizacao` | 81 / 63 / 4.7 KB | 7 | 6 | 7 | `description` omite exclusão de projetos `cli-biblioteca`/vazios. `§2` (`L31-56`) duplica Artigo 14 da Constituição; `L68` manda medir linhas *"via algoritmo determinístico"* sem instruir o modelo menor a usar `node scripts/painel-projeto.mjs --json` ou `verificar-governanca.mjs` diretamente. |
| `revisar-conhecimento` | 79 / 57 / 7.5 KB | 7 | 8 | 8 | Fluxo muito sólido, persistência de `01-..03-` + `00-`. `description` omite `/revisar-conhecimento`, `/auditar-conhecimento` e contraste com `sintetizar-conhecimento` e `auditoria-produto`. Referência `Model: "pro"` (`L11, L41`) acopla terminologia de harness específico. |
| `explorar-produto` | 77 / 56 / 6.3 KB | 7 | 8 | 8 | Ótima fronteira no corpo (`L13`), mas ausente do `description` (risco de colisão com `auditoria-produto`). `L13` ainda mostra esteira desatualizada (`/vistoria-ui → /auditar-produto → /explorar → /fatiar`, sem `/planejar-auditoria` e `/auditar-ux`). `L25, L28` supõem `src/` literalmente. |
| `mapear-brownfield` | 74 / 53 / 5.8 KB | 7 | 8 | 8 | Fluxo claro e congelamento explícito. `description` omite `/mapear-projeto` e fronteira negativa com Greenfield. Passo 3 (`L36-46`) não menciona `openspec/matriz-requisitos.md` nem eventual importação para `docs/conhecimento/materiais/`. |
| `auditoria-seguranca` | 71 / 52 / 7.1 KB | 6 | 6 | 6 | **Contradição com `planejar-auditoria`:** `L47-50` emite artefato de chat `auditoria-seguranca.md` em vez de gravar em `docs/relatorios/auditoria-seguranca/`, quebrando a ingestão por `planejar-auditoria`. **Sem fallback sequencial para CLIs** (`L17, L43`). Numeração quebrada dos "27+ controles": `#11` duplicado (`L30` e `L38`), `#27` citado só no título de consolidação (`L49`), e vários controles sem número. `L66-70` repete tabela das 4 Vias. |
| `planejar-auditoria` | 62 / 46 / 5.4 KB | 7 | 8 | 8 | Estrutura muito limpa (2 camadas + Trilho Rápido/Evolutivo), porém `description`, `L7`, `L16-17` e `L27` apontam para pastas e arquivos que **não existem** nas produtoras (`docs/relatorios/auditoria-seguranca/`, `docs/relatorios/auditoria-ux/` e `00-parecer-consolidado.md`, que é de `revisar-conhecimento`). Falta *quando não usar* no `description`. |
| `auditoria-produto` | 59 / 46 / 6.2 KB | 8 | 9 | 8 | Muito bem desenhada, 4 papéis ortogonais e 3 eixos de dados claros. `description` pode explicitar fronteira negativa vs. `/vistoria-ui` e `/explorar`. `L27` fala apenas em `prints/` sem o caminho completo `docs/relatorios/auditoria-produto/AAAA-MM-DD/prints/`. |
| `auditoria-ux-analytics` | 51 / 35 / 3.9 KB | 7 | 7 | 8 | Enxuta e prática. `description` omite `/auditar-ux` e proibição de instalar no Gate 0. **Lacuna de contrato:** não declara congelamento durante auditoria nem grava relatório em `docs/relatorios/auditoria-ux/`, impedindo integração real com `planejar-auditoria`; `L50` omite `Via 1b`/`Via 1.5` e `/planejar-auditoria`. |
| `auditar-governanca` *(matriz)* | 51 / 39 / 4.1 KB | 9 | 9 | 9 | Excelente clareza, modelo `pro`, congelamento, 3 subagentes bem delimitados e fallback CLI. Apenas adicionar *quando não usar* no `description` (exclusiva da matriz, nunca editar código) e definir se os pareceres individuais `01-..03-` também são persistidos como em `revisar-conhecimento`. |
| `depuracao-sistematica` | 49 / 36 / 3.9 KB | 9 | 9 | 9 | Modelo de referência de escrita agêntica: enxuta, congelamento claro, 4 fases executáveis e acoplamento preciso ao Artigo 9. Apenas adicionar *quando não usar* breve no `description`. |
| `preparar-prompt-ui` | 43 / 33 / 3.7 KB | 8 | 9 | 9 | Clara, cirúrgica e com economia real de tokens via script. Falta apenas *quando não usar* no `description` (telas inexistentes ou correção de bugs). |

---

## B. Contradições e Derivas Encontradas (com Arquivo e Linha)

### B1. Contradições Normativas, de Fluxo e Ponteiros Quebrados Entre Skills
1. **Referência errada de Artigo ("Artigo 3" em vez de "Artigo 4" para Zero Segredos):**
   - `template/docs/particularidades.md:6`, `template/docs/runbook.md:4` e `:60`, e `docs/particularidades.md:4` citam **"Zero Segredos (Artigo 3)"** / **"Artigos 3 e 7"**.
   - Porém, em `template/constitution.md:58-69`, o **Artigo 3** é *Zero Testes Quebrados e Zero Avisos Críticos* e **Zero Segredos em Código é o Artigo 4** (como citam corretamente `template/AGENTS.md:10` e `template/constitution.md:65`).
2. **Ponte quebrada entre `planejar-auditoria` e `auditoria-seguranca` / `auditoria-ux-analytics`:**
   - `template/.agents/skills/planejar-auditoria/SKILL.md:3,7,16-17,27` promete ingerir `docs/relatorios/auditoria-seguranca/` e `docs/relatorios/auditoria-ux/` lendo `00-resumo-executivo.md` ou `00-parecer-consolidado.md` (também citado em `template/docs/guia-skills-e-documentos.md:73`).
   - Na prática, `auditoria-seguranca/SKILL.md:47-50` emite apenas o artefato efêmero `auditoria-seguranca.md` (não cria `docs/relatorios/auditoria-seguranca/`), `auditoria-ux-analytics/SKILL.md:42-50` não gera arquivo de relatório em disco (`docs/relatorios/auditoria-ux/` não existe em lugar nenhum), e `00-parecer-consolidado.md` pertence a `revisar-conhecimento/SKILL.md:61`.
3. **Ordem e pré-requisitos conflitantes no fechamento do Gate 2:**
   - `template/constitution.md:126` descreve: `openspec archive → docs/entregas/fatia-XX-<slug>.md → atualização de roadmap/matriz → git commit`.
   - `template/.agents/skills/ciclo-especificacao/SKILL.md:121-128` descreve: `1. matriz-requisitos.md → 2. docs/entregas/ → 3. [x] roadmap.md → 4. openspec archive → git add . → git commit` (e já cita "Arquive o delta" no passo 3 antes do comando no passo 4).
   - `template/AGENTS.md:37` **omite `docs/entregas/fatia-XX-<slug>.md`** da sequência de fechamento atômico, mesmo havendo bloqueio determinístico em `auditar-entregas.mjs`.
   - `template/.agents/skills/revisar-fatia/SKILL.md:95-96` inclui `matriz-requisitos.md` (`[x] Entregue`) e `docs/entregas/fatia-XX-<slug>.md` como itens `✅ Atendido` no Duelo **pré-Gate 2**, antes de eles serem gerados no passo pós-aprovação (`ciclo-especificacao` §6.6).
4. **Status do `/revisar` (Opcional vs. Obrigatório no PR Template):**
   - `template/constitution.md:126,167`, `template/AGENTS.md:37` e `ciclo-especificacao/SKILL.md:115` definem `/revisar` (Inspetor Forense) como **opcional e sob demanda** (D38).
   - `template/.github/pull_request_template.md:4-7` mantém checkboxes não-opcionais (`- [ ] Relatório cego do Inspetor Forense anexado` / `- [ ] Duelo de Conformidade realizado`).
5. **Modelo de Roadmap antigo sobrevivente em skills (pré-D44):**
   - `template/.agents/skills/refinar-ideia/SKILL.md:112` instrui adicionar `### fatia-YY-<slug>` *"na seção de onda apropriada no fim do arquivo `openspec/roadmap.md`"* (seção de ondas removida em D44; hoje é `## 2. Mapa Macro de Capacidades`, sem pré-fabricar blocos).
   - `template/.agents/skills/atualizar-governanca/SKILL.md:38-43` ainda orienta criar `## 2. Fila de Fatias Incrementais (Rolling Wave)` em vez das 3 seções atuais de `template/openspec/roadmap.md.jinja:9-34` (`Invariantes` + `Mapa Macro` + `Fila Executável`).
6. **Comandos de atalho e aliases divergentes entre `AGENTS.md`, `template/AGENTS.md`, `guia-skills-e-documentos.md` e `SKILL.md`:**
   - `/podar` existe em `refinar-ideia/SKILL.md:19`, mas não aparece em `template/AGENTS.md`, `AGENTS.md` nem `guia-skills-e-documentos.md`.
   - `/auditar-conhecimento` existe em `revisar-conhecimento/SKILL.md:21` e `guia-skills-e-documentos.md:65`, mas falta em `template/AGENTS.md:66`, `AGENTS.md:65` e na Cola Rápida `guia-skills-e-documentos.md:13`.
   - `/grill-me` aparece em `template/AGENTS.md:62` (apontando para protocolo upstream) e `refinar-ideia/SKILL.md:19` (como gatilho de `refinar-ideia`), mas **não existe** em `guia-skills-e-documentos.md` nem na tabela de comandos de `AGENTS.md` (raiz).
   - `AGENTS.md` (raiz, `L69`) agrupa 10 skills distribuídas sem listar nenhum dos seus `/` comandos (`/mapear-projeto`, `/vistoria-ui`, `/auditar-ui`, `/preparar-prompt-ui`, `/prompt-stitch`, `/auditar-produto`, `/planejar-auditoria`, `/absorver-auditoria`, `/auditar-ux`, `/auditar-seguranca`, `/auditar-reuso`, `/atualizar-governanca`).
   - Esteira de produto divergente: `explorar-produto/SKILL.md:13` traz `/vistoria-ui → /auditar-produto → /explorar → /fatiar`, omitindo `/planejar-auditoria` e `/auditar-ux` presentes em `auditoria-produto/SKILL.md:58` e `guia-skills-e-documentos.md:45-50`.
7. **Nuances de UI divergentes entre Constituição, Rule e Catálogo:**
   - `template/constitution.md:88` aceita `(skeleton ou spinner)` no estado *Loading*; `template/.agents/rules/web-ui-pwa.md.jinja:41` proíbe spinners bloqueantes exigindo apenas skeletons estruturais.
   - `template/docs/catalogo-reuso.md:12` cita durações `150ms, 250ms, 400ms`, enquanto `web-ui-pwa.md.jinja:56` e `reuso-e-modularizacao/SKILL.md:38` definem apenas `150ms` e `250ms`.
8. **Comando com `&&` na Matriz violando particularidade PowerShell 5.1:**
   - `AGENTS.md:42` usa `node --check ... && node --check ... && node --check ...`, contradizendo a própria linha `AGENTS.md:46` e `docs/particularidades.md:10` (PowerShell 5.1 não aceita `&&`), além de checar apenas 3 dos 18 scripts em `template/scripts/`.
   - `openspec/project.md:34` usa `node --test tests/**/*.test.mjs`, contradizendo `docs/particularidades.md:12` e `package.json:7` (`node --test tests/*.test.mjs`).

### B2. Derivas de Versão, Contagens e Documentação Órfã (Raiz e Template)
- `README.md:139`: diz `"Guia humano das 18 skills"` (enquanto `README.md:159`, `template/README.md.jinja:41` e `template/docs/guia-skills-e-documentos.md:56` dizem corretamente **19 skills**).
- `README.md:120-130`: árvore da Seção 5 lista apenas 10 das 19 skills, omite `docs/entregas/`, `docs/conhecimento/`, `docs/runbook.md`, `openspec/matriz-requisitos.md`, `scripts/painel-projeto.mjs`, `scripts/gerar-prompt-ui.mjs` e `abrir-painel.bat`.
- `README.md:158`: diz `"66 Decisões Fechadas (D1 a D66)"` — desatualizado frente a `00_INDICE_E_DECISOES.md:93,99` (**67 decisões**, `D1` a `D67`).
- `00_INDICE_E_DECISOES.md:1`: título ainda exibe `(v4.0.0)` apesar de `L97` indicar `v4.25.1`; `L108` afirma `"172 testes unitários e de integração"`, quando a suíte atual possui **224 testes** em **43 arquivos**; `L91` (`D65`) e `openspec/roadmap.md:458,461` citam `44×44px` sem nota de revisão para a `v4.25.1` (`24×24px` / `28×28px`).
- `docs/arquitetura.md:3,31`: diz `Governança v4.0.0`; `L62` diz `D1–D41`; `L112` diz `D1–D63` (todos desatualizados frente a `v4.25.1` e `D1–D67`).
- `AGENTS.md:3`: diz `Governança v4.0.0` (desatualizado frente a `v4.25.1`).
- `openspec/project.md:5,60`: diz `Governança v4.0.0` e `(com Fatias 01 a 12 concluídas)` (foram concluídas **39 fatias**, `01` a `39`).
- `CONTRIBUTING.md:26,62`: exemplo `"4.0.0-alpha.1"` e push em branch obsoleta `feat/planejamento-governanca-v4` (divergindo de `docs/runbook.md:16`: `main`).
- `template/docs/guia-skills-e-documentos.md` (§4): a trava em `tests/guia-skills-e-documentos.test.mjs:83` só exige 5 arquivos da raiz do template, deixando **fora do Mapa (§4)** arquivos reais distribuídos pelo Copier: `lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore` (entrada própria), `README.md`, os scripts `verificar-governanca.mjs` / `validar-commit-msg.mjs` / `hook-agente.mjs`, e os artefatos `auditoria-seguranca.md` e `parecer-forense.md`.

---

## C. Cortes e Simplificações Anti-Diluição

1. **Centralizar listas de AppSec e UI por referência às Rules (eliminar 3 cópias pesadas):**
   - `auditoria-seguranca/SKILL.md` (`L19-40`), `revisar-fatia/SKILL.md` (`L39-64`) e `vistoria-ui/SKILL.md` (`L63-65`) reescrevem quase integralmente as regras de `backend-seguranca-dados.md` e `web-ui-pwa.md`.
   - **Corte:** Manter o detalhamento técnico normativo **em fonte única** na `constitution.md` (princípio) + `.agents/rules/backend-seguranca-dados.md` e `.agents/rules/web-ui-pwa.md` (checklists operacionais); nas skills de auditoria/revisão, referenciar os blocos das rules e listar apenas o papel forense/estrutural exclusivo da skill (ou mover o roteiro detalhado para `references/`).
2. **Desidratar a Tabela das 4 Vias repetida em 5 skills:**
   - `auditoria-seguranca` (`L66-70`), `vistoria-ui` (`L75-79`), `planejar-auditoria` (`L33-40`), `depuracao-sistematica` (`L43-46`) e `revisar-conhecimento` (`L66-69`) repetem critérios numéricos de `Via 1a / 1b / 1.5 / 2`.
   - **Corte:** Fonte única dos critérios em `ciclo-especificacao/SKILL.md §1`; as demais skills devem apenas citar: *"Roteie pela via mínima conforme `ciclo-especificacao §1` (`Via 1b`, `Via 1a /fix`, `Via 1.5` ou `Via 2`)."*
3. **Unificar exemplos do protocolo `grill-me`:**
   - `inicializar-stack/SKILL.md` (`L27-36`) e `refinar-ideia/SKILL.md` (`L48-64`) repetem exemplos didáticos extensos de `❓ Q1 / ➡️`, enquanto o protocolo oficial já é instalado via `skills add mattpocock/skills --skill grill-me`.
   - **Corte:** Reduzir a regra em ambas para 3 linhas (formato `❓ + ➡️` + árvore de decisão) e remover blocos de exemplo longos (ou movê-los para `references/`).
4. **Aplicar *Progressive Disclosure* (`SKILL.md` ≤ 80 linhas) nas 4 skills mais inchadas:**
   - `ciclo-especificacao`: quebrar os super-bullets (`L49`, `L114`, `L118`) em checklist curto e extrair os detalhes de preenchimento de `proposal`/`specs`/`design`/`tasks` e contratos de runtime para `references/pilares-openspec.md` e `references/prova-runtime-gate2.md`.
   - `revisar-fatia`: mover o modelo de 47 linhas do Inspetor Forense (`L33-79`) para `references/roteiro-inspetor-forense.md`.
   - `mesa-de-descoberta`: mover o molde YAML de capítulo (`L75-102`) para `references/molde-capitulo.md`.
   - `atualizar-governanca`: mover o roteiro legado de migração v3 → v4 (`L33-53`) para `references/migracao-v3-para-v4.md` (raramente usado hoje).
   - **Atenção aos testes acoplados:** As suítes `tests/*-skill.test.mjs` e `tests/template-docs.test.mjs` fazem asserções de string diretamente em `SKILL.md` (e não varrem `references/*.md` para ponteiros quebrados). Ao extrair para `references/`, os testes correspondentes precisam passar a inspecionar `references/` também.
5. **Cortar duplicação interna da `reuso-e-modularizacao` §2:**
   - `reuso-e-modularizacao/SKILL.md` (`L31-56`) repete o Artigo 14 inteiro; basta apontar para `constitution.md` Artigo 14 + `docs/catalogo-reuso.md` e focar o corpo no protocolo prático de `/auditar-reuso` usando `node scripts/painel-projeto.mjs --json`.
6. **Enxugar `template/constitution.md` Artigo 2 §7 e Artigo 8 §6 (opcional / cuidadoso):**
   - Evitar que `constitution.md` (hoje 202 linhas / 36.4 KB) continue absorvendo micro-procedimentos operacionais (como formato completo do arquivo `docs/relatorios/feedback-governanca/` em `L126` ou lista de pastas locais de prints em `L50`), mantendo esses detalhes operacionais em `ciclo-especificacao` e `web-ui-pwa.md`.

---

## D. Recomendações Priorizadas

### Trilho 1 — Limpeza e Alinhamento Normativo (`Via 1.5` — sem alterar contratos determinísticos)
1. **[P0 — Coerência] Corrigir citações erradas de `Artigo 3` → `Artigo 4` (Zero Segredos):** em `template/docs/particularidades.md:6`, `template/docs/runbook.md:4,60` e `docs/particularidades.md:4`.
2. **[P0 — Coerência] Alinhar sequência do Gate 2 entre `template/constitution.md:126`, `template/AGENTS.md:37`, `ciclo-especificacao/SKILL.md:121-128` e `revisar-fatia/SKILL.md:95-96`:** incluir explicitamente `docs/entregas/fatia-XX-<slug>.md` em `template/AGENTS.md:37`, corrigir a duplicidade `§6.6.3`/`§6.6.4` em `ciclo-especificacao`, e retirar `REQ-XX [x]` / `docs/entregas/` do check pré-aprovação no Duelo de `revisar-fatia` (ou marcar como itens do fechamento pós-aprovação).
3. **[P0 — Coerência] Corrigir instruções pré-D44 e desatualizadas em skills:**
   - `refinar-ideia/SKILL.md:98,112`: alinhar Caso B para registrar capacidades independentes no `## 2. Mapa Macro de Capacidades` + `matriz-requisitos.md` (em vez de criar `### fatia-YY` em "seção de onda") e padronizar `### [ ] fatia-02a-<slug>`.
   - `sintetizar-conhecimento/SKILL.md:3`: trocar `"fatias incrementais"` no `description` por `"Invariantes Globais, Mapa Macro de Capacidades e próxima fatia cirúrgica"`.
   - `atualizar-governanca/SKILL.md:38-43,60-62,81-84`: atualizar layout v4 (3 seções), inventário completo de arquivos (incluindo `docs/guia-skills-e-documentos.md`, `.gitattributes`, `abrir-painel.bat` e todos `docs/` protegidos) e exigir aprovação humana antes do `git commit` (Artigo 11).
   - `pull_request_template.md:4-7`: marcar a Seção 2 (`/revisar`) como *(Opcional / sob demanda — D38)* para não contradizer a Constituição.
4. **[P1 — Limpeza da Matriz] Atualizar versões, contagens e comandos obsoletos na raiz:**
   - `README.md:120-130,139,158` (`18` → `19` skills, listar as 19 skills e novos artefatos, `D1` a `D67`).
   - `00_INDICE_E_DECISOES.md:1,91,108` (título `v4.25.1`, nota na `D65` sobre revisão `v4.25.1`, `172 testes` → `224 testes`).
   - `docs/arquitetura.md:3,31,62,112` (`v4.25.1`, unificar `D1–D67`).
   - `AGENTS.md:3,42,54-69` (`v4.25.1`, trocar `&&` por `;` no `node --check` em `L42` cobrindo `lib/*.mjs` ou `npm test`, e listar os `/` comandos das 10 skills da linha 69).
   - `openspec/project.md:5,34,60` (`v4.25.1`, `tests/*.test.mjs`, `Fatias 01 a 39`), `CONTRIBUTING.md:26,62`.
5. **[P1 — Qualidade de `SKILL.md`] Padronizar frontmatter `description` + fallback CLI + numeração:**
   - Incluir em **todos** os `description` os comandos `/...` exatos e 1 frase de *quando NÃO usar* (eliminando colisões entre `explorar-produto` vs `auditoria-produto` vs `refinar-ideia` e entre `mesa-de-descoberta` vs `revisar-conhecimento` vs `sintetizar-conhecimento`).
   - Sincronizar aliases `/podar`, `/grill-me`, `/auditar-conhecimento` entre `AGENTS.md`, `template/AGENTS.md`, `guia-skills-e-documentos.md` e skills; corrigir numeração de controles `#01..#27` + fallback CLI em `auditoria-seguranca/SKILL.md` e fallback CLI em `revisar-fatia/SKILL.md`; corrigir numeração duplicada `3.` em `inicializar-stack/SKILL.md:126-127` e esteira em `explorar-produto/SKILL.md:13`; normalizar `[KEY-XXX]` no lugar de `[LIN-XXX]` nas skills genéricas; alinhar `Loading` (`constitution.md:88` vs `web-ui-pwa.md:41`) e durações (`150ms/250ms` vs `400ms` em `catalogo-reuso.md:12`).
6. **[P1 — Anti-Diluição & Progressive Disclosure] Refatorar skills inchadas e cortar redundâncias:**
   - Quebrar super-bullets de `ciclo-especificacao/SKILL.md` e extrair templates longos de `ciclo-especificacao`, `revisar-fatia`, `mesa-de-descoberta` e `atualizar-governanca` para `references/` (ajustando as suítes `tests/*-skill.test.mjs` e estendendo o sensor de `tests/template-docs.test.mjs` para cobrir `references/`).
   - Substituir tabelas repetidas das 4 Vias e checklists duplicados das Rules por ponteiros curtos às fontes únicas.
   - Completar o Mapa (§4) de `template/docs/guia-skills-e-documentos.md` com `lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`, `README.md`, os 3 scripts centrais e `parecer-forense.md`/`auditoria-seguranca.md` (ampliando a trava de `tests/guia-skills-e-documentos.test.mjs`).

### Trilho 2 — Evoluções Estruturais Candidatas (`Via 2` — via `openspec/roadmap.md`)
1. **[Via 2] Fechar o contrato de relatórios entre `auditoria-seguranca` / `auditoria-ux-analytics` e `planejar-auditoria`:** padronizar saída persistente em `docs/relatorios/auditoria-seguranca/AAAA-MM-DD/00-resumo-executivo.md` e `docs/relatorios/auditoria-ux/AAAA-MM-DD/00-resumo-executivo.md` (com congelamento explícito em `auditoria-ux-analytics`), atualizar `template/docs/guia-skills-e-documentos.md` §4.4 e adicionar suíte Test-First validando o encadeamento completo para `planejar-auditoria`.
2. **[Via 2] Sensor de Coerência Documental & Contagens Vivas no CI/Testes:** adicionar checagem automatizada que detecte aliases `/` declarados em `SKILL.md` ausentes de `template/AGENTS.md` / `guia-skills-e-documentos.md`, valide links dentro de `skills/*/references/*.md` e impeça deriva de contagem de skills/decisões em `template/README.md.jinja` e `guia-skills-e-documentos.md`.
