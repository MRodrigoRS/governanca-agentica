# Radar de Oportunidades e Mercado: governanca-agentica

> **Papel:** Memória estratégica viva de mercado e repositório de ideias estacionadas.
> **Alimentado por:** Skill `explorar-produto` e podas da skill `refinar-ideia`.

---

## 1. Concorrência e Movimentações do Mercado

- **OpenSpec (`@fission-ai/openspec`):** Adoção de especificações vivas e just-in-time com schema `spec-driven`.
- **Copier:** Distribuição sem inchaço, atualizações contínuas via `copier update`.
- **Linear MCP:** Padrão oficial Hosted Remote Server para coordenação de equipes e inbox móvel de ideias.

---

## 2. Ideias Estacionadas e Backlog Estratégico

| Data | Origem | Ideia / Oportunidade | Impacto Estimado | Esforço | Status |
|---|---|---|---|---|---|
| 2026-10-30 | Linear Mobile (`P-RR-2`) | Inbox Móvel de Ideias (Mobile-to-Agent) | Alto | Baixo | `[x] Implementado` |
| 2026-10-30 | Arquitetura | Auto-Governança da Governança (Dogfooding) | Alto | Baixo | `[x] Implementado` |
| 2026-11-27 | Evolução v4.5+ (Avaliação Arquitetural) | Paralelismo Multi-Agente (git worktrees + estratégia anti-conflito de CHANGELOG.md e roadmap.md; respeita restrição atual em openspec/project.md) | Médio | Médio | `[ ] Estacionado (V2)` |
| 2026-11-27 | Evolução v4.5+ (Avaliação Arquitetural) | Evals Comportamentais de Skills (LLM real) + Telemetria Empírica de Atrito dos Hooks | Alto | Médio | `[ ] Estacionado (V2)` |
| 2026-12-07 | Pós-Fatia 32 (Evolução Produto) | **Manual Vivo do Usuário / Operação:** consolidar sob demanda os resumos de `docs/entregas/` em um guia único para clientes/suporte antes do lançamento | Médio | Baixo | `[ ] Estacionado (V2)` |
| 2026-12-16 | Auditoria Matriz (`00-parecer-evolucao.md`) | **Schema OpenSpec v2 Customizado + Via Leve (`specs + tasks`):** migrar regras artesanais de cabeçalho/linhas de `auditar-openspec.mjs` para `openspec/schemas/governanca-v4/schema.yaml` nativo | Alto | Médio | `[ ] Estacionado (V2)` |
| 2026-12-16 | Auditoria Matriz (`00-parecer-evolucao.md`) | **Monorepo (`AGENTS.md` aninhados por pacote) & `skills-lock.json`:** descoberta hierárquica por workspace e travamento de versão das skills externas (`npx skills add`) | Médio-Alto | Médio | `[ ] Estacionado (V2)` |
| 2026-12-16 | Auditoria Matriz (`00-parecer-evolucao.md`) | **Linters de Fronteira Arquitetural + *Garbage Collection* Periódica:** sensor opcional bloqueando importações inválidas entre camadas e rotina periódica de limpeza de entropia documental/código | Médio-Alto | Alto | `[ ] Estacionado (V2)` |
| 2026-12-16 | Auditoria Matriz (`00-parecer-evolucao.md`) | **Pipeline `skills-ref validate` + *Trigger Evals* (`should_trigger: true/false`):** benchmark automatizado de acurácia de disparo das 19 skills em modelos menores e de fronteira | Alto | Médio | `[ ] Estacionado (V2)` |
| 2026-12-17 | Mantenedor (Pós-Liberação `.env`) | **Área de Quarentena / Sandbox Ponta-a-Ponta:** ambiente isolado com liberdade total para o agente testar conexões reais (banco, APIs de teste, deploy/VPS staging via `smoke:conexoes` e liberação de resets no ambiente isolado) com muro rígido (`force_ask`/bloqueio) impedindo qualquer ação em produção | Alto | Médio | `[ ] Estacionado (V2)` |
