# Tarefas — Fatia 29: Feedback Empírico Automático para a Governança

## Checklist Test-First
- [x] **Vermelho:** Criar `tests/feedback-governanca.test.mjs` validando: (1) regra condicional de feedback empírico sem interrupção no Gate 2 (`ciclo-especificacao/SKILL.md` e `constitution.md`), (2) estrutura do relatório em `docs/relatorios/feedback-governanca/` (versão/perfil, problema, contorno local e sugestão para matriz), (3) registro no `guia-skills-e-documentos.md`, e (4) sincronia SemVer `4.15.0` e `D57`. Executar e comprovar falha legítima.
- [x] **Verde:** Atualizar `template/.agents/skills/ciclo-especificacao/SKILL.md`, `template/constitution.md` e `template/docs/guia-skills-e-documentos.md`.
- [x] **Verde (Sincronia `v4.15.0`):** Atualizar `package.json`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D57`), `README.md`, `CHANGELOG.md` e flexibilizar `4.14+` em `tests/revisar-conhecimento-skill.test.mjs`.
- [x] **Validar:** Rodar `npm test`, `npx --yes @fission-ai/openspec validate --all --no-interactive` e `node template/scripts/verificar-governanca.mjs`, comprovando 100% verde.

## Roteiro de Validação Prática
1. Executar `node --test tests/feedback-governanca.test.mjs` e confirmar todos os subtestes verdes.
2. Executar `npm test` e confirmar 100% da suíte verde (incluindo a trava bidirecional de `tests/guia-skills-e-documentos.test.mjs`).

## Notas de Sessão
- Alinhamento concluído via `grill-me` com aprovação explícita para registrar a Fatia 29.
- Aguardando aprovação do Gate 1 para iniciar a fase Vermelho (Test-First).
