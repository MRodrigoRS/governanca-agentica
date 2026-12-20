# Proposal — `fatia-50-aba-grafo-e-diagramas-sistema`

## Por que

O Painel Vivo já exibe governança/fatias, documentos/prints, skills e métricas Git em tempo real, mas ainda não oferece uma visão estrutural da arquitetura real do projeto. Os desenvolvedores e mantenedores precisam enxergar acoplamentos, hubs, arquivos órfãos e dependências circulares diretamente do código, além de consultar rapidamente os diagramas `mermaid` já versionados em `docs/arquitetura.md` e `docs/conhecimento/INDICE.md` — tudo de forma determinística, local, offline e com zero consumo de tokens de IA.

## O que muda

- **Extrator determinístico `template/scripts/lib/grafo-sistema.mjs` (ESM nativo zero-deps, ≤ 300 linhas úteis):**
  - Varre arquivos JS/TS (`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.jsx`) e Python (`.py`) ignorando `node_modules`, `.git`, `dist`, `build`, `coverage`, `.next`, `.venv`, `__pycache__`, `target` e `.godot`.
  - Resolve imports relativos reais (incluindo extensões implícitas, `index.*` e `__init__.py`), gera nós e arestas direcionadas, e monta o agrupamento por **módulos/pastas**.
  - Calcula `inDegree`/`outDegree`, identifica **hubs** (maior `inDegree`), **órfãos** (`inDegree === 0`) e **dependências circulares** (DFS 3 cores com arestas/ciclos normalizados).
  - Mantém cache leve em memória por `cwd` com assinatura de `mtimeMs`/`size`/lista de arquivos para evitar re-leitura desnecessária.
  - Extrai os blocos `mermaid` de `docs/arquitetura.md`, `docs/conhecimento/INDICE.md` (com fallback para `template/docs/conhecimento/INDICE.md` quando ausente na matriz), capturando título da seção, tipo, código bruto e estrutura parseada para renderização offline em SVG.
- **Rota `GET /api/grafo` em `template/scripts/painel-projeto.mjs`:**
  - Retorna o payload completo do grafo + diagramas com cache por assinatura `mtime`, suportando `?apenasAssinatura=1` para checagem leve quando a aba está aberta.
- **UI interativa modular (`template/scripts/lib/painel-script-grafo.mjs` + `template/scripts/lib/painel-estilos-grafo.mjs`):**
  - 5ª aba **`Mapa & Grafo`** no Painel Vivo (`painel-html.mjs`), com roteamento mínimo (+1 linha) em `painel-script.mjs` (mantendo `painel-estilos.mjs` intacto em 306 linhas úteis).
  - Sub-visão **Grafo do Sistema**: KPIs compactos, alternância **Módulos vs. Arquivos**, busca/filtro por pasta e categoria (*Todos*, *Hubs*, *Órfãos*, *Em ciclo*), canvas SVG interativo com pan/zoom, destaque de vizinhos e painel lateral clicável (*Importa* / *Importado por* / alerta de ciclo).
  - Sub-visão **Diagramas do Sistema**: renderização visual offline em SVG para `flowchart`/`graph` e `erDiagram` básicos (com preview estruturado para tipos não-suportados), botão *Copiar Mermaid* e modal de código bruto reutilizando `#modal-etapa`.
- **Qualidade, documentação e release `v4.36.0` (`D78`):**
  - Suíte Test-First em `tests/painel-grafo-e-diagramas.test.mjs`.
  - Sincronia em `docs/arquitetura.md §5`, `lefthook.yml`, `.github/workflows/ci.yml`, `00_INDICE_E_DECISOES.md` (`D78`), `CHANGELOG.md` e arquivos de versão para `4.36.0`.

## Fica de Fora

- Uso de LLM ou consumo de tokens para gerar/explicar grafos ou diagramas.
- Dependências npm externas (D3, Cytoscape, Mermaid CDN obrigatória ou qualquer pacote fora de Node.js nativo).
- Varredura de código em segundo plano quando outra aba do painel estiver ativa.
- Edição de arquivos, refatoração automática de ciclos ou escrita em disco pelo painel (estritamente somente-leitura).
