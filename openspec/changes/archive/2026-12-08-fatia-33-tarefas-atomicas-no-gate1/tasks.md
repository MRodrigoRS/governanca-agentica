# Tarefas — `fatia-33-tarefas-atomicas-no-gate1`

- [x] 1. [Vermelho] Criar `tests/tarefas-atomicas-gate1.test.mjs` validando a diretriz de **4 a 8 tarefas atômicas** (*onde + o quê + como provar*) em `ciclo-especificacao/SKILL.md` e `template/constitution.md` + SemVer `4.19.0` (`D61`); provar falha inicial com `node --test`.
- [x] 2. [Verde] Atualizar `template/.agents/skills/ciclo-especificacao/SKILL.md` (§2 `tasks.md` e §3 Gate 1) detalhando a regra de 4 a 8 tarefas atômicas com *onde + o quê + como provar*; provar via `tests/tarefas-atomicas-gate1.test.mjs`.
- [x] 3. [Verde] Atualizar `template/constitution.md` (cabeçalho `v4.19.0` e Artigo 8 §3) registrando a granularidade atômica para execução fiel por agentes mais simples; provar via `tests/tarefas-atomicas-gate1.test.mjs`.
- [x] 4. [Verde] Sincronizar SemVer `4.19.0` e `D61` em `package.json`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md` e `CHANGELOG.md`; provar via `npm test`.
- [x] 5. [Validar] Executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive` confirmando 100% verde antes do Gate 2.

## Roteiro de Validação Prática
- Executar `node --test tests/tarefas-atomicas-gate1.test.mjs` e `npm test` confirmando aprovação total.
- Abrir `template/.agents/skills/ciclo-especificacao/SKILL.md` §2 e conferir a instrução de 4 a 8 tarefas atômicas.

## Notas de Sessão
- Aguardando aprovação humana no Gate 1 antes do passo 1.
