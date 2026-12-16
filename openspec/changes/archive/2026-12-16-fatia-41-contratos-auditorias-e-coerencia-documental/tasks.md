# Tarefas: Fatia 41 — Contratos de Auditorias e Coerência Documental

- [x] 1. **(Test-First — Vermelho → Verde)** Criar `tests/contratos-auditorias-e-coerencia.test.mjs` cobrindo contrato ponta-a-ponta de persistência (`auditoria-seguranca` + `auditoria-ux-analytics` → `00-resumo-executivo.md` → `planejar-auditoria`), paridade de aliases `/` entre `template/AGENTS.md` e `guia-skills-e-documentos.md`, completude da §4 do Guia (infraestrutura + scripts centrais) e coerência de contagens vivas (`skills` e `D1–DXX`), e estender `tests/template-docs.test.mjs` para auditar links em `template/.agents/skills/*/references/*.md`.
- [x] 2. **(Verde)** Atualizar `template/.agents/skills/auditoria-seguranca/SKILL.md`, `template/.agents/skills/auditoria-ux-analytics/SKILL.md`, `template/.agents/skills/planejar-auditoria/SKILL.md` e `template/AGENTS.md` fechando o contrato de persistência em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` e `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md` (com congelamento explícito em UX) e alinhando aliases `/`.
- [x] 3. **(Verde)** Completar `template/docs/guia-skills-e-documentos.md` (§1 Cola Rápida, §3 Catálogo e §4 Mapa Completo) com arquivos de infraestrutura (`lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`, `README.md`), scripts centrais (`verificar-governanca.mjs`, `validar-commit-msg.mjs`, `hook-agente.mjs`, `gerar-prompt-ui.mjs`), pastas de relatórios de segurança/UX e paridade de aliases (`/`).
- [x] 4. **(Verde)** Sincronizar SemVer `v4.27.0` (`D69`) nos artefatos versionados da matriz (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md`, `docs/arquitetura.md`, `AGENTS.md`, `CHANGELOG.md`) e validar `npm test`, `openspec validate --all` e `verificar-governanca.mjs --staged`.

## Roteiro de Validação Prática

1. Executar `npm test` confirmando 100% de aprovação incluindo `tests/contratos-auditorias-e-coerencia.test.mjs` e `tests/template-docs.test.mjs`.
2. Executar `npx --yes @fission-ai/openspec validate --all --no-interactive`.
3. Executar `node template/scripts/verificar-governanca.mjs --staged`.

## Notas de Sessão

- **Decisões fora do plano:** Nenhuma.
- **Bloqueios:** Nenhum. Todas as 4 tarefas concluídas em ciclo Test-First (Vermelho → Verde).
- **Próximo passo:** Apresentar Gate 2 (`entrega-fatia-41.md`) e aguardar autorização humana para arquivar e comitar.
