# Tarefas — `fatia-36-paridade-de-para-e-prova-visual-modais`

- [x] 1. **Vermelho (Test-First):** Em `tests/paridade-de-para-e-prova-visual.test.mjs`, criar testes `node:test` validando presença da Cláusula Anti-Downgrade (Artigo 6.9), salvamento de prints em `docs/relatorios/entregas/<fatia>/prints/`, tabela `Legado → Novo` em `ciclo-especificacao/SKILL.md`, conferência visual de modais sem isenção por E2E, regra em `template/.gitignore` e versão `4.22.0`; rodar `node --test tests/paridade-de-para-e-prova-visual.test.mjs` comprovando falha.
- [x] 2. **Constituição (`template/constitution.md`):** No Artigo 2.7 (`web-ui`) e no novo Artigo 6.9 (**Cláusula Anti-Downgrade**), formalizar a proibição de perda silenciosa de densidade informacional/leitura inline conjunta e o salvamento local de screenshots da tela e de cada modal/drawer alterado em `docs/relatorios/entregas/<fatia>/prints/`.
- [x] 3. **Regra Web-UI (`template/.agents/rules/web-ui-pwa.md.jinja`):** Atualizar §8 exigindo abertura, conferência visual contra tabela De-Para e salvamento local de prints de todos os modais/drawers alterados em `1280px+` e `320px`, e adicionar §11 com a Cláusula Anti-Downgrade.
- [x] 4. **Skills SDD e Vistoria (`ciclo-especificacao/SKILL.md` e `vistoria-ui/SKILL.md`):** Em `ciclo-especificacao` §2 (`design.md`), exigir tabela `Legado → Novo` quando houver tela/modal substituído ou refatorado; em §6.4 (`Gate 2`), explicitar que E2E não dispensa inspeção visual e exigir listagem dos prints salvos em `docs/relatorios/entregas/<fatia>/prints/`. Em `vistoria-ui` (§3 e §4 Papel 2), exigir print por modal/drawer inspecionado e checagem Anti-Downgrade/paridade.
- [x] 5. **Ignore de Binários e Guia Vivo (`template/.gitignore` e `template/docs/guia-skills-e-documentos.md`):** Adicionar `docs/relatorios/entregas/**/prints/` em `template/.gitignore` e documentar o diretório de prints de entrega em `guia-skills-e-documentos.md`.
- [x] 6. **Sincronia SemVer `v4.22.0` (`D64`) e Validação Final:** Atualizar `package.json`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D64`), `README.md` e `CHANGELOG.md`; executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro de Validação Prática
1. Executar `npm test` na raiz do repositório `governanca-agentica` e confirmar 100% de aprovação incluindo `tests/paridade-de-para-e-prova-visual.test.mjs`.
2. Executar `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive` confirmando saída sem erros.
3. Inspecionar `template/constitution.md`, `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/skills/ciclo-especificacao/SKILL.md`, `template/.agents/skills/vistoria-ui/SKILL.md` e `template/.gitignore` conferindo coerência entre as regras.

## Notas de Sessão
- **Status:** Pronto para Gate 2.
- **Decisões alinhadas no `grill-me`:** (1) Sem trava rígida em `auditar-openspec.mjs` para tabela `Legado → Novo`; (2) Prints salvos localmente em `docs/relatorios/entregas/<fatia>/prints/` (ignorados no `.gitignore`); (3) Via 2 (`fatia-36`, `v4.22.0`); (4) Inclusão dos reforços em `vistoria-ui/SKILL.md`.
- **Próximo passo:** Aguardar autorização humana no Gate 2 para arquivar `fatia-36` e comitar.
