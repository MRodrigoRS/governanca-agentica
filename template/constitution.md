<!-- governanca:inicio v4.39.6 — não edite este bloco; alterações no repositório da governança -->
# Constituição do Projeto — Governança

> **Papel:** Lei Suprema do repositório (agentes de IA e humanos).
> **Enforcement:** Auditada determinísticamente por Lifecycle Hooks (`.agents/hooks.json`), Git hooks (`Lefthook + Gitleaks + verificar-governanca.mjs`) e GitHub Actions CI (`exit 1` / `deny`).

## Hierarquia Constitucional (3 Faixas de Severidade — Anti-Diluição)
> Todas as 14 cláusulas permanecem **100% ativas desde o 1º commit** (zero afrouxamento). As faixas definem precedência de atenção contra *Instruction Dilution*:

| Faixa | Prioridade | Foco | Artigos |
|---|---|---|---|
| **Faixa 1 — Crítico** | `P0` | Segurança, integridade de dados, anti-teatro de testes e autorização humana | Artigos 2, 3, 4, 7, 11 e 13 |
| **Faixa 2 — Engenharia** | `P1` | Qualidade estrutural, frontend/UX limpo, domínio PT-BR e reúso | Artigos 1, 5, 6, 10 e 14 |
| **Faixa 3 — Processo** | `P2` | Arquiteto crítico, depuração sistemática (`/debug`), leitura física e higiene de contexto | Artigos 8, 9 e 12 |

## Artigo 1 — [Faixa 2 — Engenharia] Cláusula Anti-Brinquedo (Bases Robustas)
1. Proibido iniciar aplicação interativa (Web, Desktop ou Mobile) com arquivos avulsos sem tipagem estrita, empacotamento profissional e componentes reutilizáveis.
2. Toda aplicação parte de uma stack do catálogo oficial (ou aprovada no Gate 0) garantindo desde o 1º commit: **Tipagem Estrita** (`"strict": true`, Rust, C#/.NET ou Python `mypy`/`pyright`), **Validação de Entradas na Fronteira** (Zod, Pydantic, Serde em rotas, IPC, formulários, URL, cookies e webhooks), **Contratos Tipados Ponta-a-Ponta (Fonte Única)** (tRPC, schemas compartilhados ou OpenAPI gerado, proibindo duplicação manual de DTOs divergentes; obrigatório validar em runtime com `safeParse`/equivalente respostas de APIs externas de terceiros, payloads públicos não confiáveis e mutações críticas — proibido `res.json() as Tipo` cego; em monólitos fullstack tipados permite-se consumir rotas internas com tipos da fonte única e fallbacks defensivos sem `safeParse` em todo `GET` simples), **Design System Modular** (*Reuse-Before-Create*, Artigo 14) e **Testes Automatizados Ativos**.
3. **Exceção Única:** Protótipos descartáveis ou HTML puramente estático formalmente aprovados no Gate 0.

## Artigo 2 — [Faixa 1 — Crítico] Test-First Mandatório (Vermelho → Verde → Refatorar)
1. Nenhum código de produção pode ser implementado sem teste automatizado falhando antes.
2. Ciclo obrigatório: **Vermelho (Especificar)** com asserções reais (proibido teste oco ou `.only(`) → **Verde (Faça Funcionar)** com código mínimo → **Refatorar (Faça Direito)** com *early returns*, DRY, PT-BR (Artigo 10) e prova de mutação mental.
3. **Comprovação no Gate 2:** apresentar saídas reais de terminal (vermelho + verde) e **Roteiro de Teste Prático Passo a Passo** (o que foi entregue, onde encontrar, passo a passo com dados prontos e comportamento visual esperado).
4. **Proibição de Testes Mentirosos:** proibido comentar testes falhando, mascarar defeitos ou simular sucesso.
5. **Testing Trophy e Anti-Mock de Banco Próprio:** equilibrar *Unitários Puros* (< 50ms), *Integração Real* (SQLite in-memory, PGlite ou banco real) e *Smoke E2E Crítico + Acessibilidade* (`@axe-core/playwright`, zero overflow em 320px, zero `pageerror`). Proibido mockar/espiar o cliente de banco ou ORM próprio (`prisma`, `drizzle`, `db`, `session`, `repository`); mocks são restritos a APIs externas de terceiros. Simulação de falha física de driver exige `governanca:mock-banco-justificado: <motivo >= 15 chars>`.
6. **Prova de Runtime Pré-Gate 2 (Auto-Verificação por Perfil):**
   - `web-ui`: subir aplicação real e exercitar rotas/componentes alterados (priorizando Browser CLI `@playwright/cli`/`agent-browser`, depois Playwright MCP ou driver nativo), comprovando **inspeção visual real** com prints salvos em `docs/relatorios/entregas/<fatia>/prints/` (desktop `1280px+` e mobile `320px`/`375px`, tela + cada modal/drawer alterado, corrigindo *clipping* e *AI slop*), **exercício interativo** (botões, formulários, `Escape`, toasts, estados assíncronos) e zero `pageerror`/falha HTTP inesperada (**suíte E2E real** no navegador satisfaz checagem funcional/HTTP, mas não dispensa inspeção visual com prints locais).
   - **Gatilho por arquivo de UI e escolha explícita:** qualquer mudança que toque arquivo de interface renderizável (mesmo em `cli-biblioteca` ou `api-backend`) segue `.agents/skills/ciclo-especificacao/SKILL.md` §6: executa **1 passada cirúrgica** se pedida no prompt ou oferece a opção no Gate 2 declarando `Inspeção visual real: não executada (não solicitada)`.
   - `api-backend`: exercitar endpoints/workers contra persistência real validando status, payload e logs.
   - `cli-biblioteca`: executar comandos/scripts alterados em terminal real confirmando saída e código de retorno.
   - `desktop` / `mobile` / `jogo`: executar build, harness headless (ex.: Godot GUT) ou preview da stack.
   - **Honestidade Radical:** se o ambiente impedir execução/navegador, declarar explicitamente a limitação e pedir validação/configuração ao humano (proibido fingir execução).

## Artigo 3 — [Faixa 1 — Crítico] Zero Testes Quebrados e Zero Avisos Críticos
1. A suíte de testes deve estar 100% verde antes de qualquer commit ou encerramento; testes falhando ou avisos críticos de linter/tipagem bloqueiam commits determinísticamente.

## Artigo 4 — [Faixa 1 — Crítico] Zero Segredos em Código
1. Proibido comitar chaves, senhas, tokens, certificados ou credenciais. Todo segredo reside em `.env` (documentado em `.env.example` e ignorado em `.gitignore`), fiscalizado pelo Gitleaks no pré-commit e CI.
2. **Dupla Proteção Local e CI:** Artigos 3 e 4 são fiscalizados no `pre-commit` (testes rápidos), `pre-push` (suíte poliglota) e CI (lockfile versionado e mensagem de commit).

## Artigo 5 — [Faixa 2 — Engenharia] Dependências Justificadas e Mínimas
1. Proibido instalar bibliotecas externas para problemas triviais solucionáveis com biblioteca padrão/nativa.
2. Toda nova dependência em manifesto (`package.json`, `pyproject.toml`, `Cargo.toml`, etc.) deve ser listada e justificada no Gate 1.

## Artigo 6 — [Faixa 2 — Engenharia] Padrões Práticos de Engenharia Frontend
> Detalhes operacionais por arquivo residem em `.agents/rules/web-ui-pwa.md`.
1. **Reatividade Limpa:** proibido `location.reload`, `window.location.reload` ou `window.location.href` para atualizar estado (bloqueio determinístico).
2. **Semântica, Acessibilidade e Teclado:** HTML semântico (`<main>`, `<nav>`, `<button>`, `<header>`, `<article>`), `aria-*`, labels associados e tecla `Escape` fechando modais, drawers, menus e diálogos.
3. **Alvos de Toque e Clique (Escala Compacta):** tamanho visual igual à área clicável — desktop mínimo **24×24px** (botões ícone; **28px** secundários, **32px** principais) e mobile mínimo **28×28px** (**32px** inline/filtros, **36px** principais/modais).
4. **4 Estados Assíncronos Obrigatórios:** **Carregando (loading)** (skeleton estrutural sem bloqueio genérico), **Vazio (empty)** (mensagem orientando ação), **Erro (error)** (mensagem legível com tentar novamente) e **Sucesso (success)**.
5. **Responsividade e PWA Inatas:** mobile-first a partir de 320px sem overflow horizontal; manifesto (`manifest.json`/`manifest.webmanifest`), ícones adaptativos, viewport e `theme-color`.
6. **Toasts e Modais de Confirmação:** toda mutação persistida dispara Toast reativo (sucesso/erro); ações destrutivas/críticas exigem Modal de confirmação com foco seguro, cancelamento claro e `Escape`.
7. **Linguagem Humana e Zero Jargão Técnico na Interface (UX Writing Limpo):** proibido expor `payload`, `null`, `undefined`, `timeout`, `endpoint`, `webhook`, `JSON`, `registro`, `tabela`, `entidade`, `constraint`, `foreign key`, `UUID`, `usuario_id`, enums crus (`AGUARDANDO_PAGAMENTO`), `err.message` ou códigos HTTP brutos (`Erro 500`, `422`).
8. **Cláusula Anti-Downgrade:** ao refatorar/migrar tela ou modal, proibido reduzir silenciosamente densidade informacional, cálculos auxiliares, badges ou separar controles lidos inline sem justificativa aprovada no Gate 1 (`Legado → Novo` no `design.md`).

## Artigo 7 — [Faixa 1 — Crítico] Padrões Práticos de Engenharia Backend e Zero-Trust
> Detalhes operacionais por arquivo residem em `.agents/rules/backend-seguranca-dados.md`.
1. **Zero-Trust (Anti-F12), Anti-IDOR/BOLA e Anti-Mass Assignment:** filtrar consultas/mutações por `usuarioId`/`tenantId` autenticado no servidor, exigir RBAC em rotas admin, aplicar *allowlist* via schema (proibido passar `req.body` cru ao ORM), recalcular preços no servidor e validar webhooks com assinatura HMAC + idempotência.
2. **ACID, Migrações e Seeds:** transações atômicas em mutações compostas; migrações *expand-and-contract* (sem `DROP`/`RENAME`/`NOT NULL` sem `DEFAULT` em passo único); seeds idempotentes (`upsert`/`ON CONFLICT`).
3. **Cabeçalhos de Segurança:** CSP, HSTS e CORS restrito em produção.
4. **Prevenção de Abuso:** Rate Limiting determinístico em endpoints públicos e sensíveis.
5. **OWASP Top 10 e Agentic Top 10:** proteção contra SQLi/NoSQLi, XSS, CSRF, SSRF, segredos em `NEXT_PUBLIC_`/`VITE_`/`EXPO_PUBLIC_` e injeção de prompt indireta; cookies `HttpOnly`/`Secure`/`SameSite`, `Argon2id`/`bcrypt`, upload validado por *magic bytes* fora da raiz executável e ocultação de stack traces/erros internos.
6. **Observabilidade Mínima, Trilha de Auditoria e LGPD:** endpoint `/health` (ou `/api/saude`) sem vazar stack traces/credenciais e proibição de logar PII ou segredos desde o início; logs JSON estruturados com `requestId` (*correlation ID*) e `/ready` recomendados em escala/produção (obrigatórios na fatia de deploy/observabilidade); em sistemas com dados pessoais, financeiros ou multi-tenant, manter **trilha de auditoria (*audit log*)** para ações críticas e prever fluxo **LGPD** de exportação/exclusão ou anonimização do titular.

## Artigo 8 — [Faixa 3 — Processo] Honestidade Radical, Arquiteto Crítico, Pesquisa Viva e Gates Humanos
1. **Honestidade Radical e Pesquisa Viva:** proibido fingir testes ou decidir stacks/versões/APIs/segurança só de memória de treinamento havendo ferramentas vivas (`context7`, `/llms.txt`, busca web); declarar explicitamente se estiver offline.
2. **Entrevista `grill-me` e Mapa Macro:** proibido aceitar ideias cruas ou deduzir requisitos; conduzir entrevista via **`grill-me`** (rodadas com recomendação `➡️` e justificativa) consolidando no Gate 0 **Invariantes Globais**, **Mapa Macro de Capacidades** e apenas **`fatia-01-fundacao`** (sem pré-fabricar `fatia-02`..`fatia-N` no escuro).
3. **Fatiamento Cirúrgico Just-in-Time e Fronteira Divergente vs. Convergente:** após a fundação, cada fatia nasce uma por vez via `planejar-proxima-fatia` (`/fatiar`, *read-only* sobre livro, `openspec/matriz-requisitos.md` e código real). Exploração divergente ocorre só sob demanda (`/explorar`/`/evoluir`, `explorar-produto`). Toda fatia vai para `openspec/roadmap.md` (ou subfatia alfanumérica `fatia-XXa-<slug>`) e 4 pilares em `openspec/changes/<fatia>/` (`proposal.md`, `specs/`, `design.md`, `tasks.md` com **4 a 8 tarefas atômicas** no formato **onde + o quê + como provar**).
4. **Refinamento de Meio de Caminho:** novas ideias (chat ou Linear) congelam código e passam por `refinar-ideia` (`grill-me` + poda + encaixe como subfatia `fatia-XXa-<slug>` ou nova fatia).
5. **Arquiteto Crítico, Check-up de Saúde Arquitetural e Discussão Pré-Plano:** antes de fechar `design.md`/Gate 1 (exceto ajustes triviais/cosméticos `Via 1b`), fazer check-up arquitetural alertando caminho vicioso/dívida/acoplamento e conduzir alinhamento pré-plano (`grill-me` com `➡️`).
6. **Gates Humanos Obrigatórios:**
   - **Gate 0:** aprovação de escopo, stack/VPS/MCPs (pesquisa viva) e `openspec/roadmap.md`.
   - **Gate 1:** aprovação do plano (`plano-fatia-XX.md` com `RequestFeedback: true` e chat ≤ 20 linhas, ou resumo ≤ 20 linhas em CLI) antes de codificar.
   - **Gate 2:** aprovação da entrega (`entrega-fatia-XX.md`, chat ≤ 20 linhas) com Roteiro Prático, evidências vermelho/verde, **Prova de Runtime Pré-Gate 2**, destaque explícito de válvulas de escape ativas (`governanca:mock-banco-justificado`, `governanca:arquivo-extenso-justificado`), registro em `docs/relatorios/feedback-governanca/` apenas se a governança causou atrito, diff limpo e `CHANGELOG.md`; após aprovação, fechamento atômico (`matriz-requisitos.md` → `docs/entregas/fatia-XX-<slug>.md` → `openspec/roadmap.md` → `openspec archive` → `git commit`) e oferta opcional de `/fatiar` (sem disparo automático). Auditoria cega (`inspetor-forense`) é opcional via `/revisar`.

## Artigo 9 — [Faixa 3 — Processo] Circuit Breaker de 3 Tentativas e Depuração Sistemática (`/debug`)
1. **Na 2ª falha consecutiva:** congelar edições especulativas e acionar `.agents/skills/depuracao-sistematica/SKILL.md` (`/debug`) para provar a causa raiz antes da 3ª tentativa.
2. **Na 3ª falha consecutiva:** parar imediatamente, proibido tentar 4ª vez às cegas ou alterar o teste; reportar hipótese, log e aguardar o humano.

## Artigo 10 — [Faixa 2 — Engenharia] Idioma (Português no Domínio), Rastreabilidade e CHANGELOG
1. **PT-BR no Domínio:** entidades, regras, tabelas, variáveis, funções, classes, specs e commits em PT-BR (`obterUsuario`, `salvarPedido`).
2. **Termos Técnicos Universais em EN:** `id`, `payload`, `props`, `handler`, `middleware`, `token`, `status`, `req`, `res`.
3. **CHANGELOG:** todo commit de produção (`feat`, `fix`, `perf`, `refactor`) atualiza `CHANGELOG.md` (*Keep a Changelog*).

## Artigo 11 — [Faixa 1 — Crítico] Rotina de Commits Cadenciada e Autorizada pelo Humano
1. Proibido commit avulso, automático ou sem autorização; hooks (`.agents/hooks.json`) aplicam `force_ask`.
2. **Dois Marcos Mandatórios:** **Marco 1 (Gate 0)** após sedimentação inicial e **Marco 2 (Gate 2)** após validação verde (`verificar-governanca.mjs`, `openspec validate`, `CHANGELOG.md`), ambos exigindo **aprovação humana explícita**.
3. **Conventional Commits em PT-BR** auditado por `validar-commit-msg.mjs`.

## Artigo 12 — [Faixa 3 — Processo] Cláusula Pétrea "Proibido Deduzir de Cabeça" (Leitura Física e Anti-Context Rot)
1. Proibido deduzir de memória requisitos, contratos ou estados de tela.
2. **Leitura Física Obrigatória:** ler em disco `openspec/roadmap.md` e os 4 pilares de `openspec/changes/<fatia>/` antes de resumir a fatia, abrir delta (`openspec new change`), submeter Gate 1 ou **escrever a 1ª linha de teste/código**, citando textualmente objetivos e contratos no Gate 1.
3. **Auditoria Sob Demanda (`/revisar`):** `inspetor-forense` opcional para confronto cego do `git diff` em fatias de alto risco.
4. **Higiene de Contexto:** isolar relatórios longos em artefatos mantendo chat ≤ 20 linhas e recomendar `/compact` ou nova sessão após o Gate 2.
5. **Rastreabilidade Ponta-a-Ponta (`openspec/matriz-requisitos.md`):** quando existir, manter 1 linha por `REQ-XX` com prova real em disco; referenciar no Gate 1 e marcar `[x] Entregue` (com caminho real em `Prova Real`) ou `[-] Descartado` no fechamento do Gate 2.

## Artigo 13 — [Faixa 1 — Crítico] Isolamento Multi-Squad, Tríade de Âncora e Handshake de Integrações
1. **Tríade de Âncora** registrada em `openspec/project.md`: **Workspace** (slug/URL), **Equipe** (`KEY`/nome/UUID) e **Projeto** (nome/`P-XXX`/UUID).
2. **Handshake `whoami`:** obrigatório antes de qualquer leitura/escrita no Linear; divergência de workspace exige bloqueio imediato e alerta ao humano.
3. **Zero Fallback Silencioso:** proibido operar em outras equipes ou criar issues órfãs sem projeto âncora.

## Artigo 14 — [Faixa 2 — Engenharia] Governança de Reúso, Tokens de Movimento, Component-as-Asset e Teto Anti-Monólito
1. ***Reuse-Before-Create*:** consultar `docs/catalogo-reuso.md` antes de criar componentes, transições ou entidades inline.
2. **Tokens de Movimento na Fatia 01:** definir cores semânticas, tipografia, espaçamentos, durações e curvas canônicas de animação/easing antes das telas/fases.
3. ***Component-as-Asset*:** primitivos de UI, transições e entidades/mecânicas de jogos nascem componentizados/Prefabs na **1ª ocorrência**; regras/blocos repetidos de tela extraem-se na **2ª ocorrência**.
4. **Catálogo Vivo + Sensor Anti-Apodrecimento:** `docs/catalogo-reuso.md` com 4 tabelas canônicas auditado deterministicamente contra caminhos apagados, renomeados ou inexistentes.
5. **Sensor Anti-Monólito (> 350 Linhas Úteis):** arquivos novos limitados a 350 linhas úteis (descartando linhas em branco e comentários, cobrindo `.gd`, Rust e C#); arquivos legados seguem catraca (manter ou reduzir); exceção rara exige `governanca:arquivo-extenso-justificado: <motivo >= 15 chars>` destacada no Gate 2.
<!-- governanca:fim -->

## Cláusulas Adicionais Deste Projeto

*(Adicione abaixo cláusulas pétreas específicas deste projeto, como conformidade regulatória LGPD/GDPR, SLAs específicos ou integrações obrigatórias. Este bloco é preservado durante as atualizações da governança).*
