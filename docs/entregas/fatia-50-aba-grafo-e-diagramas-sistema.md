# Entrega — Fatia 50: Aba `Mapa & Grafo` no Painel Vivo (`v4.36.0` / `D78`)

## O que mudou na prática

O Painel Vivo ganhou a aba **`Mapa & Grafo`** (posicionada como 4ª aba, antes de `Métricas Git & Código`), 100% determinística, offline, zero dependências externas e zero consumo de tokens de IA. Ela entrega duas visões complementares do projeto:

1. **Grafo do Sistema:** analisa os imports relativos reais em JS/TS (`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.jsx`) e Python (`.py`), agrupando por **Módulos (pastas)** ou **Arquivos**, destacando **hubs**, **órfãos** e **dependências circulares** (via DFS 3 cores). As arestas curvas exibem pesos no modo Módulos, as pontas das setas param fora das bordas dos círculos e ficam em teal ao destacar um nó (tanto pelo clique no círculo quanto no rótulo). Em visões densas (> 28 arquivos), rótulos comuns aparecem ao passar o mouse ou filtrar, evitando sobreposição.
2. **Diagramas do Sistema:** extrai automaticamente os blocos `mermaid` já versionados em `docs/arquitetura.md` e `docs/conhecimento/INDICE.md` (com fallback para `template/docs/conhecimento/INDICE.md` na matriz), renderizando previews topológicos SVG offline (com suporte a `flowchart`/`graph` e `erDiagram`, curvas inferiores para saltos horizontais na mesma camada e scroll horizontal no mobile), além dos botões **Copiar Mermaid** e **Ver código** (modal compartilhada com `Escape`).

A varredura acontece sob demanda via `GET /api/grafo` (com cache leve por assinatura `mtime` e `?apenasAssinatura=1` para atualização automática apenas enquanto a aba estiver aberta). Também foi adicionada resposta `204` em `GET /favicon.ico` para eliminar ruído `404` no console e atualizada a referência de versão em `docs/arquitetura.md` para `v4.36.0`.

## Onde encontrar e como usar

- **Extrator determinístico:** `template/scripts/lib/grafo-sistema.mjs`
- **Rota HTTP sob demanda:** `GET /api/grafo` e `GET /api/grafo?apenasAssinatura=1` em `template/scripts/painel-projeto.mjs`
- **Interface e estilos modulares:** `template/scripts/lib/painel-script-grafo.mjs`, `template/scripts/lib/painel-script-diagramas.mjs` e `template/scripts/lib/painel-estilos-grafo.mjs` (mantendo `painel-estilos.mjs` intacto em 306 linhas úteis)
- **Testes automatizados:** `tests/painel-grafo-e-diagramas.test.mjs` (`294/294` na suíte completa)
- **Decisão registrada:** `D78` em `00_INDICE_E_DECISOES.md`

## Como testar na prática

1. Rode `npm run painel` (ou dê dois cliques em `abrir-painel.bat` no Windows).
2. Clique na aba **`Mapa & Grafo`**.
3. Na visão **Módulos**, confira os 3 módulos em triângulo aberto com as arestas curvas e pesos (`3`, `24`, `39`), e clique diretamente no rótulo `template/scripts/lib` para abrir o painel lateral (*Importa* / *Importado por*).
4. Alterne para **Arquivos**, digite `painel` na busca para ver os conexões filtradas e teste os filtros (*Todos*, *Hubs*, *Órfãos*, *Em ciclo*).
5. Clique na sub-aba **Diagramas do Sistema**, confira os fluxogramas C4 Nível 1/2 e o grafo de `INDICE.md`, clique em **Copiar Mermaid** e **Ver código** (feche com `Escape`).
