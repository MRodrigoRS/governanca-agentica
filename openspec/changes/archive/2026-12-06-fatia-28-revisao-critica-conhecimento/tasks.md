# Tarefas — Fatia 28: Revisão Crítica do Livro de Conhecimento e Viabilidade

## Checklist Test-First
- [x] **Vermelho:** Criar `tests/revisar-conhecimento-skill.test.mjs` validando: (1) existência de `template/.agents/skills/revisar-conhecimento/SKILL.md` com recomendação explícita de modelo mais capaz (`pro` / frontier) e congelamento durante auditoria, (2) Painel de 3 Especialistas *read-only* (Mercado/Concorrência com pesquisa web viva e veredito honesto se tem futuro, Arquiteto Crítico anti-vícios leigos + impacto em roadmap, Auditor de Coerência/Contradições) com *Map* e fallback sequencial, (3) relatório em `docs/relatorios/revisao-conhecimento/` e aplicação somente com permissão humana, (4) ponteiro em `sintetizar-conhecimento/SKILL.md` e registro em `guia-skills-e-documentos.md`, índices e CI Copier, e (5) sincronia SemVer `4.14.0` e `D56`. Executar e comprovar falha legítima.
- [x] **Verde:** Criar `template/.agents/skills/revisar-conhecimento/SKILL.md` e atualizar `template/.agents/skills/sintetizar-conhecimento/SKILL.md` + `template/docs/guia-skills-e-documentos.md`.
- [x] **Verde (Índices, CI & Sincronia `v4.14.0`):** Atualizar `template/AGENTS.md` (`<= 130` linhas), `AGENTS.md`, `template/README.md.jinja`, `.github/workflows/ci.yml`, `package.json`, `template/constitution.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md` (`D56`), `README.md`, `CHANGELOG.md` e flexibilizar `4.13+` em `tests/validacao-visual-na-fatia.test.mjs`.
- [x] **Validar:** Rodar `npm test`, `npx --yes @fission-ai/openspec validate --all --no-interactive` e `node template/scripts/verificar-governanca.mjs`, comprovando 100% verde.

## Roteiro de Validação Prática
1. Executar `node --test tests/revisar-conhecimento-skill.test.mjs` e confirmar todos os subtestes verdes.
2. Executar `npm test` e confirmar 100% da suíte verde (incluindo a trava bidirecional de `tests/guia-skills-e-documentos.test.mjs`).
3. Ler `template/.agents/skills/revisar-conhecimento/SKILL.md` confirmando clareza do fluxo em 4 fases e recomendação de modelo `pro`.

## Notas de Sessão
- Alinhamento concluído via `grill-me` com aprovação explícita do painel de 3 subagentes `pro` e aplicação somente após permissão humana.
- Aguardando aprovação do Gate 1 para iniciar a fase Vermelho (Test-First).
