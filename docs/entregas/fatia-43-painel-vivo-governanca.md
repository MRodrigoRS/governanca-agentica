# Entrega — Fatia 43: Painel Vivo da Governança (`v4.29.0`)

## O que mudou na prática

O painel web local (`painel-projeto.mjs`) deixou de ser um relatório estático de métricas Git que exigia apertar F5 e passou a operar como um **Painel Vivo da Governança em tempo real**:

- A aba inicial **Governança & Fatias** exibe um pipeline visual animado do delta ativo no OpenSpec (`Roadmap → Proposal → Design → Specs → Tasks → Gate 2`), anel SVG de progresso das tarefas, checklist ao vivo de `tasks.md`, status de `.agents/handoff.md`, orçamento de tokens na abertura de sessão (`AGENTS.md` + `constitution.md` + `.agents/rules/`), saúde rápida (`> 350 linhas`, `matriz-requisitos.md` opt-in e status passivo de atualização sem rede) e o mapa filtrável de fatias do `openspec/roadmap.md`.
- A atualização em tempo real usa **polling inteligente a cada 2,5s** em um novo endpoint ultraleve (`GET /api/governanca`, sem `git log` e sem locks `EBUSY`/`EPERM` de `fs.watch` no Windows), pausando automaticamente quando a aba fica em segundo plano (`document.hidden`) e destacando apenas itens que realmente mudaram.
- A aba **Métricas Git & Código** preserva integralmente todos os KPIs, gráfico SVG de adições/remoções, distribuição de tokens por categoria, Top Arquivos (Artigo 14), Hotspots e Commits Recentes.
- A saída `--json` e `GET /api/metricas` continuam 100% retrocompatíveis e agora incluem o objeto `governanca`.

## Onde encontrar e como usar

- **Abrir o painel na matriz ou em qualquer projeto consumidor:** execute `npm run painel` (ou dois cliques em `abrir-painel.bat` no Windows).
- **Consultar tudo em JSON (ideal para agentes economizarem tokens):** `node template/scripts/painel-projeto.mjs --json` (ou `node scripts/painel-projeto.mjs --json` em projetos consumidores).
- **Módulos principais (todos ≤ 350 linhas úteis):**
  - `template/scripts/lib/metricas-governanca.mjs` (coletor puro de estado vivo)
  - `template/scripts/painel-projeto.mjs` (servidor HTTP com `GET /api/governanca` e `GET /api/metricas`)
  - `template/scripts/lib/painel-estilos.mjs`, `template/scripts/lib/painel-script.mjs` e `template/scripts/lib/painel-html.mjs` (interface modular animada)

## Como testar na prática

1. Rode `npm run painel` (ou dê dois cliques em `abrir-painel.bat`).
2. Na aba **Governança & Fatias**, verifique o indicador `● Ao vivo`, o pipeline animado do delta ativo, o orçamento de tokens de abertura e os filtros do Mapa de Fatias (`Todas`, `Ativas`, `Pendentes`, `Concluídas`).
3. Com o painel aberto, marque ou desmarque uma tarefa `- [ ]` em `openspec/changes/<fatia>/tasks.md` e aguarde ~3 segundos para confirmar a atualização automática sem F5.
4. Clique na aba **Métricas Git & Código**, teste o botão **Pausar Ao vivo** / **Retomar Ao vivo** e finalize clicando em **Encerrar**.
