# Tarefas — `fatia-38-lancador-abrir-sistema-por-dois-cliques`

- [x] 1. **Vermelho (Test-First):** Criar `tests/lancador-abrir-sistema.test.mjs` validando exigência de `abrir-sistema.bat` (e `abrir-sistema.sh` sob demanda) em `inicializar-stack/SKILL.md`, `mapear-brownfield/SKILL.md`, manutenção/Gate 2 em `ciclo-especificacao/SKILL.md`, registro em `guia-skills-e-documentos.md` e versão `4.24.0` (`D66`); executar comprovando falha.
- [x] 2. **Fundação e Brownfield (`inicializar-stack/SKILL.md` e `mapear-brownfield/SKILL.md`):** Exigir geração do `abrir-sistema.bat` idempotente completo (`.env`, Docker/banco, deps, migrations + seed idempotente, app + navegador, `pause` em erro) e `abrir-sistema.sh` quando aplicável.
- [x] 3. **Gate 2 e Guia Vivo (`ciclo-especificacao/SKILL.md` e `template/docs/guia-skills-e-documentos.md`):** Exigir atualização do `abrir-sistema.bat` quando houver novo serviço/porta/migração/seed/dependência, citá-lo no Roteiro Prático e documentá-lo no Guia Vivo.
- [x] 4. **Sincronia SemVer `v4.24.0` (`D66`) e Validação Final:** Atualizar `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md` e `CHANGELOG.md`; executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro de Validação Prática
1. Executar `npm test` em `/home/antigravity/MRodrigoRS/governanca-agentica` e confirmar 100% de aprovação.
2. Executar `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive` sem erros.
3. Conferir as instruções de `abrir-sistema.bat` nas 3 skills e no `template/docs/guia-skills-e-documentos.md`.

## Notas de Sessão
- **Status:** Pronto para Gate 2.
- **Próximo passo:** Aguardar autorização humana no Gate 2 para arquivar `fatia-38`, comitar e publicar `v4.24.0`.
