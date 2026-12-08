# Proposta: Granularidade Atômica de Tarefas no Gate 1 (`fatia-33-tarefas-atomicas-no-gate1`)

## Por que
Quando um modelo mais capaz planeja uma fatia e um modelo menor executa, tarefas genéricas em `tasks.md` (ex.: *"Implementar cadastro"*) aumentam a chance de o executor esquecer validações e casos de borda — gerando loops de retrabalho e gasto extra de cota. Por outro lado, micro-fragmentação excessiva (15–20 linhas) desperdiça turnos. Padronizar **4 a 8 tarefas atômicas** por fatia no Gate 1 (informando **onde + o quê + como provar**) maximiza a fidelidade de execução com o menor custo de cota.

## O que muda
- Atualização de `template/.agents/skills/ciclo-especificacao/SKILL.md` (§2 `tasks.md` e §3 Gate 1) e `template/constitution.md` (Artigo 8 §3) instituindo a regra de **4 a 8 tarefas atômicas** por fatia no `tasks.md`, mapeadas aos cenários `Scenario:`/`REQ-XX` no formato **onde + o quê + como provar**.
- Sincronia SemVer `v4.19.0` (`package.json`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` `D61`, `README.md`, `CHANGELOG.md`) e nova suíte `tests/tarefas-atomicas-gate1.test.mjs`.

## Fica de Fora
- Novos bloqueios ou contadores rígidos em `template/scripts/verificar-governanca.mjs`.
- Exigência de modelo `pro` no `/revisar` ou escrita prévia de testes antes do Gate 1.
