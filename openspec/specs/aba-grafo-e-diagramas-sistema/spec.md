# aba-grafo-e-diagramas-sistema Specification

## Purpose

TBD - created by archiving change fatia-50-aba-grafo-e-diagramas-sistema. Update Purpose after archive.

## Requirements

### Requirement: Extração Determinística de Imports e Métricas do Grafo
O sistema MUST gerar de forma determinística, em Node.js ESM nativo zero-dependências, o grafo de imports relativos de arquivos JS/TS e Python dentro de `cwd`, agrupando por módulos/pastas e calculando hubs, órfãos e dependências circulares.

#### Scenario: Resolução de imports JS/TS e Python com agrupamento por módulos
- **GIVEN** um repositório temporário contendo arquivos `.mjs`/`.ts`/`.py` com imports relativos e um import externo de biblioteca
- **WHEN** `coletarGrafoSistema(cwd)` for executado
- **THEN** o grafo inclui apenas arestas relativas resolvidas dentro de `cwd`, ignora `node_modules`/`.git`/`dist`/`build` e pacotes externos, e produz nós/arestas tanto por arquivo quanto agrupados por módulo/pasta

#### Scenario: Detecção de hubs, órfãos e dependências circulares
- **GIVEN** um repositório onde o módulo `core.mjs` é importado por vários arquivos, `solto.mjs` não é importado por ninguém, e `a.mjs` ↔ `b.mjs` formam um ciclo
- **WHEN** `coletarGrafoSistema(cwd)` for executado
- **THEN** `core.mjs` é marcado com `ehHub: true` e `inDegree >= 2`, `solto.mjs` é marcado com `ehOrfao: true` (`inDegree === 0`), e `a.mjs` e `b.mjs` aparecem com `emCiclo: true` na lista `ciclos`

#### Scenario: Cache leve por assinatura de mtime
- **GIVEN** uma chamada prévia a `coletarGrafoSistema(cwd)` sem alterações em disco
- **WHEN** `coletarGrafoSistema(cwd)` for chamado novamente
- **THEN** retorna a mesma `assinatura` e reaproveita o resultado cacheado; após modificar um arquivo em disco, a assinatura muda e o grafo é recalculado

### Requirement: Extração Offline de Diagramas Mermaid Documentados
O sistema MUST extrair blocos `mermaid` de `docs/arquitetura.md` e `docs/conhecimento/INDICE.md` (com fallback para `template/docs/conhecimento/INDICE.md` quando ausente na matriz), fornecendo código bruto e preview estruturado para renderização SVG offline.

#### Scenario: Extração de flowchart e erDiagram com comentários ignorados
- **GIVEN** um arquivo `docs/arquitetura.md` contendo blocos `flowchart TD` e `erDiagram` e um `INDICE.md` com comentário `%%`
- **WHEN** `coletarGrafoSistema(cwd)` for executado
- **THEN** `diagramas` contém todos os blocos extraídos com título da seção, caminho relativo, `tipo`, `codigo` bruto e `preview.suportado: true` contendo nós/arestas/entidades sem comentários `%%`

### Requirement: Rota HTTP `GET /api/grafo` sob Demanda
O servidor do Painel Vivo MUST expor `GET /api/grafo` (com suporte opcional a `?apenasAssinatura=1`) e a 5ª aba **`Mapa & Grafo`** sem acionar varredura de código em segundo plano quando outra aba estiver ativa.

#### Scenario: Consulta à rota `/api/grafo` e assinatura leve
- **GIVEN** o servidor do painel iniciado contra um diretório de projeto
- **WHEN** o cliente requisitar `GET /api/grafo` e `GET /api/grafo?apenasAssinatura=1`
- **THEN** ambas respondem HTTP `200` com JSON válido contendo `assinatura`, sendo que `?apenasAssinatura=1` retorna apenas o resumo de assinatura sem listas completas de nós/arestas

### Requirement: Aba Interativa `Mapa & Grafo` e Catraca Anti-Monólito
O Painel Vivo MUST renderizar a 5ª aba `Mapa & Grafo` com alternância Módulos vs. Arquivos, busca/filtro, pan/zoom SVG, painel lateral de conexões do nó e sub-visão Diagramas do Sistema com botão *Copiar Mermaid*, mantendo todos os módulos `<= 350` linhas úteis.

#### Scenario: HTML contém a 5ª aba, controles e módulos dentro do teto
- **GIVEN** o HTML retornado por `GET /`
- **WHEN** inspecionado pelo teste automatizado
- **THEN** contém `data-aba="grafo"`, `Mapa & Grafo`, o script da aba com alternância Módulos/Arquivos, painel lateral, sub-visão Diagramas e botão *Copiar Mermaid*, e todos os módulos JS tocados respeitam `<= 350` linhas úteis
