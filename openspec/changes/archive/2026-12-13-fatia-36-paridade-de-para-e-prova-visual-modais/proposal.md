# Proposta — `fatia-36-paridade-de-para-e-prova-visual-modais`

## Por que
Feedback empírico de projeto consumidor (`v4.21.1`, perfil `web-ui` em migração de frontend legado para React/TS) revelou regressões silenciosas de riqueza informacional e ergonomia durante refatorações de UI:
1. O `design.md` aprovado no Gate 1 não exigia tabela explícita de paridade `Legado → Novo`, permitindo que campos já retornados pela API fossem resumidos em excesso no modal de detalhes e que a prévia de rateio fosse separada do checklist, perdendo referência de divisão padrão, escala semântica de cores e espaço de coluna (causando *clipping*).
2. A Constituição (Artigo 6) não proibia explicitamente a perda silenciosa de densidade informacional ou separação de leituras conjuntas (*Anti-Downgrade*).
3. Embora `web-ui-pwa.md.jinja` (§8) já previsse inspeção visual em `1280px+` e `320px/375px`, o §6.4 de `ciclo-especificacao/SKILL.md` afirmava que uma suíte E2E real já satisfazia a prova de runtime, abrindo brecha para pular a conferência visual dos modais e não exigir captura de screenshots salvos localmente como prova cabal antes do Gate 2.

## O que muda
- **Checklist Obrigatório de Paridade De-Para no `design.md` (`ciclo-especificacao/SKILL.md` §2):** Em qualquer fatia que substitua ou refatore tela/modal existente, exigir tabela `Legado → Novo` dentro de `## Interface e Estados Assíncronos` listando blocos, campos, cálculos auxiliares, escalas de cores e posição de controles, justificando explicitamente itens adiados.
- **Cláusula Anti-Downgrade (`template/constitution.md` Artigo 6.9 + `template/.agents/rules/web-ui-pwa.md.jinja` §11):** Proibir redução silenciosa de densidade informacional (omitir campos já disponíveis na API/legado) ou separação de controles e prévias lidos em conjunto na mesma linha sem justificativa e aprovação no Gate 1.
- **Prova Visual com Captura Local de Todos os Modais (`template/constitution.md` Artigo 2.7, `ciclo-especificacao/SKILL.md` §6.4, `template/.agents/rules/web-ui-pwa.md.jinja` §8 e `template/.gitignore`):** Alinhar o §6.4 à Constituição deixando explícito que E2E **não** dispensa inspeção visual; exigir abertura e conferência visual da tela e de **todos os modais/drawers alterados** em `1280px+` e `320px` contra a tabela De-Para, salvando os screenshots localmente em `docs/relatorios/entregas/<fatia>/prints/` (ignorado no Git) e listando os caminhos no relatório do Gate 2.
- **Documentação Viva, SemVer `v4.22.0` (`D64`) e Testes:** Atualizar `template/docs/guia-skills-e-documentos.md`, `package.json`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md`, `CHANGELOG.md` e criar `tests/paridade-de-para-e-prova-visual.test.mjs`.

## Fica de Fora
- Trava determinística em `template/scripts/lib/auditar-openspec.mjs` exigindo cabeçalho/tabela `Legado → Novo` (evitando falsos positivos em fatias `api-backend` ou telas inéditas).
- Versionamento de arquivos binários `.png` no Git.
- Execução automática da `/vistoria-ui` completa em rotas não alteradas pela fatia.
