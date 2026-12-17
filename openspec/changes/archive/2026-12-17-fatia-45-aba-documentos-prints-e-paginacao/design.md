# Desenho Técnico — Fatia 45: Aba Documentos & Prints e Paginação (`Refatoração de UI`)

## Contratos, Dados e Schemas

### 1. Novo Módulo Puro `template/scripts/lib/documentos-projeto.mjs` (≤ 200 linhas, zero-deps)
- **Whitelist de documentos `.md`:**
  - Raiz: `README.md`, `CHANGELOG.md`, `AGENTS.md`, `constitution.md`, `00_INDICE_E_DECISOES.md`;
  - Diretórios recursivos: `docs/` (ignorando `docs/relatorios/**/prints/`) e `openspec/` (limitando `openspec/changes/archive/` para evitar centenas de históricos ruidosos; inclui `openspec/project.md`, `openspec/roadmap.md`, `openspec/radar-oportunidades.md`, `openspec/matriz-requisitos.md` e `openspec/specs/`).
- **Agrupamento:**
  - `Essenciais`: `docs/arquitetura.md`, `docs/particularidades.md`, `docs/runbook.md`, `docs/aprendizados.md`, `docs/preferencias.md`, `docs/catalogo-reuso.md`, `docs/guia-skills-e-documentos.md`, `README.md`, `CHANGELOG.md`;
  - `Entregas`: `docs/entregas/*.md` (ordenado do mais recente para o mais antigo);
  - `Conhecimento`: `docs/conhecimento/**/*.md`;
  - `Governança`: `AGENTS.md`, `constitution.md`, `00_INDICE_E_DECISOES.md`, `openspec/**/*.md`, `docs/relatorios/**/*.md`, `docs/adr/**/*.md`.
- **Whitelist de imagens (prints):** apenas arquivos `.png`, `.jpg`, `.jpeg`, `.webp` sob `docs/relatorios/` (até 10 MB por imagem).
- **Funções exportadas:**
  - `listarDocumentosEPrints(cwd)` → `{ documentos, prints }`
  - `lerDocumentoSeguro(cwd, caminhoRel)` → busca correspondência exata no conjunto retornado por `listarDocumentosEPrints(cwd)` e retorna `{ caminho, titulo, grupo, conteudo }` ou `null`.
  - `lerImagemSegura(cwd, caminhoRel)` → busca correspondência exata em `prints` e retorna `{ caminho, nome, mimeType, buffer }` ou `null`.

### 2. Rotas em `template/scripts/painel-projeto.mjs`
- `GET /api/documentos` → `200 JSON` com `{ documentos, prints }`.
- `GET /api/documento?caminho=...` → `200 JSON` ou `400` se não existir na whitelist.
- `GET /api/imagem?caminho=...` → `200` com `Content-Type: image/png|jpeg|webp` e `Cache-Control: no-store`, ou `400` se fora da whitelist.

---

## Interface e Estados Assíncronos

- **Paginador no Mapa de Fatias (`painel-script.mjs`):** constante `ITENS_POR_PAGINA = 10`, estado `paginaRoadmap = 1` (resetado para `1` ao clicar em qualquer filtro), barra compacta no rodapé da tabela com `Mostrando X–Y de Z` e botões `Anterior` / `Próxima` (desabilitados nos limites).
- **3ª Aba `Documentos & Prints` (`painel-script-docs.mjs` + `painel-html.mjs` + `painel-estilos.mjs`):**
  - Layout mestre-detalhe responsivo (sidebar `280px` à esquerda com input de busca + botões agrupados por categoria; painel leitor à direita com título, caminho mono, contagem de tokens e texto seguro via `escaparHtml`);
  - Seção **Prints de Entregas & Vistorias** logo abaixo (ou alternável por filtro) com grid de miniaturas `<img>` (`loading="lazy"`) que abrem em tamanho grande no modal `#modal-etapa` já existente (fechável com `Escape` ou clique fora);
  - Estados assíncronos: `loading`, `empty` (sem prints ou sem resultados na busca), `error` (erro inline) e `success`.
- **Catraca Anti-Monólito (≤ 350 linhas):** o script da 3ª aba nasce isolado em `template/scripts/lib/painel-script-docs.mjs`, mantendo `painel-script.mjs`, `painel-estilos.mjs`, `painel-html.mjs`, `painel-projeto.mjs` e `documentos-projeto.mjs` todos abaixo de 350 linhas úteis.

### Tabela de Paridade `Legado → Novo` (`Refatoração de UI`)

| Legado (`painel-html.mjs` v4.30.0) | Novo (`painel-html.mjs` v4.31.0) | Observação / Paridade |
|---|---|---|
| 2 abas (`Governança & Fatias` e `Métricas Git & Código`) | 3 abas (`Governança & Fatias`, `Documentos & Prints`, `Métricas Git & Código`) | Todas as funcionalidades das 2 abas existentes 100% preservadas |
| Mapa de Fatias listando todas as fatias numa tabela corrida | Mapa de Fatias paginado de **10 em 10** com `Mostrando X–Y de Z`, `Anterior` e `Próxima` | Elimina rolagem excessiva mantendo filtros `Todas/Ativas/Pendentes/Concluídas` |
| Modal `#modal-etapa` abrindo documentos das 6 etapas do pipeline | Reutilizado também como lightbox ampliado para os prints da aba `Documentos & Prints` | Mesmo atalho `Escape` e clique fora |
| *(Inexistente no legado)* | Aba `Documentos & Prints` com busca, leitor seguro de `.md` e galeria de prints em `docs/relatorios/` | Nova capacidade principal da Fatia 45 |

---

## Regras de Negócio e Segurança

- **Zero path traversal e zero vazamento de segredos:** `lerDocumentoSeguro` e `lerImagemSegura` validam por igualdade exata contra a lista gerada no servidor (nunca passam `caminho` do cliente direto para `readFileSync`), impossibilitando leitura de `.env*`, `../`, ou qualquer arquivo fora da whitelist.
- **Anti-XSS:** nomes de arquivos, grupos e conteúdos Markdown passam por `escaparHtml` antes de entrar no DOM; URLs de imagem usam `encodeURIComponent`.
- **Fontes consultadas:** arquitetura verificada fisicamente em `template/scripts/painel-projeto.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-estilos.mjs` e `template/scripts/lib/painel-script.mjs`.
