# Tarefas — Fatia 43: Painel Vivo da Governança

- [x] **Tarefa 1 (Vermelho → Verde) — Coletor `metricas-governanca.mjs`:** Em `tests/painel-projeto.test.mjs`, escrever testes falhando (`Vermelho`) para `coletarMetricasGovernanca` cobrindo roadmap (`concluidas`/`emAndamento`/`pendentes`), delta ativo (`estagioAtual`, `artefatos`, `tasks.md`), `handoff.md`, `contextoAbertura`, `matriz-requisitos.md` opt-in, cache passivo de atualização, alteração de `assinatura` e fallback sem `openspec/`. Implementar `template/scripts/lib/metricas-governanca.mjs` (≤ 350 linhas) até ficar `Verde`.
- [x] **Tarefa 2 (Vermelho → Verde) — Endpoint `/api/governanca` e retrocompatibilidade em `painel-projeto.mjs`:** Em `tests/painel-projeto.test.mjs`, adicionar asserções (`Vermelho`) para `GET /api/governanca` reagindo imediatamente a edição em `tasks.md` sem commit, e presença de `governanca` em `GET /api/metricas` e `--json`. Atualizar `template/scripts/painel-projeto.mjs` até ficar `Verde`.
- [x] **Tarefa 3 (Vermelho → Verde) — Interface modular, abas, animações e polling inteligente:** Em `tests/painel-projeto.test.mjs`, adicionar testes (`Vermelho`) validando o HTML gerado (abas `Governança & Fatias` e `Métricas Git & Código`, indicador `Ao vivo`, botão Pausar/Retomar, `/api/governanca`, `prefers-reduced-motion`, paridade dos blocos legados) e teto ≤ 350 linhas em cada módulo. Criar `template/scripts/lib/painel-estilos.mjs`, `template/scripts/lib/painel-script.mjs` e refatorar `template/scripts/lib/painel-html.mjs`.
- [x] **Tarefa 4 (Vermelho → Verde) — `syntax-check`, Mapa Físico (`docs/arquitetura.md §5`) e Sincronia SemVer `v4.29.0` (`D71`):** Atualizar `lefthook.yml`, `.github/workflows/ci.yml`, `docs/arquitetura.md` (§5), `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D71`), `README.md` e `CHANGELOG.md`; validar com `npm test` e `node template/scripts/verificar-governanca.mjs`.
- [x] **Tarefa 5 (Prova de Runtime Visual + Interativa):** Subir o painel localmente contra o próprio repositório matriz, inspecionar visualmente em desktop (`1280px+`) e mobile (`320px`/`375px`) as duas abas, o pipeline animado, o controle Pausar/Retomar e o polling em tempo real, salvando prints em `docs/relatorios/entregas/fatia-43-painel-vivo-governanca/prints/`.

## Roteiro de Validação Prática

1. Execute `npm run painel` (ou dois cliques em `abrir-painel.bat` no Windows) na raiz do repositório.
2. Confirme que a aba **Governança & Fatias** abre primeiro, exibindo o cabeçalho `● Ao vivo`, o pipeline animado do delta ativo, o checklist de `tasks.md`, o orçamento de tokens de abertura, a saúde rápida e o mapa de fatias do `openspec/roadmap.md`.
3. Com o painel aberto, marque ou desmarque uma tarefa `- [ ]` em `tasks.md` e aguarde ~3 segundos: valide que o progresso e o destaque visual atualizam automaticamente sem apertar F5.
4. Alterne para a aba **Métricas Git & Código** e valide que todos os KPIs, gráfico SVG, categorias, Top Arquivos, Hotspots e Commits Recentes continuam íntegros.
5. Teste o botão **Pausar** (status muda para pausado) e depois clique em **Encerrar** para finalizar o servidor local com segurança.

## Notas de Sessão

- **Decisões de alinhamento (Gate 1):** Aprovadas abas no topo (`Governança & Fatias` + `Métricas Git & Código`), pacote completo enxuto na aba de governança e polling inteligente a cada 2,5s via `GET /api/governanca` (evitando locks `EBUSY`/`EPERM` de `fs.watch` no Windows em `openspec/changes/`).
- **Próximo passo:** Aguardar aprovação humana do Gate 1 (`plano-fatia-43.md`) para iniciar a Tarefa 1 (Test-First).
