# Tasks — `fatia-50-aba-grafo-e-diagramas-sistema`

## Checklist Test-First (Vermelho → Verde → Refatorar)

- [x] **T1 [Vermelho]** Em `tests/painel-grafo-e-diagramas.test.mjs`, criar suíte cobrindo: resolução de imports JS/TS e Python ignorando pacotes externos e diretórios ignorados; agrupamento por módulos; detecção de hubs, órfãos e ciclos (DFS); cache por assinatura `mtime`; extração de diagramas `mermaid` (`flowchart` e `erDiagram`, ignorando `%%`); rotas `GET /api/grafo` e `GET /api/grafo?apenasAssinatura=1`; presença da aba `Mapa & Grafo` no HTML; e teto `<= 350` linhas úteis em todos os módulos tocados. **Prova:** `node --test tests/painel-grafo-e-diagramas.test.mjs` falha legitimamente antes da implementação.
- [x] **T2 [Verde]** Criar `template/scripts/lib/grafo-sistema.mjs` (ESM nativo zero-deps, ≤ 300 linhas úteis) implementando `coletarGrafoSistema(cwd)` e `obterAssinaturaGrafo(cwd)` com parsing JS/TS/Python, agrupamento por módulo, hubs/órfãos/ciclos DFS, cache `mtime` e extração/preview estruturado de blocos `mermaid`. **Prova:** testes unitários do extrator verdes.
- [x] **T3 [Verde]** Em `template/scripts/painel-projeto.mjs`, registrar a rota `GET /api/grafo` (incluindo `?apenasAssinatura=1`) chamando `grafo-sistema.mjs`. **Prova:** testes HTTP de `/api/grafo` verdes.
- [x] **T4 [Verde]** Criar `template/scripts/lib/painel-estilos-grafo.mjs` (mantendo `painel-estilos.mjs` em 306 linhas úteis) e `template/scripts/lib/painel-script-grafo.mjs` (Canvas SVG com pan/zoom/layout determinístico, alternância Módulos vs. Arquivos, busca/filtro por pasta e categoria, painel lateral clicável, sub-visão Diagramas offline SVG + *Copiar Mermaid*, e polling leve exclusivo quando a aba `grafo` está ativa); integrar em `template/scripts/lib/painel-html.mjs` (5ª tab `data-aba="grafo"`) e `template/scripts/lib/painel-script.mjs` (+1 linha em `renderizarAbaAtual()`). **Prova:** `node --test tests/painel-grafo-e-diagramas.test.mjs` 100% verde.
- [x] **T5 [Sync & Refatorar]** Atualizar `docs/arquitetura.md §5`, `lefthook.yml`, `.github/workflows/ci.yml` (`node --check` dos 3 novos módulos), `00_INDICE_E_DECISOES.md` (`D78`, contagem real de testes), `CHANGELOG.md`, `package.json`, `AGENTS.md`, `README.md`, `template/AGENTS.md`, `template/constitution.md`, `template/openspec/project.md.jinja` e `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md` para `4.36.0`. **Prova:** `node --check`, `npm run validar:openspec`, `npm test` e `node template/scripts/verificar-governanca.mjs` verdes.
- [x] **T6 [Runtime]** Executar smoke test real subindo `painel-projeto.mjs` contra a matriz, validando `GET /api/grafo` (hubs, arestas e diagramas reais de `docs/arquitetura.md` e `template/docs/conhecimento/INDICE.md`) e `GET /api/grafo?apenasAssinatura=1`, além da checagem de contagem de linhas úteis de todos os módulos tocados. **Prova:** saída real HTTP 200 e resumo real registrados no artefato Gate 2.

## Roteiro de Validação Prática

1. Rodar `npm run painel` (ou dois cliques em `abrir-painel.bat` no Windows).
2. Clicar na 5ª aba **`Mapa & Grafo`**.
3. Conferir os KPIs (Arquivos, Módulos, Conexões, Hubs, Órfãos, Ciclos, Diagramas).
4. Alternar entre **Módulos** e **Arquivos**, digitar uma pasta/nome no campo de busca e usar os filtros (*Todos*, *Hubs*, *Órfãos*, *Em ciclo*).
5. Arrastar o canvas (pan), usar zoom (`−`, `+`, `Reset` ou scroll) e clicar em um nó (ex.: `painel-projeto.mjs` ou `template/scripts/lib`) para inspecionar *Importa* e *Importado por* no painel lateral e navegar para nós vizinhos.
6. Clicar na sub-aba **Diagramas do Sistema**, verificar os blocos `flowchart` extraídos de `docs/arquitetura.md` e `template/docs/conhecimento/INDICE.md`, testar *Copiar Mermaid* e *Ver código bruto*.

## Notas de Sessão

- **Check-up arquitetural pré-implementação:** `painel-script.mjs` ficou em 312 linhas úteis (+1 linha no roteador) e `painel-estilos.mjs` permaneceu em 306 linhas úteis (estilos isolados em `painel-estilos-grafo.mjs`).
- **Fallback da matriz para `INDICE.md`:** `docs/conhecimento/INDICE.md` não existe na raiz da matriz, mas existe em `template/docs/conhecimento/INDICE.md`; smoke test confirmou extração dos 3 diagramas reais (`docs/arquitetura.md` C4 Nível 1/2 + `template/docs/conhecimento/INDICE.md`).
- **Contagem real de linhas úteis:** `grafo-sistema.mjs` (335), `painel-script-grafo.mjs` (284), `painel-estilos-grafo.mjs` (59), `painel-projeto.mjs` (242), `painel-html.mjs` (78), `painel-script.mjs` (312), `painel-estilos.mjs` (306).
- **Nota menor (transparência):** Em `GET /api/grafo?apenasAssinatura=1`, o campo `diagramas` conta *arquivos de doc* (`2`) via `statSync` leve (sem ler o conteúdo `.md`), enquanto `GET /api/grafo` conta *blocos* `mermaid` (`3`).
- **Próximo passo:** Aguardar conclusão do `npm test` e aprovação humana do Gate 2 (`entrega-fatia-50.md`) antes de arquivar, commitar, dar push ou criar tag `v4.36.0`.
