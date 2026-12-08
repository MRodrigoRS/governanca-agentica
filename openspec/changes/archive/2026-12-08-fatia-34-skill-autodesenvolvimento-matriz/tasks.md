# Tarefas — `fatia-34-skill-autodesenvolvimento-matriz`

- [x] 1. [Vermelho] Criar `tests/auditar-governanca-matriz.test.mjs` validando existência em `.agents/skills/auditar-governanca/SKILL.md`, ausência em `template/.agents/skills/`, 3 subagentes *read-only*, pesquisa web viva, `AGENTS.md` (raiz), `docs/arquitetura.md` §5 e SemVer `4.20.0` (`D62`); provar falha inicial com `node --test`.
- [x] 2. [Verde] Criar `.agents/skills/auditar-governanca/SKILL.md` definindo `/auditar-governanca` e `/evoluir-governanca`, recomendação `pro`, congelamento, painel de 3 subagentes *read-only* (com fallback sequencial) e parecer em `docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md`; provar via `tests/auditar-governanca-matriz.test.mjs`.
- [x] 3. [Verde] Registrar `/auditar-governanca` em `AGENTS.md` (raiz) e `.agents/skills/auditar-governanca/` em `docs/arquitetura.md` (§5); provar via `tests/auditar-governanca-matriz.test.mjs`.
- [x] 4. [Verde] Sincronizar SemVer `4.20.0` e `D62` em `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md` e `CHANGELOG.md`; provar via `npm test`.
- [x] 5. [Validar] Executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive` confirmando 100% verde antes do Gate 2.

## Roteiro de Validação Prática
- Executar `node --test tests/auditar-governanca-matriz.test.mjs` e `npm test` confirmando 100% de aprovação.
- Conferir que `.agents/skills/auditar-governanca/SKILL.md` existe na raiz e não existe em `template/.agents/skills/`.

## Notas de Sessão
- Aguardando aprovação humana no Gate 1 antes do passo 1.
