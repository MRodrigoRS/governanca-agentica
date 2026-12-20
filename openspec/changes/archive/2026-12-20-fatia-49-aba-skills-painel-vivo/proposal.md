# Proposal — Fatia 49: Aba `Skills` no Painel Vivo

## Por que

Os projetos governados (e a própria matriz `governanca-agentica`) passaram a conviver com três origens distintas de skills em `.agents/skills/` (e `template/.agents/skills/` na matriz): **nativas da governança**, **OpenSpec (`/openspec-*`)** e **externas instaladas via `skills.sh`** (rastreadas por `skills-lock.json`, Fatias 47–48). Hoje, o mantenedor não tem uma forma visual rápida no Painel Vivo de conferir quais skills estão ativas, distinguir sua origem, auditar se alguma skill externa está sem `skills-lock.json` nem ler/copiar o conteúdo de cada `SKILL.md` sem abrir arquivos manualmente no editor.

## O que muda

- **Novo coletor puro ESM (`template/scripts/lib/skills-projeto.mjs`, ≤ 220 linhas úteis):**
  - Exporta `SKILLS_NATIVAS_GOVERNANCA` a partir de `template/scripts/lib/sensores-maturidade.mjs` (fonte única, sem duplicar a lista de 20 skills nativas).
  - Varre `.agents/skills/` (e `template/.agents/skills/` quando existir, cobrindo o dogfooding da matriz sem duplicar slugs).
  - Faz parse leve e determinístico do frontmatter YAML (`name`, `description`, `disable-model-invocation`) sem dependências npm externas.
  - Classifica cada skill em `nativa`, `openspec` ou `externa`.
  - Lê `skills-lock.json` na raiz (quando existir), aceitando o formato canônico `skills` (mapa por nome ou lista) e anexando `source`, `commit` e `computedHash` (quando disponíveis). Sinaliza explicitamente skills externas sem entrada correspondente no lockfile (`semLockfile: true`).
  - Expõe `listarSkillsProjeto(cwd)` e `lerSkillSegura(cwd, nome)` com whitelist fechada baseada no índice real (bloqueio anti-path-traversal e `.env*`).
- **Novas rotas somente-leitura em `template/scripts/painel-projeto.mjs`:**
  - `GET /api/skills` — retorna resumo (KPIs: `total`, `nativas`, `openspec`, `externas`, `semLockfile`, `possuiLockfile`) e lista ordenada de skills.
  - `GET /api/skill?nome=<slug>` — retorna metadados + conteúdo bruto do `SKILL.md` validado pela whitelist; responde HTTP 400 se `nome` for inválido/fora da whitelist.
- **Nova 4ª aba `Skills` no Painel Vivo (`template/scripts/lib/painel-script-skills.mjs` + ajustes cirúrgicos em `painel-html.mjs`, `painel-estilos.mjs` e `painel-script.mjs`):**
  - KPIs compactos (Total, Nativas, OpenSpec, Externas), alerta visual de skills externas sem `skills-lock.json`, combobox de filtro por grupo, busca rápida por nome/descrição e cards clicáveis abrindo o `SKILL.md` na modal compartilhada `#modal-etapa` com botão *Copiar texto* e fechamento via `Escape`/clique fora.
  - Todos os scripts permanecem `<= 350` linhas úteis (Catraca Anti-Monólito — Artigo 14).
- **Testes, Sincronia Documental e SemVer (`v4.35.0` / `D77`):**
  - Nova suíte Test-First `tests/painel-aba-skills.test.mjs`.
  - Atualização de `docs/arquitetura.md` (§5 Mapa Físico), `lefthook.yml`, `.github/workflows/ci.yml` (`syntax-check`), `00_INDICE_E_DECISOES.md` (`D77`), `CHANGELOG.md`, `README.md`, `AGENTS.md`, `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja` e `catalogo-stacks.md`.

## Fica de Fora

- Instalar, atualizar, remover ou editar skills pelo Painel Vivo (o painel permanece estritamente somente-leitura).
- Chamadas de rede para `skills.sh`, GitHub ou npm.
- Dependências externas npm (como parsers YAML ou libs de UI).
- Alteração de lógica de validação de `verificar-governanca.mjs` ou `sensores-maturidade.mjs` (apenas o `export` da constante `SKILLS_NATIVAS_GOVERNANCA` para reúso).
- Implementação da aba `Mapa & Grafo` (escopo exclusivo da `fatia-50-aba-grafo-e-diagramas-sistema`).
