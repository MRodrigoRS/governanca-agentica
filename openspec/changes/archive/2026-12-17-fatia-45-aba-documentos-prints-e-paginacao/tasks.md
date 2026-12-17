# Tarefas — Fatia 45: Aba Documentos & Prints e Paginação no Mapa de Fatias

- [x] **Tarefa 1 (Vermelho → Verde) — Módulo `documentos-projeto.mjs`:** Criar `tests/painel-documentos-e-paginacao.test.mjs` com testes falhando (`Vermelho`) para `listarDocumentosEPrints`, `lerDocumentoSeguro` e `lerImagemSegura` (agrupamento Essenciais/Entregas/Conhecimento/Governança, listagem de prints em `docs/relatorios/` e bloqueio estrito de `.env` e `../`). Implementar `template/scripts/lib/documentos-projeto.mjs` até ficar `Verde`.
- [x] **Tarefa 2 (Vermelho → Verde) — Rotas `/api/documentos`, `/api/documento` e `/api/imagem`:** Adicionar testes (`Vermelho`) em `tests/painel-documentos-e-paginacao.test.mjs` validando HTTP 200 para índice, documento `.md` e imagem PNG (`Content-Type: image/png`), e HTTP 400 para path traversal `../../.env`. Atualizar `template/scripts/painel-projeto.mjs` até ficar `Verde`.
- [x] **Tarefa 3 (Vermelho → Verde) — 3ª Aba `Documentos & Prints` + Paginador de 10 em 10 no Mapa de Fatias:** Adicionar testes (`Vermelho`) validando `Documentos & Prints`, `/api/documentos`, `/api/imagem`, `ITENS_POR_PAGINA = 10`, botões `Anterior`/`Próxima` e limite ≤ 350 linhas úteis em todos os módulos do painel. Criar `template/scripts/lib/painel-script-docs.mjs` e atualizar `painel-html.mjs`, `painel-estilos.mjs` e `painel-script.mjs` até ficar `Verde`.
- [x] **Tarefa 4 (Vermelho → Verde) — `syntax-check`, Mapa Físico (`docs/arquitetura.md §5`), SemVer `v4.31.0` (`D73`) e Prova de Runtime:** Atualizar `lefthook.yml`, `.github/workflows/ci.yml`, `docs/arquitetura.md` (§5), `package.json`, `template/constitution.md`, `template/AGENTS.md`, `AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D73`), `README.md` e `CHANGELOG.md`; validar com `npm test`, `openspec validate`, `verificar-governanca.mjs` e prova visual/HTTP local.

## Roteiro de Validação Prática

1. Execute `npm run painel` (ou dois cliques em `abrir-painel.bat`).
2. Na aba **Governança & Fatias**, role até o **Mapa de Fatias** e confirme que exibe **10 itens por página** com `Mostrando 1–10 de ...` e botões `Anterior` / `Próxima`.
3. Clique na nova aba **Documentos & Prints**, filtre por nome (ex.: `arquitetura` ou `fatia-44`), abra um documento para leitura e clique em um print na galeria para ampliá-lo no modal (fechando com `Escape`).

## Notas de Sessão

- **Decisão arquitetural (Catraca Anti-Monólito):** script cliente da 3ª aba nasce isolado em `template/scripts/lib/painel-script-docs.mjs` para manter todos os arquivos abaixo de 350 linhas úteis.
- **Próximo passo:** Aguardar aprovação humana do Gate 1 (`plano-fatia-45.md`) para iniciar a Tarefa 1 (Test-First).
