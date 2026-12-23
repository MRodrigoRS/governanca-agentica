# Tarefas — Fatia 53: Service Worker Opcional, SAST em Duas Camadas e Audit Log/LGPD

- [x] **T1 (Vermelho — Test-First):** Criar `tests/pwa-sast-e-audit-log-lgpd.test.mjs` testando: (1) *service worker* opcional em `web-ui-pwa.md.jinja` e `catalogo-stacks.md`, (2) `sensor-sast-leve.mjs` bloqueando `eval(`, `new Function(`, `dangerouslySetInnerHTML`, `v-html=`, aceitando válvula `governanca:sast-justificado:` e ignorando testes/scripts, (3) job `sast` Semgrep em `template/.github/workflows/ci.yml`, (4) *Audit Log* + LGPD em `constitution.md`, `backend-seguranca-dados.md.jinja`, `inicializar-stack/SKILL.md` e `auditoria-seguranca/SKILL.md`, e (5) sincronia SemVer `4.39.0` (`D81`), confirmando falha legítima (**Red**).
- [x] **T2 (Verde — Sensor SAST Leve + Integração Motor):** Criar `template/scripts/lib/sensor-sast-leve.mjs` (`<= 120` linhas úteis), integrá-lo em `template/scripts/verificar-governanca.mjs` e registrar `node --check template/scripts/lib/sensor-sast-leve.mjs` em `lefthook.yml`, `.github/workflows/ci.yml` e `docs/arquitetura.md §5`.
- [x] **T3 (Verde — Job Semgrep SAST no CI Consumidor):** Adicionar o job paralelo `sast` com Semgrep (`p/owasp-top-ten --severity ERROR --error`) em `template/.github/workflows/ci.yml`.
- [x] **T4 (Verde — Service Worker Opcional + Audit Log & LGPD):** Atualizar `template/.agents/rules/web-ui-pwa.md.jinja` (§2), `catalogo-stacks.md` (linha 6), `template/constitution.md` (Artigo 7.6), `template/.agents/rules/backend-seguranca-dados.md.jinja` (§10), `template/.agents/skills/inicializar-stack/SKILL.md` (Passo 2) e `template/.agents/skills/auditoria-seguranca/SKILL.md` (`#28`).
- [x] **T5 (Verde — SemVer `v4.39.0` / `D81` via `npm run versao` e Validação Completa):** Rodar `npm run versao -- 4.39.0` + `--check`, registrar `D81` em `00_INDICE_E_DECISOES.md` e `## [4.39.0]` em `CHANGELOG.md`, executar `npm test`, `npm run validar:openspec` e `node --check template/scripts/lib/sensor-sast-leve.mjs`.

## Roteiro de Validação Prática
1. Executar `node --test tests/pwa-sast-e-audit-log-lgpd.test.mjs` para confirmar bloqueio/válvula SAST local, Semgrep CI, PWA opcional e *Audit Log*/LGPD.
2. Executar `npm test`, `npm run validar:openspec` e `npm run versao -- --check`.
3. Conferir o job `sast` em `template/.github/workflows/ci.yml` e a §10 em `template/.agents/rules/backend-seguranca-dados.md.jinja`.

## Notas de Sessão
- Fatia 53 consolida os 3 pontos levantados na revisão técnica de práticas, diretrizes e segurança.
- Próximo passo: apresentar relatório de entrega no Gate 2 e aguardar aprovação humana para fechamento atômico (`archive` + commit).
