# Entrega — Fatia 53: Service Worker Opcional, SAST em Duas Camadas e Audit Log/LGPD (`v4.39.0`)

## O que mudou na prática
- **Service Worker agora é opcional/sob demanda no PWA:** projetos web continuam obrigados a ter `manifest.json`, ícones, `viewport`, `theme-color` e mobile-first `320px+`, mas *service worker* só é ativado quando o sistema realmente precisa de modo offline ou push, evitando cache preso em SaaS e painéis internos.
- **Defesa SAST automática em duas camadas:** localmente no `pre-commit` e no `--ci`, o novo sensor zero-dependências `template/scripts/lib/sensor-sast-leve.mjs` bloqueia `eval(`, `new Function(`, `dangerouslySetInnerHTML` e `v-html=` em código de produção (com válvula formal `governanca:sast-justificado: <motivo >= 15 chars>` destacada no Gate 2); e no GitHub Actions dos projetos consumidores (`template/.github/workflows/ci.yml`), um novo job paralelo `sast` executa **Semgrep** (`p/owasp-top-ten --severity ERROR --error`) gratuitamente inclusive em repositórios privados.
- **Trilha de Auditoria (*Audit Log*) e LGPD do Titular:** sistemas que lidam com dados pessoais, financeiros ou multi-tenant agora preveem desde o Gate 0 o registro imutável de ações críticas (sem PII sensível em claro) e fluxo LGPD de exportação/exclusão ou anonimização de conta, auditados como controle `#28` no `/auditar-seguranca`.

## Onde encontrar e como usar
- **Sensor local SAST:** [template/scripts/lib/sensor-sast-leve.mjs](../../template/scripts/lib/sensor-sast-leve.mjs)
- **CI consumidor com Semgrep:** [template/.github/workflows/ci.yml](../../template/.github/workflows/ci.yml) (job `sast`)
- **Regras atualizadas:** [web-ui-pwa.md.jinja](../../template/.agents/rules/web-ui-pwa.md.jinja) (§2), [backend-seguranca-dados.md.jinja](../../template/.agents/rules/backend-seguranca-dados.md.jinja) (§10), [constitution.md](../../template/constitution.md) (Artigo 7.6) e [auditoria-seguranca/SKILL.md](../../template/.agents/skills/auditoria-seguranca/SKILL.md) (`#28`).
- **Suíte automatizada:** [tests/pwa-sast-e-audit-log-lgpd.test.mjs](../../tests/pwa-sast-e-audit-log-lgpd.test.mjs)

## Como testar na prática
1. Execute `node --test tests/pwa-sast-e-audit-log-lgpd.test.mjs` para validar o bloqueio/válvula SAST local, Semgrep CI, PWA opcional e *Audit Log*/LGPD.
2. Execute `npm test` e `npm run versao -- --check` para confirmar toda a suíte (313 testes) e a sincronia `v4.39.0`.
