# Proposta — Fatia 53: Service Worker Opcional, SAST em Duas Camadas e Audit Log/LGPD

## Por que
Na revisão técnica das práticas, diretrizes e segurança da Governança v4, foram identificadas 3 lacunas reais de maturidade produtiva:
1. O catálogo de stacks mencionava *service workers* como parte obrigatória do PWA inato — o que costuma gerar bugs de cache preso em SaaS e painéis internos sem necessidade real de modo offline.
2. Os projetos consumidores já possuem bloqueio determinístico de segredos (Gitleaks + `varrer-segredos-env.mjs`) e CVEs (`npm/pnpm/yarn/pip/cargo audit`), mas carecem de uma camada SAST automática para barrar vulnerabilidades de código (`eval`, `new Function`, `dangerouslySetInnerHTML`, `v-html` e achados OWASP Top 10) sem depender apenas do `/auditar-seguranca` manual.
3. Embora o kit proteja muito bem PII em logs e analytics, faltava formalizar de forma condicional (para apps com dados pessoais, financeiros ou multi-tenant) a **Trilha de Auditoria (*Audit Log*)** em ações críticas e os direitos **LGPD do titular** (exportação/exclusão ou anonimização) desde os Invariantes Globais do Gate 0 e no checklist de `/auditar-seguranca`.

## O que muda
1. **Service Worker opcional/sob demanda (`web-ui-pwa.md.jinja` §2 + `catalogo-stacks.md`):** mantém `manifest.json`, ícones, `viewport`, `theme-color` e mobile-first `320px+` obrigatórios para web, mas torna *service worker* estritamente sob demanda (somente quando houver requisito real de modo offline ou notificações push).
2. **Defesa SAST em duas camadas:**
   - Novo módulo puro `template/scripts/lib/sensor-sast-leve.mjs` (`<= 120` linhas úteis, zero dependências) integrado a `verificar-governanca.mjs`, bloqueando `eval(`, `new Function(`, `dangerouslySetInnerHTML` e `v-html=` em produção (ignorando testes, `.d.ts` e `scripts/`), com válvula formal `governanca:sast-justificado: <motivo >= 15 chars>` destacada no Gate 2.
   - Novo job paralelo `sast` em `template/.github/workflows/ci.yml` executando Semgrep (`p/owasp-top-ten`, `--severity ERROR --error`) quando houver código-fonte real, compatível com repositórios privados gratuitos.
3. **Trilha de Auditoria (*Audit Log*) & LGPD do Titular (proporcional):** integrado em `template/constitution.md` (Artigo 7.6), `template/.agents/rules/backend-seguranca-dados.md.jinja` (§10), `template/.agents/skills/inicializar-stack/SKILL.md` (Passo 2 — Invariantes Globais) e `template/.agents/skills/auditoria-seguranca/SKILL.md` (controle `#28`).
4. **Suíte Test-First (`tests/pwa-sast-e-audit-log-lgpd.test.mjs`), `docs/arquitetura.md §5`, `syntax-check` e SemVer `v4.39.0` (`D81`) via `npm run versao`.**

## Fica de Fora
- Bloqueio regex de concatenação SQL no motor local (delegado ao Semgrep no CI para evitar falsos positivos).
- Obrigatoriedade de *audit log* em CLIs/jogos sem dados pessoais ou financeiros.
- Aumento de `template/scripts/lib/sensores-codigo.mjs` (preservando a Catraca Anti-Monólito criando módulo dedicado).
