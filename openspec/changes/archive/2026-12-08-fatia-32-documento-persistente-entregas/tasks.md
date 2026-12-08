# Tarefas — `fatia-32-documento-persistente-entregas`

- [x] 1. [Vermelho] Criar `tests/documento-entregas.test.mjs` testando: (a) bloqueio determinístico quando `docs/entregas/` existe e `openspec/changes/archive/YYYY-MM-DD-fatia-XX-...` é staged/comitado sem `docs/entregas/fatia-XX-...md`, (b) bloqueio por cabeçalhos ausentes ou `< 8` linhas úteis, (c) aprovação quando o documento é válido, (d) compatibilidade quando `docs/entregas/` não existe, e (e) contratos documentais/Copier/SemVer `4.18.0` (`D60`). Executar e comprovar falha inicial.
- [x] 2. [Verde] Criar `template/docs/entregas/.gitkeep` e proteger `docs/entregas/*.md` em `_skip_if_exists` no `copier.yml`.
- [x] 3. [Verde] Implementar `template/scripts/lib/auditar-entregas.mjs` (`<= 350` linhas úteis) e integrá-lo em `template/scripts/verificar-governanca.mjs`.
- [x] 4. [Verde] Atualizar `template/constitution.md` (Artigo 8 §6), `template/.agents/skills/ciclo-especificacao/SKILL.md` (§1 `/fix` opcional e §6 Gate 2 obrigatório), `template/.agents/skills/revisar-fatia/SKILL.md`, `template/AGENTS.md` (`<= 130` linhas), `template/docs/guia-skills-e-documentos.md` (§4.3) e `template/README.md.jinja`.
- [x] 5. [Verde] Sincronizar SemVer `4.18.0` (`package.json`, `project.md.jinja`, `catalogo-stacks.md`, `README.md`, `00_INDICE_E_DECISOES.md` `D60`, `CHANGELOG.md`), `docs/arquitetura.md` (§5), `.github/workflows/ci.yml` (`node --check` + Copier) e flexibilizar `4.17.0` em `tests/planejar-auditoria-skill.test.mjs`.
- [x] 6. [Refatorar & Validar] Executar `npm test`, `node --check`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro de Validação Prática
- Executar `node --test tests/documento-entregas.test.mjs` e `npm test` e confirmar 100% de aprovação.
- Conferir em `template/scripts/lib/auditar-entregas.mjs` que o arquivo tem `<= 350` linhas úteis e bloqueia archive sem `docs/entregas/fatia-XX-<slug>.md`.

## Notas de Sessão
- Aguardando aprovação humana no Gate 1 antes de iniciar o passo 1 (Test-First).
