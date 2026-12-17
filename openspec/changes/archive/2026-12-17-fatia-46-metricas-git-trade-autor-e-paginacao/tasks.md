# Tarefas — Fatia 46: Métricas Git Estilo Trade, Filtro por Autor e Paginação

- [x] **Tarefa 1 (Vermelho → Verde) — Histórico completo, `evolucaoTrade` e filtro `{ autor }` em `metricas-git.mjs`:** Criar `tests/painel-metricas-git-trade.test.mjs` com testes falhando (`Vermelho`) cobrindo > 20 commits sem truncamento, série `evolucaoTrade` (subidas `delta >= 0` e quedas `delta < 0`), lista completa `autores` e filtragem por `{ autor }` recalculando commits, adições/remoções, `evolucaoTrade` e `hotspots`. Atualizar `template/scripts/lib/metricas-git.mjs` até ficar `Verde`.
- [x] **Tarefa 2 (Vermelho → Verde) — Suporte a `?autor=` em `GET /api/metricas`:** Adicionar teste HTTP (`Vermelho`) validando `GET /api/metricas?autor=Alice` retornando apenas commits e métricas de `Alice` com `autorFiltrado: 'Alice'`. Atualizar `template/scripts/painel-projeto.mjs` até ficar `Verde`.
- [x] **Tarefa 3 (Vermelho → Verde) — Novo `painel-script-git.mjs` (gráfico trade paginado, combobox autor e commits 20 em 20):** Adicionar teste (`Vermelho`) validando `filtro-autor-git`, `renderizarGraficoTrade`, `COMMITS_POR_PAGINA = 20`, paginação do gráfico e da tabela, preservação de `Evolução de Linhas`/`Top Arquivos`/`Commits Recentes` e teto ≤ 350 linhas úteis em todos os módulos. Criar `template/scripts/lib/painel-script-git.mjs` e atualizar `painel-script.mjs`, `painel-html.mjs` e `painel-estilos.mjs` até ficar `Verde`.
- [x] **Tarefa 4 (Vermelho → Verde) — `syntax-check`, Mapa Físico (`docs/arquitetura.md §5`) e Sincronia SemVer `v4.32.0` (`D74`):** Atualizar `lefthook.yml`, `.github/workflows/ci.yml`, `docs/arquitetura.md` (§5), `package.json`, `template/constitution.md`, `template/AGENTS.md`, `AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D74`), `README.md` e `CHANGELOG.md`; validar com `npm test`, `openspec validate` e prova de runtime local.

## Roteiro de Validação Prática

1. Reinicie `npm run painel` (ou dois cliques em `abrir-painel.bat`) e abra a aba **Métricas Git & Código**.
2. Observe o novo gráfico **Evolução de Linhas (Trade)** subindo em verde nos commits positivos e descendo em vermelho nos commits de redução líquida, e navegue pelas páginas do histórico completo desde o 1º commit.
3. Selecione um autor na caixa **Filtrar por autor** no topo da aba e verifique que Commits, Movimentação histórica, Gráfico Trade, Hotspots e Histórico de Commits atualizam para aquele autor.
4. Role até **Commits Recentes** e navegue pelas páginas de **20 em 20** (`Anterior` / `Próxima`) até o início do repositório.

## Notas de Sessão

- **Decisão arquitetural (Catraca Anti-Monólito):** extração da aba Git para `template/scripts/lib/painel-script-git.mjs`, mantendo todos os scripts confortavelmente abaixo de 350 linhas úteis.
- **Próximo passo:** Fatia 46 aprovada no Gate 2 pelo humano; arquivar OpenSpec, commitar e enviar para o remoto.
