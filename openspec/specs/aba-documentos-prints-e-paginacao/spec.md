# aba-documentos-prints-e-paginacao Specification

## Purpose

TBD - created by archiving change fatia-45-aba-documentos-prints-e-paginacao. Update Purpose after archive.

## Requirements

### Requirement: Indexação e leitura segura de documentos e prints com whitelist fechada
O módulo `template/scripts/lib/documentos-projeto.mjs` SHALL listar apenas documentos `.md` dentro da whitelist (`docs/`, `openspec/`, `README.md`, `CHANGELOG.md`, `AGENTS.md`, `constitution.md`) e imagens (`.png`, `.jpg`, `.jpeg`, `.webp`) exclusivamente dentro de `docs/relatorios/`, bloqueando qualquer leitura fora da whitelist ou com path traversal (`..`).

#### Scenario: Listagem agrupada e leitura segura de documento e print
- **GIVEN** um repositório contendo `docs/arquitetura.md`, `docs/entregas/fatia-01-base.md`, `docs/relatorios/entregas/fatia-01/prints/tela.png` e `.env`
- **WHEN** `listarDocumentosEPrints(dir)`, `lerDocumentoSeguro(dir, 'docs/arquitetura.md')` e `lerImagemSegura(dir, 'docs/relatorios/entregas/fatia-01/prints/tela.png')` são executados
- **THEN** o índice inclui os documentos agrupados e o print, ambos retornam conteúdo válido, e `.env` nunca aparece no índice nem pode ser lido via `lerDocumentoSeguro(dir, '.env')` ou `lerDocumentoSeguro(dir, '../.env')` (retornando `null`).

### Requirement: Endpoints `/api/documentos`, `/api/documento` e `/api/imagem` no servidor do painel
O servidor `template/scripts/painel-projeto.mjs` SHALL expor `GET /api/documentos`, `GET /api/documento?caminho=...` e `GET /api/imagem?caminho=...`, retornando HTTP 200 para recursos whitelistados e HTTP 400 para qualquer caminho inválido ou fora da whitelist.

#### Scenario: Consulta HTTP de documento válido, imagem válida e tentativa de path traversal
- **GIVEN** o servidor `painel-projeto.mjs` rodando sobre um repositório com `docs/arquitetura.md` e um PNG em `docs/relatorios/entregas/demo/prints/print.png`
- **WHEN** o cliente requisita `GET /api/documentos`, `GET /api/documento?caminho=docs/arquitetura.md`, `GET /api/imagem?caminho=docs/relatorios/entregas/demo/prints/print.png` e `GET /api/documento?caminho=../../.env`
- **THEN** os 3 primeiros retornam HTTP 200 (`Content-Type: image/png` na imagem) e o 4º retorna HTTP 400.

### Requirement: 3ª Aba `Documentos & Prints` e Paginador de 10 itens no Mapa de Fatias
A interface modular do painel (`painel-html.mjs`, `painel-estilos.mjs`, `painel-script.mjs` e `painel-script-docs.mjs`, todos `<= 350` linhas úteis) SHALL oferecer a 3ª aba `Documentos & Prints` (com busca, leitor de documentos e galeria clicável de prints com modal) e SHALL paginar o Mapa de Fatias de 10 em 10 itens com botões `Anterior` / `Próxima`.

#### Scenario: HTML servido contém 3ª aba, galeria de prints e paginador de 10 itens
- **GIVEN** `renderizarHtmlPainel()` executado na versão `4.31.0`
- **WHEN** o HTML final é inspecionado
- **THEN** contém a aba `Documentos & Prints`, chamadas a `/api/documentos`, `/api/documento` e `/api/imagem`, e lógica de paginação com 10 itens por página (`ITENS_POR_PAGINA = 10`, botões `Anterior` e `Próxima`).
