# Proposta — Fatia 45: Aba Documentos & Prints e Paginação no Mapa de Fatias

## Por que

O Painel Vivo da Governança já acompanha o delta ativo e as métricas Git em tempo real, mas hoje exige abrir manualmente na IDE os documentos vivos do projeto (`docs/arquitetura.md`, `docs/entregas/*.md`, `docs/aprendizados.md`, `docs/preferencias.md`, `docs/conhecimento/`, `CHANGELOG.md`) e os prints locais de entregas/vistorias (`docs/relatorios/**/prints/`). Além disso, em projetos maduros (como esta matriz com 46+ fatias), o **Mapa de Fatias** renderiza todas as linhas de uma só vez, gerando rolagem longa.

Adicionar a 3ª aba **`Documentos & Prints`** (com whitelist fechada somente-leitura e galeria com lightbox) e paginar o **Mapa de Fatias** de 10 em 10 itens torna o Painel Vivo um hub completo de consulta para o mantenedor, mantendo zero dependências externas e respeito estrito à Catraca Anti-Monólito (≤ 350 linhas úteis por módulo).

## O que muda

1. **Novo módulo puro `template/scripts/lib/documentos-projeto.mjs` (ESM zero-deps, ≤ 200 linhas):**
   - Lista documentos `.md` exclusivamente na whitelist fechada (`docs/`, `openspec/`, `README.md`, `CHANGELOG.md`, `AGENTS.md`, `constitution.md`) organizados em grupos (**Essenciais**, **Entregas**, **Conhecimento**, **Governança**) com contagem de linhas e tokens;
   - Lista imagens (`.png`, `.jpg`, `.jpeg`, `.webp`) exclusivamente sob `docs/relatorios/`;
   - Expõe `lerDocumentoSeguro` e `lerImagemSegura`, validando o caminho contra o índice real (bloqueando path traversal `..` e qualquer arquivo fora da whitelist, como `.env*`).
2. **Novas rotas seguras em `template/scripts/painel-projeto.mjs`:**
   - `GET /api/documentos` → retorna `{ documentos, prints }`;
   - `GET /api/documento?caminho=...` → retorna `{ caminho, titulo, conteudo }` (HTTP 400 se fora da whitelist);
   - `GET /api/imagem?caminho=...` → serve imagem binária com `Content-Type` correto (HTTP 400 se fora da whitelist).
3. **3ª Aba `Documentos & Prints` (`painel-script-docs.mjs` + `painel-html.mjs` + `painel-estilos.mjs`):**
   - Layout mestre-detalhe (lista lateral agrupada + busca rápida + leitor seguro com escape anti-XSS) e galeria de miniaturas dos prints abrindo no modal (`Escape` / clique fora).
4. **Paginador de 10 em 10 no Mapa de Fatias (`painel-script.mjs`):**
   - Renderiza 10 fatias por página com indicador `Mostrando X–Y de Z` e botões `Anterior` / `Próxima`, voltando à página 1 ao trocar de filtro.
5. **Test-First (`tests/painel-documentos-e-paginacao.test.mjs`), `syntax-check`, Mapa Físico (`docs/arquitetura.md §5`) e SemVer `v4.31.0` (`D73`).**

## Fica de Fora

- Escrita, edição ou remoção de documentos ou prints pelo painel (somente-leitura);
- Dependências externas npm (como `marked` ou `markdown-it`);
- Acesso a arquivos fora da whitelist fechada (como `src/`, `.env*` ou `.git/`).
