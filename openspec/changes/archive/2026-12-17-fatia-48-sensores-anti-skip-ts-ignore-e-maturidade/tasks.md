# Tasks: `fatia-48-sensores-anti-skip-ts-ignore-e-maturidade` (`v4.34.0` / `D76`)

## Checklist de Execução (Test-First)
- [x] **T1 (Vermelho):** Criar `tests/sensores-anti-skip-ts-ignore-maturidade.test.mjs` cobrindo bloqueio de `.skip`/`xit`/`xdescribe`/`{ skip: true }`/`@pytest.mark.skip`, bloqueio de `@ts-nocheck`/`@ts-ignore` em produção (liberando `@ts-expect-error`, testes e `.d.ts`), avisos `[AVISO MATURIDADE]` para Runbook §6 e `skills-lock.json`, checagem pós-update em `atualizar-governanca/SKILL.md`, teto anti-monólito `<= 350` linhas úteis e sincronia `v4.34.0` / `D76`; executar e comprovar falha (Vermelho).
- [x] **T2 (Verde — Sensores e Hooks):** Atualizar `template/scripts/lib/sensores-codigo.mjs`, `template/scripts/verificar-governanca.mjs`, `template/scripts/lib/hook-guards.mjs` e `template/scripts/lib/sensores-maturidade.mjs`.
- [x] **T3 (Verde — Skill Pós-Update & Sincronia SemVer `v4.34.0`):** Atualizar `template/.agents/skills/atualizar-governanca/SKILL.md`, `package.json`, `template/AGENTS.md`, `template/constitution.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md` (`D76`) e `CHANGELOG.md`.
- [x] **T4 (Verificação & Prova de Runtime):** Executar `node --test tests/sensores-anti-skip-ts-ignore-maturidade.test.mjs` (Verde), `node --check` nos 4 scripts alterados, verificar contagem de linhas úteis `<= 350`, rodar `npm test` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro Prático de Validação Humana (Gate 2)
1. Rodar `node --test tests/sensores-anti-skip-ts-ignore-maturidade.test.mjs` comprovando todos os cenários verdes (bloqueio real + zero falso positivo).
2. Inspecionar `template/.agents/skills/atualizar-governanca/SKILL.md` confirmando a checagem não-destrutiva de arquivos `_skip_if_exists`.
3. Rodar `npx --yes @fission-ai/openspec validate --all --no-interactive` confirmando `0 failed`.

## Notas de Sessão
- Fatia 48 aberta após aprovação do plano `plano-fatia-48.md` no Gate 1 + adendo em `atualizar-governanca/SKILL.md`.
