# Tarefas — Fatia 44: Memória Enxuta de Preferências do Mantenedor

- [x] **Tarefa 1 (Vermelho → Verde) — Módulo `preferencias-mantenedor.mjs`:** Criar `tests/preferencias-mantenedor.test.mjs` com testes falhando (`Vermelho`) para `analisarPreferenciasMantenedor` e `formatarResumoPreferenciasSessao` (arquivo ausente, template vazio com placeholders, itens ativos ≤ 50 linhas e alerta > 50 linhas). Implementar `template/scripts/lib/preferencias-mantenedor.mjs` até ficar `Verde`.
- [x] **Tarefa 2 (Vermelho → Verde) — Integração `hook-agente.mjs` (`SessionStart`), `metricas-governanca.mjs` e cards clicáveis `/api/etapa`:** Adicionar testes (`Vermelho`) validando a injeção compacta no `SessionStart` (≤ 600 chars), `docs/preferencias.md` em `contextoAbertura` + `saude.preferencias`, `GET /api/etapa?nome=proposal` (200) vs. `GET /api/etapa?nome=../../.env` (400), e modal clicável no HTML (`data-etapa`, `modal-etapa`, `Escape`). Atualizar `hook-agente.mjs`, `metricas-governanca.mjs`, `painel-projeto.mjs`, `painel-estilos.mjs`, `painel-script.mjs` e `painel-html.mjs` até ficar `Verde`.
- [x] **Tarefa 3 (Vermelho → Verde) — Template `docs/preferencias.md`, Copier `_skip_if_exists`, Atalho `/preferencia` e Integridade Bidirecional:** Adicionar testes (`Vermelho`) validando `template/docs/preferencias.md`, `docs/preferencias.md` (matriz), `_skip_if_exists` em `copier.yml`, registro de `/preferencia` e `docs/preferencias.md` em `template/AGENTS.md`, `AGENTS.md`, `template/README.md.jinja` e `template/docs/guia-skills-e-documentos.md`. Criar/atualizar os arquivos até ficar `Verde`.
- [x] **Tarefa 4 (Vermelho → Verde) — `syntax-check`, CI Copier, Mapa Físico (`docs/arquitetura.md §5`) e Sincronia SemVer `v4.30.0` (`D72`):** Atualizar `lefthook.yml`, `.github/workflows/ci.yml`, `docs/arquitetura.md` (§5), `package.json`, `template/constitution.md`, `template/AGENTS.md`, `AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D72`), `README.md` e `CHANGELOG.md`; validar com `npm test`, `openspec validate` e `verificar-governanca.mjs`.

## Roteiro de Validação Prática

1. Abra `docs/preferencias.md` na raiz do repositório e confirme as 4 seções curtas + o roteiro de micro-entrevista `/preferencia`.
2. Execute `echo '{}' | node template/scripts/hook-agente.mjs session-start` e confirme que a mensagem de abertura cita as preferências ativas quando preenchidas (e permanece silenciosa se só houver placeholders).
3. Execute `node template/scripts/painel-projeto.mjs --json` e confirme `docs/preferencias.md` contabilizado em `governanca.contextoAbertura.arquivos` e o objeto `governanca.saude.preferencias`.
4. Rode `npm test` e confirme 100% da suíte verde (incluindo trava bidirecional do Guia Vivo e orçamento anti-diluição da Fatia 42).

## Notas de Sessão

- **Decisões de alinhamento (Gate 1):** Aprovado `docs/preferencias.md` (versionado no Git + `_skip_if_exists` no Copier), teto enxuto ≤ 50 linhas úteis com aviso no `SessionStart` e contabilização no Painel Vivo, e atalho leve `/preferencia` (micro-entrevista opcional de 4–5 perguntas + registro pontual sob confirmação, sem criar nova pasta de skill).
- **Próximo passo:** Aguardar aprovação humana do Gate 1 (`plano-fatia-44.md`) para iniciar a Tarefa 1 (Test-First).
