# seguranca-e-diretrizes Specification

## Purpose

TBD - created by archiving change fatia-53-pwa-opcional-sast-ci-e-audit-log-lgpd. Update Purpose after archive.

## Requirements

### Requirement: Service Worker Explicitamente Opcional no PWA
As diretrizes web (`web-ui-pwa.md.jinja` e `catalogo-stacks.md`) DEVEM manter `manifest.json`/`manifest.webmanifest`, ícones adaptativos, `viewport` e `theme-color` obrigatórios para aplicações web, declarando explicitamente que *service workers* são opcionais e ativados apenas sob demanda quando houver requisito real de modo offline ou notificações push.

#### Scenario: Diretrizes web diferenciam manifesto obrigatório de service worker sob demanda
- **GIVEN** `template/.agents/rules/web-ui-pwa.md.jinja` e `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`
- **WHEN** os arquivos são auditados pela suíte de testes
- **THEN** ambos preservam `manifest.json`, `viewport` e `theme-color`
- **AND** declaram explicitamente *service worker* como opcional/sob demanda (evitando cache preso em SaaS/painéis internos).

### Requirement: Sensor Local SAST Leve com Válvula Formal e Job Semgrep no CI Consumidor
O motor determinístico DEVE incluir o módulo puro `template/scripts/lib/sensor-sast-leve.mjs` integrado a `verificar-governanca.mjs`, bloqueando `eval(`, `new Function(`, `dangerouslySetInnerHTML` e `v-html=` em arquivos de produção (ignorando testes, `.d.ts` e `scripts/`) salvo quando acompanhados de `governanca:sast-justificado: <motivo >= 15 chars>`, e `template/.github/workflows/ci.yml` DEVE incluir job paralelo `sast` executando Semgrep (`p/owasp-top-ten`, `--severity ERROR --error`).

#### Scenario: Sensor local bloqueia padrão inseguro sem válvula e libera com válvula reportada
- **GIVEN** um arquivo de produção web contendo `dangerouslySetInnerHTML` ou `eval(`
- **WHEN** `verificarSastLeve` é executado sem válvula formal
- **THEN** retorna erro bloqueante apontando o arquivo e o padrão inseguro
- **AND** quando acompanhado de `// governanca:sast-justificado: sanitizacao comprovada via DOMPurify`, retorna zero erros e registra a válvula em `valvulas`
- **AND** ignora arquivos de teste (`*.test.*`, `tests/`), `.d.ts` e `scripts/`.

### Requirement: Trilha de Auditoria (Audit Log) e LGPD do Titular Proporcionais
A Constituição (Artigo 7.6), a regra de backend (`backend-seguranca-dados.md.jinja`), o Gate 0 (`inicializar-stack/SKILL.md`) e `/auditar-seguranca` (`auditoria-seguranca/SKILL.md`) DEVEM exigir de forma condicional (para sistemas com dados pessoais, financeiros ou multi-tenant) registro de *audit log* em ações críticas/administrativas (sem PII sensível em claro) e previsão de fluxo de exportação/exclusão ou anonimização de dados do titular conforme LGPD.

#### Scenario: Trilha de Auditoria e LGPD presentes no ciclo constitucional, backend, Gate 0 e auditoria AppSec
- **GIVEN** a árvore `template/` atualizada na `v4.39.0`
- **WHEN** a suíte de testes valida `constitution.md`, `backend-seguranca-dados.md.jinja`, `inicializar-stack/SKILL.md` e `auditoria-seguranca/SKILL.md`
- **THEN** todos os 4 artefatos contemplam Trilha de Auditoria (*Audit Log*) para ações críticas e fluxo LGPD de exclusão/anonimização do titular
- **AND** `template/constitution.md` permanece dentro do teto anti-diluição (`<= 145` linhas).
