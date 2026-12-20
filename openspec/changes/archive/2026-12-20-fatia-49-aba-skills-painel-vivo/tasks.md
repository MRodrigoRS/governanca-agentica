# Tasks — Fatia 49: Aba `Skills` no Painel Vivo

## Checklist de Implementação (Test-First)

- [x] **T1 — [Vermelho] Escrever suíte `tests/painel-aba-skills.test.mjs`:** cobrir descoberta e classificação (`nativa`, `openspec`, `externa`), deduplicação `.agents/skills/` vs. `template/.agents/skills/`, parse de frontmatter (`name`, `description`, `disable-model-invocation`), cruzamento com `skills-lock.json` (com e sem entrada / lockfile ausente / JSON inválido), leitura segura `lerSkillSegura` (anti-path-traversal / `.env*`), endpoints reais `GET /api/skills` e `GET /api/skill?nome=...` (200 e 400), presença da aba `Skills` no HTML renderizado e teto `<= 350` linhas úteis nos módulos novos/editados. Provar com `node --test tests/painel-aba-skills.test.mjs` falhando antes da implementação.
- [x] **T2 — [Verde] Exportar `SKILLS_NATIVAS_GOVERNANCA` e criar `template/scripts/lib/skills-projeto.mjs`:** exportar a constante em `template/scripts/lib/sensores-maturidade.mjs` e implementar `listarSkillsProjeto(cwd)` e `lerSkillSegura(cwd, nome)` em `template/scripts/lib/skills-projeto.mjs` (ESM zero-deps, ≤ 220 linhas úteis). Provar com os testes unitários de T1 passando.
- [x] **T3 — [Verde] Expor rotas `GET /api/skills` e `GET /api/skill` em `template/scripts/painel-projeto.mjs`:** adicionar os dois endpoints somente-leitura usando `listarSkillsProjeto` e `lerSkillSegura`, retornando HTTP 400 para slugs inválidos/fora da whitelist. Provar com os testes de integração HTTP em `tests/painel-aba-skills.test.mjs`.
- [x] **T4 — [Verde] Criar `template/scripts/lib/painel-script-skills.mjs` e integrar a 4ª aba no Painel Vivo:** implementar KPIs, alerta de externas sem lockfile, filtro por grupo, busca com preservação de cursor e abertura do `SKILL.md` na modal `#modal-etapa` (`Copiar texto` + `Escape`); plugar botão `data-aba="skills"` e import em `template/scripts/lib/painel-html.mjs`, 1 linha de roteamento em `template/scripts/lib/painel-script.mjs` e estilos compactos em `template/scripts/lib/painel-estilos.mjs`. Provar com `tests/painel-aba-skills.test.mjs` 100% verde e checagem do teto `<= 350` linhas úteis.
- [x] **T5 — [Refatoração & Sincronia] Atualizar `docs/arquitetura.md` §5, `lefthook.yml`, `.github/workflows/ci.yml`, `00_INDICE_E_DECISOES.md` (`D77`), `CHANGELOG.md` e SemVer `v4.35.0`:** incluir `skills-projeto.mjs` e `painel-script-skills.mjs` no `syntax-check` e no Mapa Físico, sincronizar `4.35.0` nos arquivos versionados (`package.json`, `AGENTS.md`, `README.md`, `template/AGENTS.md`, `template/constitution.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`) e validar com `npm test`, `openspec validate --all --no-interactive` e `verificar-governanca.mjs`.
- [x] **T6 — [Prova de Runtime] Validar o Painel Vivo em runtime real (matriz `governanca-agentica`):** subir `painel-projeto.mjs --no-open --port 0`, testar `GET /api/skills` (`{"total":20,"nativas":20}`) e `GET /api/skill` (`200` em `ciclo-especificacao` e `auditar-governanca`, `400` em `../../.env`). Inspeção visual em navegador pendente para validação humana no Gate 2 via `npm run painel`.

## Roteiro de Validação Prática (Gate 2)

1. Executar `npm run painel` (ou dois cliques em `abrir-painel.bat`).
2. Clicar na 4ª aba **`Skills`**.
3. Conferir os KPIs (**Total**, **Nativas**, **OpenSpec**, **Externas**) e que a matriz exibe as 20 skills de `template/.agents/skills/` + `auditar-governanca` de `.agents/skills/` sem duplicação.
4. Filtrar por grupo no combobox e digitar parte de um nome ou descrição no campo de busca (conferindo que o cursor permanece no input).
5. Clicar em um card de skill e confirmar que o `SKILL.md` completo abre na modal, que o botão **Copiar texto** funciona e que `Esc` ou clique fora fecha a modal.
6. Confirmar no terminal que `GET /api/skill?nome=../../.env` retorna HTTP `400`.

## Notas de Sessão

- **Status:** Implementação concluída e validada (`288/288` testes verdes); aguardando aprovação do Gate 2 para arquivamento atômico e commit.
- **Check-up arquitetural:** `painel-script.mjs` ficou em 311 linhas úteis e `painel-estilos.mjs` em 306 linhas úteis; toda a lógica cliente da aba ficou em `painel-script-skills.mjs` (145 linhas úteis) e o coletor em `skills-projeto.mjs` (164 linhas úteis). `SKILLS_NATIVAS_GOVERNANCA` exportada de `sensores-maturidade.mjs`.
- **Próximo passo:** Após aprovação humana no Gate 2, gravar `docs/entregas/fatia-49-aba-skills-painel-vivo.md`, marcar `[x] Concluído` em `openspec/roadmap.md`, arquivar o delta OpenSpec e commitar.
