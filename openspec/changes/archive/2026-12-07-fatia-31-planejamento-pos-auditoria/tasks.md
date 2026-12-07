# Tarefas — `fatia-31-planejamento-pos-auditoria`

- [x] 1. [Vermelho] Criar `tests/planejar-auditoria-skill.test.mjs` especificando estrutura, congelamento, leitura de `docs/relatorios/`, subagente *read-only*, 2 trilhos, encadeamento em `vistoria-ui`/`auditoria-produto`, Guia Vivo, CI e SemVer `4.17.0` (`D59`), e comprovar falha inicial com `node --test`.
- [x] 2. [Verde] Criar `template/.agents/skills/planejar-auditoria/SKILL.md` com comandos `/planejar-auditoria` e `/absorver-auditoria`, fluxo em 4 passos (Descoberta → Subagente *Read-Only* → Consolidação em 2 Trilhos + `grill-me` → Gravação Controlada).
- [x] 3. [Verde] Atualizar ponteiros de encadeamento em `template/.agents/skills/vistoria-ui/SKILL.md` e `template/.agents/skills/auditoria-produto/SKILL.md`.
- [x] 4. [Verde] Atualizar `template/docs/guia-skills-e-documentos.md` (Cola Rápida, Mermaid, Catálogo e Mapa), `template/AGENTS.md` (mantendo `<= 130` linhas), `AGENTS.md` (raiz) e `template/README.md.jinja`.
- [x] 5. [Verde] Sincronizar SemVer `4.17.0` (`package.json`, `template/constitution.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `README.md`, `00_INDICE_E_DECISOES.md` `D59`, `CHANGELOG.md`), adicionar checagem no job Copier de `.github/workflows/ci.yml` e flexibilizar asserção `4.16.0` em `tests/painel-projeto.test.mjs`.
- [x] 6. [Refatorar & Validar] Executar `npm test`, `node template/scripts/verificar-governanca.mjs`, `npx --yes @fission-ai/openspec validate --all --no-interactive` e `uvx copier copy` (quando disponível) para validar tudo verde antes do Gate 2.

## Roteiro de Validação Prática
- Executar `node --test tests/planejar-auditoria-skill.test.mjs tests/guia-skills-e-documentos.test.mjs` e `npm test` no terminal e confirmar saída 100% verde.
- Conferir em `template/docs/guia-skills-e-documentos.md` que a nova skill `/planejar-auditoria` aparece no fluxograma Mermaid, na Cola Rápida e no catálogo.

## Notas de Sessão
- Aguardando aprovação humana no Gate 1 antes de iniciar o passo 1 (Test-First).
