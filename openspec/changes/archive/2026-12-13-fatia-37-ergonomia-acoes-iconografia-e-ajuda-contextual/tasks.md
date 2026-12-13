# Tarefas — `fatia-37-ergonomia-acoes-iconografia-e-ajuda-contextual`

- [x] 1. **Vermelho (Test-First):** Criar `tests/ergonomia-acoes-e-ajuda-contextual.test.mjs` validando `§12` em `web-ui-pwa.md.jinja` (menu recolhível `...`, ícones SVG com `aria-label`/tooltip/44×44px, botão discreto `?`), critérios na `vistoria-ui/SKILL.md`, Intenção Visual em `ciclo-especificacao/SKILL.md` e versão `4.23.0` (`D65`); executar comprovando falha.
- [x] 2. **Regra Web-UI (`template/.agents/rules/web-ui-pwa.md.jinja`):** Adicionar seção `§12 — Ergonomia de Ações, Iconografia e Ajuda Contextual` antes de `{% endif %}`.
- [x] 3. **Skills (`vistoria-ui/SKILL.md` e `ciclo-especificacao/SKILL.md`):** Atualizar Papel 1 (`Distill`) e Papel 2 (QA/UX) na `vistoria-ui`, e ampliar a Intenção Visual em `ciclo-especificacao` §2 (`design.md`).
- [x] 4. **Sincronia SemVer `v4.23.0` (`D65`) e Validação Final:** Atualizar `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md` e `CHANGELOG.md`; executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro de Validação Prática
1. Executar `npm test` na raiz de `governanca-agentica` e confirmar 100% de aprovação incluindo `tests/ergonomia-acoes-e-ajuda-contextual.test.mjs`.
2. Executar `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive` sem erros.
3. Conferir `§12` de `template/.agents/rules/web-ui-pwa.md.jinja`, `vistoria-ui/SKILL.md` e `ciclo-especificacao/SKILL.md`.

## Notas de Sessão
- **Status:** Pronto para Gate 2.
- **Próximo passo:** Aguardar autorização humana no Gate 2 para arquivar `fatia-37`, comitar e publicar `v4.23.0`.
