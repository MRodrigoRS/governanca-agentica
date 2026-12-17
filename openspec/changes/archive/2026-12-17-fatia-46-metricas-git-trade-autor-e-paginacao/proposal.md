# Proposta — Fatia 46: Métricas Git Estilo Trade, Filtro por Autor e Paginação Completa

## Por que

Hoje a aba **Métricas Git & Código** do Painel Vivo trunca o gráfico nos últimos 30 dias com barras lado a lado, corta a tabela de commits nos 20 mais recentes e não permite filtrar o histórico por autor. Em repositórios com dezenas ou centenas de commits e múltiplos contribuidores, o mantenedor perde visibilidade da trajetória completa de crescimento/enxugamento do código e da contribuição individual de cada autor.

Esta fatia transforma a aba **Métricas Git & Código** para exibir o histórico completo desde o 1º commit com **gráfico estilo ações/trade** (subindo em verde quando o commit soma linhas líquidas e descendo em vermelho quando reduz, com paginação), **filtro por autor** recalculando todas as métricas de histórico (KPIs de commits/movimentação, gráfico, Hotspots e tabela de commits) e **paginação de 20 em 20** exibindo todos os commits desde o início.

## O que muda

1. **Coletor `template/scripts/lib/metricas-git.mjs`:**
   - Remove o corte padrão de 500 commits (`limiteCommits = 0` lê todo o histórico desde o 1º commit) e remove o `.slice(0, 20)` de `commitsRecentes`;
   - Suporta parâmetro opcional `{ autor }` recalculando `totalCommits`, `adicoesTotais`, `remocoesTotais`, `serieTemporal`, `evolucaoTrade`, `hotspots` e `commitsRecentes` exclusivamente para o autor filtrado;
   - Retorna `autores: [{ nome, commits }]` (sempre listando todos os autores do repositório), `autorFiltrado` e `evolucaoTrade` (série cronológica commit a commit com `aberto`, `fechado`, `delta`, `adicoes`, `remocoes`).
2. **Suporte a `?autor=` em `template/scripts/painel-projeto.mjs`:**
   - `GET /api/metricas?autor=<nome>` repassa o filtro de autor para `coletarMetricasProjeto`.
3. **Novo módulo cliente `template/scripts/lib/painel-script-git.mjs` (≤ 250 linhas) + limpeza de `painel-script.mjs`:**
   - Combobox `<select id="filtro-autor-git">` no topo da aba **Métricas Git & Código**;
   - Gráfico SVG estilo **ações/trade** (segmentos e candles verdes `#45dfa4` quando sobe, vermelhos `#ff7d8a` quando desce, grade horizontal e tooltip por commit) com paginação de janela (`30` commits por página, começando pela janela mais recente);
   - Tabela de histórico completo de commits paginada de **20 em 20** (`COMMITS_POR_PAGINA = 20`, `Anterior` / `Próxima`).
4. **Suíte Test-First (`tests/painel-metricas-git-trade.test.mjs`), `syntax-check`, Mapa Físico (`docs/arquitetura.md §5`) e SemVer `v4.32.0` (`D74`).**

## Fica de Fora

- Bibliotecas externas de gráficos via npm (Chart.js, Lightweight Charts, D3);
- Execução de `git blame` arquivo por arquivo para filtrar o snapshot atual de linhas/tokens por autor (os KPIs do snapshot atual do repositório continuam globais e claramente rotulados);
- Qualquer mutação no repositório Git pelo painel.
