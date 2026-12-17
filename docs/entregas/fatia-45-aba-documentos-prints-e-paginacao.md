# Entrega — Fatia 45: Aba `Documentos & Prints` e Paginação no Mapa de Fatias (`v4.31.0`)

## O que mudou na prática

- **Nova 3ª Aba `Documentos & Prints` no Painel Vivo:** catálogo amplo em largura total com caixa de combinação (`<select>`) para filtrar por 5 tipos (**Essenciais** com `openspec/project.md` e `docs/arquitetura.md` no topo, **Entregas**, **Relatórios**, **Conhecimento** e **Governança**) + campo de busca rápida. Clicar em qualquer documento abre a leitura em modal (fechável com `Escape` ou clique fora) sem alterar a rolagem da tela.
- **Galeria Segura de Prints:** exibe miniaturas dos prints salvos sob `docs/relatorios/` (entregas, vistorias UI e auditorias) com ampliação em lightbox/modal, servidos via `GET /api/imagem?caminho=...` sob whitelist fechada.
- **Paginação de 10 em 10 no Mapa de Fatias:** o Mapa de Fatias na aba **Governança & Fatias** agora exibe 10 itens por página (`Mostrando X–Y de Z` + `Anterior` / `Próxima`), resetando para a página 1 ao alternar os filtros.
- **Segurança & Modularidade:** novo módulo puro `template/scripts/lib/documentos-projeto.mjs` e script isolado `template/scripts/lib/painel-script-docs.mjs` mantendo todos os arquivos abaixo de 350 linhas úteis e bloqueando HTTP 400 contra path traversal (`..`) e `.env*`.

## Onde encontrar e como usar

- **Abrir o painel:** execute `npm run painel` (ou dois cliques em `abrir-painel.bat` no Windows).
- **Módulos principais:** `template/scripts/lib/documentos-projeto.mjs`, `template/scripts/lib/painel-script-docs.mjs`, `template/scripts/painel-projeto.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-estilos.mjs` e `template/scripts/lib/painel-script.mjs`.

## Como testar na prática

1. Execute `npm run painel` (ou `abrir-painel.bat`).
2. Na aba **Governança & Fatias**, confira o **Mapa de Fatias** paginado de 10 em 10 (`Anterior` / `Próxima`).
3. Clique em **Documentos & Prints**, use a caixa de combinação para filtrar por **Essenciais**, **Entregas** ou **Relatórios**, abra um documento na modal (fechando com `Escape`) e clique em um print na galeria para ampliá-lo.
