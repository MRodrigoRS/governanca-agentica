# Tarefas — Fatia 26 (`guia-skills-e-documentos`, `v4.12.0`)

## 1. Fase Vermelha (Test-First Obrigatório)

- [x] Criar `tests/guia-skills-e-documentos.test.mjs` validando: existência e 4 seções de `template/docs/guia-skills-e-documentos.md` (Cola Rápida, Fluxograma Mermaid, Catálogo das 16 skills por fase, Mapa de documentos/artefatos), **trava bidirecional automática** contra `template/.agents/skills/`, `template/.agents/rules/`, `template/docs/`, `template/openspec/` e raiz do template (zero órfãos e zero ponteiros mortos), ausência de `docs/guia-skills-e-documentos.md` em `_skip_if_exists` no `copier.yml`, ponteiros em `template/AGENTS.md` (`<= 130` linhas), `template/README.md.jinja`, `README.md`, `AGENTS.md` (raiz), checagem no `.github/workflows/ci.yml` e sincronia `v4.12.0`/`D54`.
- [x] Executar `node --test tests/guia-skills-e-documentos.test.mjs` e confirmar falha inicial (Vermelho).

## 2. Fase Verde

- [x] Criar `template/docs/guia-skills-e-documentos.md` cobrindo todas as 16 skills, 4 rules e documentos conforme `design.md`.
- [x] Registrar ponteiro para `docs/guia-skills-e-documentos.md` em `template/AGENTS.md` (`<= 130` linhas no bloco gerenciado), `template/README.md.jinja`, `README.md` e `AGENTS.md` (raiz).
- [x] Adicionar `test -f /tmp/teste-governanca/docs/guia-skills-e-documentos.md` no job Copier de `.github/workflows/ci.yml`.
- [x] Sincronizar `4.12.0` (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `README.md`, `CHANGELOG.md`, `00_INDICE_E_DECISOES.md` com `D54`).
- [x] Flexibilizar asserções literais `4.11.0`/`D53` em `tests/auditoria-produto-skill.test.mjs` (e eventuais regressões em `tests/template-docs.test.mjs`).

## 3. Verificação Final (Gate 2)

- [x] Executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro de Validação Prática

1. `node --test tests/guia-skills-e-documentos.test.mjs` 100% verde (4/4 pass).
2. `npm test` sem regressões (172/172 pass em 17 suítes, incluindo `tests/template-docs.test.mjs`).
3. Governança e OpenSpec com saída `0`; bloco gerenciado de `template/AGENTS.md` em 68 linhas (`<= 130`).

## Notas de Sessão

- **Estado Atual:** Implementação e suíte de 172 testes 100% verdes; aguardando aprovação humana do Gate 2 em `entrega-fatia-26.md`.
- **Próximo Passo:** Após aprovação no Gate 2, executar fechamento atômico (`openspec archive fatia-26-guia-skills-documentos-e-trava-cobertura -y` + `[x]` em `openspec/roadmap.md` + `git commit`).
