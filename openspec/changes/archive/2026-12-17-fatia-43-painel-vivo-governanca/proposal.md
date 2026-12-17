# Proposta — Fatia 43: Painel Vivo da Governança

## Por que

Hoje o painel web local (`template/scripts/painel-projeto.mjs` + `template/scripts/lib/painel-html.mjs`, entregue na Fatia 30) exibe exclusivamente métricas Git estáticas e exige recarregamento manual via botão *"Atualizar agora (F5)"*. Para acompanhar o avanço real de uma fatia (OpenSpec, roadmap, tarefas em `tasks.md`, handoff, orçamento de tokens de abertura e saúde do repositório), o mantenedor precisa abrir vários arquivos Markdown manualmente.

Evoluir o painel para um **Painel Vivo da Governança** — com visual refeito, animações leves, abas dedicadas e polling inteligente automático (`GET /api/governanca`) — oferece acompanhamento ao vivo em tempo real diretamente da fonte única em disco/Git, sem dependências externas, sem locks de `fs.watch` no Windows e mantendo a saída `--json` útil também para agentes economizarem tokens.

## O que muda

1. **Novo coletor puro `template/scripts/lib/metricas-governanca.mjs` (≤ 350 linhas, zero-deps):**
   - Lê `openspec/roadmap.md` (fatias concluídas, em andamento, pendentes e percentual);
   - Lê o delta ativo em `openspec/changes/<fatia>/` (presença de `proposal.md`, `design.md`, `specs/`, `tasks.md`, estágio atual do pipeline e checklist detalhado `- [x]` / `- [ ]`);
   - Lê `.agents/handoff.md` (status, contexto e próximo passo quando existir);
   - Calcula o **Orçamento de Contexto na Abertura** (`AGENTS.md`, `constitution.md` ou `template/constitution.md`, e arquivos `.agents/rules/*`) em linhas e tokens estimados;
   - Lê sinais de saúde rápida: `openspec/matriz-requisitos.md` (opt-in, contagens por status) e aviso de atualização da governança a partir do cache passivo `.git/governanca-update-cache.json` + `.copier-answers.yml` (zero chamadas de rede);
   - Gera uma `assinatura` determinística permitindo ao frontend detectar mudanças reais sem re-renderizar à toa.
2. **Novas rotas e payload enriquecido em `template/scripts/painel-projeto.mjs`:**
   - Novo endpoint ultraleve `GET /api/governanca` (sem executar `git log`) para polling automático a cada 2,5s;
   - `GET /api/metricas` e `--json` passam a incluir a chave `governanca` ao lado das métricas Git existentes (100% retrocompatível).
3. **Refatoração de UI modular e animada (`painel-estilos.mjs`, `painel-script.mjs`, `painel-html.mjs`, todos ≤ 350 linhas):**
   - Cabeçalho compacto fixo com indicador animado `● Ao vivo`, botão `Pausar/Retomar`, `Atualizar` e `Encerrar`;
   - Navegação por 2 abas: **`Governança & Fatias`** (aba inicial) e **`Métricas Git & Código`** (todas as métricas legadas preservadas);
   - Pipeline animado do Delta Ativo (`Roadmap → Proposal → Design → Specs → Tasks → Gate 2`), anéis SVG animados de progresso e orçamento de contexto, checklist ao vivo de `tasks.md`, card de handoff, lista filtrável do roadmap, cards de saúde rápida, pausa automática com aba oculta (`document.hidden`), destaque suave em itens recém-atualizados e respeito a `prefers-reduced-motion`.
4. **Cobertura Test-First, `syntax-check`, Mapa Físico (`docs/arquitetura.md §5`) e SemVer `v4.29.0` (`D71`).**

## Fica de Fora

- Uso de `fs.watch` ou SSE (decisão deliberada para evitar locks `EBUSY`/`EPERM` no Windows ao arquivar ou excluir pastas em `openspec/changes/`);
- Qualquer ação de escrita/mutação de arquivos pelo painel (o painel permanece estritamente somente-leitura);
- Dependências externas npm, frameworks CSS/JS ou chamadas de rede no servidor do painel;
- Novos sensores bloqueantes em `template/scripts/verificar-governanca.mjs`.
