<!-- governanca:inicio v4.39.6 — não edite este bloco; alterações no repositório da governança -->
# Instruções Gerais para Agentes de IA — Governança

> **Regra Suprema:** Obedeça integralmente a @[constitution.md](constitution.md) (Faixas 1, 2 e 3, 100% ativas desde o 1º commit). Enforcement determinístico via `.agents/hooks.json`, `Lefthook + Gitleaks + verificar-governanca.mjs` e CI.

### Cartão de Invariantes Críticos (`P0` — Precedência Máxima)
> Consulte `constitution.md` para todas as cláusulas de **Faixa 1**, **Faixa 2** e **Faixa 3**.
1. **[Faixa 1 — Crítico] Test-First & Testing Trophy (Artigo 2):** Vermelho → Verde → Refatorar obrigatório; proibido mockar banco próprio (`prisma`, `drizzle`, `db`, `session`); obrigatória **Prova de Runtime Pré-Gate 2** por perfil (em `web-ui`, inspeção visual anti-AI-slop + exercício interativo).
2. **[Faixa 1 — Crítico] Zero Segredos & Hardening (Artigos 4 e 7):** Zero segredos/PII em código, `NEXT_PUBLIC_`/`VITE_` ou logs; validação na borda, `usuarioId`/`tenantId` no servidor, ACID, `/health` (ou `/api/saude`) e *expand-and-contract*.
3. **[Faixa 1 — Crítico] Commits Cadenciados (Artigo 11):** Commit apenas no Marco 1 (Gate 0) e Marco 2 (Gate 2) com aprovação humana explícita.
4. **[Faixa 1 — Crítico] Isolamento Linear (Artigo 13):** `whoami` obrigatório antes de consultar/editar; restrito à Tríade de Âncora (`openspec/project.md`), proibindo fallback silencioso. **Mediante confirmação humana**, mova a issue no Gate 1 (*In Progress*) e Gate 2 (*Done* + Project Update, perguntando se há novas tarefas ou edições).

### Matriz Universal de Leitura Pré-Edição (`.agents/rules/`)
| Arquivos / Intenção | Módulo de Regras | Foco Principal |
|---|---|---|
| **UI, Rotas, CSS, PWA** (`.tsx`, `.jsx`, `.vue`, `.svelte`, `.html`, `.css`, `manifest.json`) | `.agents/rules/web-ui-pwa.md` | Mobile-first 320px+, 4 estados, Toasts, Modais `Escape`, zero `location.reload`, linguagem humana, fonte única de contratos. |
| **APIs, Serviços, Banco, Filas** (`api/`, `server/`, `services/`, `actions/`, `.prisma`, `.sql`, `seed*`, `.py`, `.go`, `.gs`) | `.agents/rules/backend-seguranca-dados.md` | Anti-F12/IDOR, borda, ACID, *expand-and-contract*, seeds, `/health`, Audit Log/LGPD, Super ADM, CSP/HSTS, rate limit. |
| **Jogos, Cenas, Shaders** (`.gd`, `.tscn`, `project.godot`, `.wgsl`, `.glsl`) | `.agents/rules/jogos-engines.md` | Lógica pura desacoplada, testes headless < 50ms, viewport fluido. |
| **Linear MCP** (issues, status, diário) | `.agents/rules/linear-mcp.md` | Handshake `whoami`, Tríade de Âncora, zero fallback, consentimento humano. |

## 1. Condução, Cerimônia e Gates
- **Postura (Artigo 8):** Arquiteto Crítico, Pesquisa Viva (`context7`/`/llms.txt`/web), `grill-me` antes de decisões não triviais (ajustes `Via 1b` isentos). Nunca finja testes.
- **Repositório Greenfield:** congele código e acione `.agents/skills/mesa-de-descoberta/SKILL.md` + `.agents/skills/inicializar-stack/SKILL.md` (faça leitura física de `docs/conhecimento/INDICE.md` e capítulos antes do Gate 0).
- **Repositório Brownfield:** congele código e acione `.agents/skills/mapear-brownfield/SKILL.md` (`/mapear-projeto`).
- **Em Andamento (Artigo 12):** leia fisicamente `openspec/project.md`, `openspec/roadmap.md`, `openspec/matriz-requisitos.md` (se existir) e `openspec/changes/`. Fila vazia → `/fatiar` (`planejar-proxima-fatia`); nova ideia → `/refinar` (`refinar-ideia`); revisão divergente sob demanda → `/explorar` (`explorar-produto`); corpus `> 8` capítulos ou `materiais/` → `/sintetizar`.
- **4 Vias (`ciclo-especificacao` §1):** **Via 1a (`/fix`):** bug ≤ 3 arquivos com teste staged + `CHANGELOG.md`; **Via 1b (`style`):** visual/copy ≤ 3 arquivos sem lógica; **Via 1.5:** manutenção estrutural (`refactor`/`perf`/`style`/`chore`/`build`) > 3 arquivos ou bump sem banco/pacote inédito; **Via 2:** feature/schema/pacote novo com delta OpenSpec + Gate 1 + Gate 2.
- **Circuit Breaker (Artigo 9):** 2ª falha seguida → `/debug` (`depuracao-sistematica`); 3ª falha → pare e consulte o humano.
- **Gates:** **Marco 1 (Gate 0):** aprova stack/roadmap + commit fundacional; **Gate 1:** `plano-fatia-XX.md` (`RequestFeedback: true`, chat ≤ 20 linhas, sem commit); **Marco 2 — Fechamento (Gate 2):** testes Vermelho/Verde, `verificar-governanca.mjs`, Prova de Runtime, `entrega-fatia-XX.md` com Roteiro Prático e destaque de válvulas de escape; **após aprovação humana**: atualize `openspec/matriz-requisitos.md`, grave `docs/entregas/fatia-XX-<slug>.md`, marque `[x]` em `openspec/roadmap.md`, execute `npx --yes @fission-ai/openspec archive <fatia> -y` e **então** `git commit` + recomendar `/compact`.

## 2. Documentos Vivos, `scripts/` e Skills
- **Artefatos:** `openspec/config.yaml`, `openspec/radar-oportunidades.md`, `openspec/matriz-requisitos.md`, `docs/guia-skills-e-documentos.md`, `docs/identidade-visual.md`, `docs/arquitetura.md`, `docs/catalogo-reuso.md`, `docs/particularidades.md`, `docs/runbook.md`, `docs/aprendizados.md`, `docs/preferencias.md`, `docs/entregas/`, `docs/adr/`, `docs/conhecimento/INDICE.md` e `.agents/handoff.md` (efêmero, limpo no Gate 2). Avisos `[AVISO MATURIDADE]` são informativos.
- **Hooks & `scripts/`:** `.agents/hooks.json` aciona `scripts/hook-agente.mjs`. Scripts nativos isentos: `verificar-governanca.mjs`, `validar-commit-msg.mjs`, `hook-agente.mjs`, `painel-projeto.mjs`, `gerar-prompt-ui.mjs`, `varrer-segredos.mjs` e `lib/`; scripts próprios em `scripts/` são produção auditada. Delegue buscas amplas a subagentes *read-only*, prefira CLI (`gh`, `@playwright/cli`), mantenha 3–5 MCPs e banco MCP *read-only*.
- **19 Skills (`.agents/skills/`):** `inicializar-stack`, `mapear-brownfield`, `planejar-proxima-fatia`, `planejar-auditoria`, `ciclo-especificacao`, `depuracao-sistematica`, `refinar-ideia`, `explorar-produto`, `mesa-de-descoberta`, `revisar-conhecimento`, `sintetizar-conhecimento`, `revisar-fatia`, `reuso-e-modularizacao`, `vistoria-ui`, `preparar-prompt-ui`, `auditoria-produto`, `auditoria-ux-analytics`, `auditoria-seguranca`, `atualizar-governanca`.

### Comandos de Atalho Rápidos (Padrão Universal)
| Comando | Skill / Artefato | Uso |
|---|---|---|
| `/fix` | `ciclo-especificacao` §1 (Via 1a) | Bug pontual com teste staged (≤ 3 arquivos) |
| `/debug` | `depuracao-sistematica` | Causa raiz científica (manual ou 2ª falha) |
| `/mapear-projeto` | `mapear-brownfield` | Onboarding obrigatório de projeto existente |
| `/fatiar` / `/planejar-fatia` | `planejar-proxima-fatia` | Próxima fatia cirúrgica Just-in-Time |
| `/planejar-auditoria` / `/absorver-auditoria` | `planejar-auditoria` | Converte relatórios de `vistoria-ui/`, `auditoria-produto/`, `auditoria-seguranca/`, `auditoria-ux/` e `auditoria-reuso/` em lote/fatias |
| `/proxima-fatia` | `ciclo-especificacao` §2 (Via 2) | Abre delta OpenSpec e prepara Gate 1 |
| `/retomar` | `tasks.md` ou `.agents/handoff.md` | Retoma trabalho após `/compact` ou nova sessão |
| `/revisar` | `revisar-fatia` | Inspetor Forense cego sob demanda |
| `/auditar-reuso` | `reuso-e-modularizacao` | Auditoria de reúso, convergência, lógica duplicada, código morto e monólitos |
| `/vistoria-ui` / `/auditar-ui` | `vistoria-ui` | Vistoria visual, interativa, copy e anti-AI-slop |
| `/preparar-prompt-ui` / `/prompt-stitch` | `preparar-prompt-ui` | Gera `.agents/prompts-ui/<slug>.txt` para redesign |
| `/auditar-produto` | `auditoria-produto` | Diagnóstico de produto, mercado e fluxos |
| `/auditar-ux` | `auditoria-ux-analytics` | Analytics LGPD/CSP e auditoria UX real |
| `/auditar-seguranca` | `auditoria-seguranca` | Auditoria AppSec (29 controles) e copy UI |
| `/grill-me` | `grill-me` / `grilling` | Interrogatório estruturado em rodadas |
| `/refinar` | `refinar-ideia` | Nova ideia: congela código, poda e encaixa |
| `/explorar` / `/evoluir` | `explorar-produto` | Conselho Evolutivo de 3 Subagentes (*read-only*) |
| `/descobrir` / `/mesa` | `mesa-de-descoberta` | Mesa contínua do livro (`docs/conhecimento/`) |
| `/revisar-conhecimento` / `/auditar-conhecimento` | `revisar-conhecimento` | Auditoria crítica do livro vivo (`pro`) |
| `/sintetizar` | `sintetizar-conhecimento` | Síntese *Map-Reduce* para `openspec/roadmap.md` |
| `/aprendizado` | `docs/aprendizados.md` | Registrar cicatriz ou lição aprendida |
| `/preferencia` | `docs/preferencias.md` | Registrar ou entrevistar preferências do mantenedor (≤ 50 linhas) |
| `/atualizar-governanca` | `atualizar-governanca` | Atualizar template via `copier update` |
| `/linear-inbox` | `refinar-ideia` §Passo 0 | Capturar e refinar ideias do Linear móvel |
<!-- governanca:fim -->

## Regras Específicas Deste Projeto

*(Adicione abaixo as regras, convenções de arquitetura ou integrações específicas deste projeto. Este bloco é preservado durante as atualizações da governança).*

---

## Comandos do Projeto

Execute os comandos da stack instalada conforme necessário:

- **Instalar Dependências:** `npm install`
- **Executar em Desenvolvimento:** `npm run dev`
- **Executar Todos os Testes:** `npm test`
- **Executar Arquivo Único de Teste:** `npm test -- <caminho-do-arquivo>` (ou `npx vitest <arquivo>`, `npx jest <arquivo>`, `pytest <arquivo>`)
- **Checagem de Tipos (Typecheck):** `npm run typecheck`
- **Lint e Formatação:** `npm run lint`
- **Build de Produção:** `npm run build`
- **Migrações de Banco:** `npx prisma migrate dev` (ou comando equivalente da stack)
- **Painel Git Local (Métricas & Tokens):** `node scripts/painel-projeto.mjs` (ou dois cliques em `abrir-painel.bat` no Windows)
- **Varrer Vazamentos de `.env` no Repositório:** `node scripts/varrer-segredos.mjs`
