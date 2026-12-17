# metricas-git-trade-autor-e-paginacao Specification

## Purpose

TBD - created by archiving change fatia-46-metricas-git-trade-autor-e-paginacao. Update Purpose after archive.

## Requirements

### Requirement: Histórico completo, série trade acumulada e filtro por autor em `metricas-git.mjs`
O módulo `template/scripts/lib/metricas-git.mjs` SHALL coletar o histórico completo de commits desde o início (sem truncar em 20 commits), calcular a série cronológica `evolucaoTrade` (com `aberto`, `fechado` e `delta` por commit), listar todos os `autores` do repositório e permitir filtrar métricas de histórico por `{ autor }`.

#### Scenario: Repositório com múltiplos autores e commits de adição e redução líquida
- **GIVEN** um repositório Git com 25 commits de dois autores (`Alice` e `Bob`), incluindo um commit que remove mais linhas do que adiciona (`delta < 0`)
- **WHEN** `coletarMetricasProjeto(dir)` e `coletarMetricasProjeto(dir, { autor: 'Alice' })` são executados
- **THEN** a chamada geral retorna todos os 25 commits em `commitsRecentes`, `autores` contendo `Alice` e `Bob`, e `evolucaoTrade` com 25 pontos cronológicos refletindo subidas (`delta >= 0`) e quedas (`delta < 0`); a chamada filtrada por `Alice` retorna apenas os commits, adições/remoções, `evolucaoTrade` e `hotspots` de `Alice`, mantendo a lista completa de `autores`.

### Requirement: Suporte a `?autor=` em `GET /api/metricas`
O servidor `template/scripts/painel-projeto.mjs` SHALL aceitar o parâmetro de query `autor` em `GET /api/metricas?autor=<nome>` e retornar as métricas filtradas para aquele autor.

#### Scenario: Consulta HTTP filtrada por autor
- **GIVEN** o servidor `painel-projeto.mjs` ativo em um repositório com commits de `Alice` e `Bob`
- **WHEN** o cliente requisita `GET /api/metricas?autor=Alice`
- **THEN** a resposta HTTP 200 retorna `autorFiltrado: 'Alice'`, apenas os commits de `Alice` em `commitsRecentes` e `resumo.totalCommits` igual ao total de commits de `Alice`.

### Requirement: Gráfico SVG estilo trade paginado, combobox de autor e commits 20 em 20
A interface modular do painel (`painel-script-git.mjs`, `painel-script.mjs`, `painel-html.mjs`, `painel-estilos.mjs`, todos `<= 350` linhas úteis) SHALL exibir combobox `filtro-autor-git`, gráfico SVG estilo trade (segmentos verdes/vermelhos + paginação) e tabela completa de commits paginada de 20 em 20 (`COMMITS_POR_PAGINA = 20`).

#### Scenario: HTML gerado contém gráfico trade, filtro de autor e paginação de 20 commits
- **GIVEN** `renderizarHtmlPainel()` executado na versão `4.32.0`
- **WHEN** o HTML final é inspecionado
- **THEN** contém `filtro-autor-git`, `renderizarGraficoTrade`, `COMMITS_POR_PAGINA = 20`, paginação do gráfico (`btn-trade-ant` / `btn-trade-prox`) e paginação da tabela de commits (`btn-commits-ant` / `btn-commits-prox`), com todos os módulos do painel abaixo de 350 linhas úteis.
