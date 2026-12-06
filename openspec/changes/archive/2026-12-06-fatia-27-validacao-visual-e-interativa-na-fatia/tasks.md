# Tarefas — Fatia 27: Validação Visual e Interativa Preventiva na Fatia

## Checklist Test-First
- [x] **Vermelho:** Criar `tests/validacao-visual-na-fatia.test.mjs` validando: (1) Intenção Visual no Gate 1 (`ciclo-especificacao/SKILL.md`), (2) Prova de Runtime Visual + Interativa pré-Gate 2 em escopo cirúrgico da fatia (`constitution.md`, `ciclo-especificacao/SKILL.md`, `web-ui-pwa.md.jinja`), (3) preservação de isenção `Via 1b` e Honestidade Radical sem navegador, (4) paridade em `revisar-fatia/SKILL.md` e `guia-skills-e-documentos.md`, e (5) sincronia SemVer `4.13.0` e `D55`. Executar e comprovar falha legítima.
- [x] **Verde:** Atualizar `template/constitution.md` (Artigo 2 §7, Artigo 8 §6 e cabeçalho `v4.13.0`), `template/.agents/skills/ciclo-especificacao/SKILL.md`, `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/skills/revisar-fatia/SKILL.md` e `template/docs/guia-skills-e-documentos.md`.
- [x] **Verde (Sincronia & Compatibilidade):** Atualizar `package.json`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D55`), `README.md`, `CHANGELOG.md` e flexibilizar `4.12+` em `tests/guia-skills-e-documentos.test.mjs`.
- [x] **Refatorar e Validar:** Rodar `npm test`, `npx --yes @fission-ai/openspec validate --all --no-interactive` e `node template/scripts/verificar-governanca.mjs`, comprovando 100% verde.

## Roteiro de Validação Prática
1. Executar `node --test tests/validacao-visual-na-fatia.test.mjs` e confirmar todas as asserções passando.
2. Executar `npm test` e confirmar 100% da suíte verde sem regressões em `tests/guia-skills-e-documentos.test.mjs` ou `tests/template-docs.test.mjs`.
3. Inspecionar o texto atualizado em `template/constitution.md` (Artigo 2 §7) e `template/.agents/skills/ciclo-especificacao/SKILL.md` (§2 e §6) confirmando clareza e ausência de burocracia excessiva para `Via 1b`.

## Notas de Sessão
- Decisão alinhada com o usuário via `grill-me` antes da abertura do delta: escopo estritamente cirúrgico (apenas rotas/componentes tocados na fatia) mantendo `vistoria-ui` completo sob demanda.
- Aguardando aprovação do Gate 1 para iniciar a fase Vermelho (Test-First).
