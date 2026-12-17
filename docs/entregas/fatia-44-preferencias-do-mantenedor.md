# Entrega — Fatia 44: Preferências do Mantenedor & Cards Interativos do Pipeline (`v4.30.0`)

## O que mudou na prática

- **Memória Enxuta e Opcional de Preferências (`docs/preferencias.md`):** criado o modelo distribuído `template/docs/preferencias.md` (e o dogfooding em `docs/preferencias.md`), protegido em `_skip_if_exists` no `copier.yml`, com 4 blocos curtos (*Comunicação e Revisão*, *Arquitetura e Stack*, *Interface e Ergonomia*, *Fluxo e Autonomia*), teto anti-diluição de ≤ 50 linhas úteis e atalho `/preferencia` (micro-entrevista opcional de 4 perguntas no 1º uso + registro pontual sob confirmação). É 100% opcional: se vazio ou ausente, não gera ruído nem bloqueio.
- **Resumo Automático no `SessionStart` e Painel Vivo:** o novo módulo puro `template/scripts/lib/preferencias-mantenedor.mjs` sinaliza preferências ativas no `SessionStart` (`hook-agente.mjs`, dentro dos 600 caracteres) e contabiliza `docs/preferencias.md` no orçamento de contexto e na saúde do Painel Vivo (`metricas-governanca.mjs`).
- **Cards Interativos do Pipeline no Painel Vivo:** os 6 nós do pipeline (`Roadmap`, `Proposal`, `Design`, `Specs`, `Tasks`, `Gate 2`) agora são clicáveis e abrem um modal de leitura alimentado pelo endpoint seguro `GET /api/etapa?nome=...` (whitelist estrita, zero path traversal, fechável com `Escape` ou clique fora).

## Onde encontrar e como usar

- **Preferências do projeto:** edite `docs/preferencias.md` diretamente ou use o atalho `/preferencia` no chat com qualquer agente (Antigravity, Claude Code, Codex, Cursor).
- **Cards clicáveis do pipeline:** execute `npm run painel` (ou dois cliques em `abrir-painel.bat`) e clique em qualquer um dos 6 cards do delta ativo na aba **Governança & Fatias**.
- **Módulos principais:** `template/scripts/lib/preferencias-mantenedor.mjs`, `template/scripts/hook-agente.mjs`, `template/scripts/painel-projeto.mjs`, `template/scripts/lib/metricas-governanca.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-estilos.mjs` e `template/scripts/lib/painel-script.mjs`.

## Como testar na prática

1. Rode `npm run painel` (ou `abrir-painel.bat`), clique em cada card do pipeline (`Roadmap`, `Proposal`, `Design`, `Specs`, `Tasks`, `Gate 2`) e feche o modal com `Escape` ou clique fora.
2. Execute `'{}' | node template/scripts/hook-agente.mjs session-start` e confirme a sinalização compacta de `docs/preferencias.md` quando houver itens preenchidos.
3. Rode `npm test` para confirmar os 260 testes verdes (incluindo `tests/preferencias-mantenedor.test.mjs`).
