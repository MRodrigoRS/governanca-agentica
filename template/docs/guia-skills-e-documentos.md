# Guia Vivo de Skills, Regras e Documentos — Governança v4

> **Para quem é este guia:** referência prática para humanos consultarem **qual comando acionar**, **o que cada skill faz** e **para que serve cada arquivo** do protocolo. Atualizado automaticamente via `copier update` (`/atualizar-governanca`).

---

## 1. Cola Rápida ("Quero fazer X → Qual comando usar?")

| O que você quer fazer agora | Comando / Atalho | Skill acionada |
|---|---|---|
| Iniciar um produto do zero (ideia ainda aberta) | `/descobrir` ou `/mesa` | `mesa-de-descoberta` + `inicializar-stack` |
| Mapear um repositório já existente antes de codar | `/mapear-projeto` | `mapear-brownfield` |
| Auditar livro/materiais com modelo capaz (vícios leigos, viabilidade e concorrência) | `/revisar-conhecimento` ou `/auditar-conhecimento` | `revisar-conhecimento` |
| Alinhar trade-offs, riscos e decisões antes de fechar um plano ou ideia | `/grill-me` | Protocolo `grill-me` (Artigo 8) |
| Transformar livros/materiais extensos em requisitos no roadmap | `/sintetizar` | `sintetizar-conhecimento` |
| Planejar a próxima fatia cirúrgica quando a fila estiver vazia | `/fatiar` ou `/planejar-fatia` | `planejar-proxima-fatia` |
| Encaixar uma ideia nova no meio do caminho sem bagunçar o escopo | `/refinar` ou `/linear-inbox` | `refinar-ideia` |
| Abrir e implementar a próxima feature (`Via 2`) ou corrigir bug (`Via 1a`) | `/proxima-fatia` ou `/fix` | `ciclo-especificacao` |
| Investigar bug persistente / 2ª falha seguida do agente | `/debug` | `depuracao-sistematica` |
| Retomar trabalho após `/compact` ou nova sessão | `/retomar` | `.agents/handoff.md` ou `tasks.md` |
| Auditar visual, botões, modais, copy e remover *AI slop* na tela | `/vistoria-ui` ou `/auditar-ui` | `vistoria-ui` |
| Preparar prompt pronto com código literal da tela para Google Stitch | `/preparar-prompt-ui` ou `/prompt-stitch` | `preparar-prompt-ui` |
| Diagnosticar o que falta no produto, menus, fluxos e dados ociosos | `/auditar-produto` | `auditoria-produto` |
| Converter relatórios de auditoria em lote de correções e próximas fatias | `/planejar-auditoria` ou `/absorver-auditoria` | `planejar-auditoria` |
| Configurar PostHog/Clarity e analisar uso real com foco em LGPD | `/auditar-ux` | `auditoria-ux-analytics` |
| Gerar ideias divergentes ("efeito uau", ouro barato, refatorações V2) | `/explorar` ou `/evoluir` | `explorar-produto` |
| Checar duplicação de código, tokens de UI e tamanho de arquivos | `/auditar-reuso` | `reuso-e-modularizacao` |
| Auditar segurança AppSec e linguagem humana da interface | `/auditar-seguranca` | `auditoria-seguranca` |
| Fazer auditoria forense cega de uma entrega antes do Gate 2 | `/revisar` | `revisar-fatia` |
| Registrar bug difícil superado para a IA não repetir o erro | `/aprendizado` | `docs/aprendizados.md` |
| Registrar ou entrevistar preferências do mantenedor (≤ 50 linhas) | `/preferencia` | `docs/preferencias.md` |
| Trazer melhorias da Governança matriz para este projeto | `/atualizar-governanca` | `atualizar-governanca` |

---

## 2. Fluxograma Visual da Esteira Completa

```mermaid
flowchart LR
    A["Início: /descobrir ou /mapear-projeto"] --> R["/revisar-conhecimento (auditoria crítica)"]
    R --> B["/sintetizar (se houver materiais/)"]
    B --> C["/fatiar (próxima fatia no roadmap)"]
    C --> D["/proxima-fatia (Gate 1 → Test-First → Gate 2)"]
    D -->|Bug / 2ª falha| E["/debug ou /fix"]
    E --> D
    D -->|Pré-entrega| F["/revisar + /auditar-reuso + /auditar-seguranca"]
    F --> G["/vistoria-ui (UI ao vivo)"]
    G --> H["/auditar-produto (Mercado, Menus, Dados Ociosos)"]
    H --> P["/planejar-auditoria (Lote + Mapa Macro)"]
    P --> I["/auditar-ux (Analytics real)"]
    I --> J["/explorar (Ideação divergente)"]
    J -->|/refinar ou radar| C
    K["/atualizar-governanca"] -.-> A
```

---

## 3. Catálogo Completo das 19 Skills (por Fase)

### Fase A — Início, Descoberta e Base do Projeto

| Skill & Comando | O que faz | Quando usar | Quando não usar | O que lê | O que gera |
|---|---|---|---|---|---|
| `mesa-de-descoberta` (`/descobrir`, `/mesa`) | Entrevista contínua multi-especialista para amadurecer ideia/regras de negócio. | Produto novo ou domínio complexo sem documentação. | Para bugs pontuais ou ajustes cosméticos. | Respostas humanas e `openspec/project.md`. | Capítulos em `docs/conhecimento/` (só se autorizado) e `docs/conhecimento/INDICE.md`. |
| `inicializar-stack` (automática no Gate 0) | Conduz entrevista de produto/stack via Pesquisa Viva e prepara a fundação técnica. | Repositório *greenfield* antes do Gate 0. | Em projeto *brownfield* já com stack ativa. | `docs/conhecimento/INDICE.md` e referências da skill. | `openspec/project.md`, `openspec/roadmap.md`, `docs/arquitetura.md`, `docs/runbook.md`. |
| `mapear-brownfield` (`/mapear-projeto`) | Raio-X arquitetural, dívida técnica, testes e saúde de código já existente. | Ao aplicar governança em projeto pré-existente antes de alterar código. | Em projeto começando do zero. | Código-fonte, configs, schemas e testes existentes. | `openspec/project.md`, `openspec/roadmap.md`, `docs/arquitetura.md`, `docs/particularidades.md`. |
| `revisar-conhecimento` (`/revisar-conhecimento`, `/auditar-conhecimento`) | Painel de 3 especialistas *read-only* (modelo `pro`) audita vícios leigos, contradições, viabilidade e concorrência. | Quando o livro foi rascunhado por modelo simples ou antes/durante o projeto para elevar qualidade. | Para corrigir código/UI já existente (use `/vistoria-ui` ou `/auditar-produto`). | `docs/conhecimento/INDICE.md`, capítulos, `materiais/`, `openspec/roadmap.md`. | Parecer em `docs/relatorios/revisao-conhecimento/` e edições no livro só com aprovação. |
| `sintetizar-conhecimento` (`/sintetizar`) | Síntese *Map-Reduce* anti-alucinação de corpus extenso para requisitos rastreáveis. | Quando há `> 8` capítulos ou arquivos em `docs/conhecimento/materiais/`. | Quando há poucos requisitos já mapeados no roadmap. | `docs/conhecimento/INDICE.md` e `docs/conhecimento/materiais/`. | Requisitos em `openspec/matriz-requisitos.md` e blocos no `openspec/roadmap.md`. |

### Fase B — Planejamento, Poda e Evolução

| Skill & Comando | O que faz | Quando usar | Quando não usar | O que lê | O que gera |
|---|---|---|---|---|---|
| `planejar-proxima-fatia` (`/fatiar`, `/planejar-fatia`) | Subagente *read-only* cruza livro e código real para definir a próxima fatia cirúrgica. | Fila executável vazia no `openspec/roadmap.md` ou pós-Gate 2. | Com fatia já aberta em `openspec/changes/`. | `openspec/roadmap.md`, `openspec/matriz-requisitos.md`, `docs/conhecimento/INDICE.md`, código real. | Novo bloco `### [ ] fatia-XX` e status no Mapa Macro em `openspec/roadmap.md`. |
| `planejar-auditoria` (`/planejar-auditoria`, `/absorver-auditoria`) | Subagente *read-only* ingere relatórios de auditoria e agrupa em Trilho Rápido (`Via 1b`/`/fix`/`Via 1.5`) e Trilho Evolutivo (`Via 2`). | Após rodar `/vistoria-ui`, `/auditar-produto`, `/auditar-seguranca`, `/auditar-ux` ou `/auditar-reuso` para transformar achados em plano. | Antes de existir qualquer relatório gerado por auditoria. | `docs/relatorios/vistoria-ui/`, `docs/relatorios/auditoria-produto/`, `docs/relatorios/auditoria-seguranca/`, `docs/relatorios/auditoria-ux/`, `docs/relatorios/auditoria-reuso/` (`00-resumo-executivo.md`), `openspec/roadmap.md`, `openspec/matriz-requisitos.md`, código real. | Lote ordenado em `.agents/handoff.md`, atualizações em `openspec/roadmap.md` (Mapa Macro + 1 fatia imediata) e `openspec/radar-oportunidades.md`. |
| `refinar-ideia` (`/refinar`, `/linear-inbox`) | Congela código, poda escopo de ideia avulsa/Linear e decide onde encaixá-la. | Ao surgir nova ideia ou nota do Linear no meio de uma fatia. | Para corrigir bug da fatia atual (use `/fix` ou `/debug`). | `openspec/roadmap.md`, `openspec/radar-oportunidades.md`, Linear (se ativo). | Subfatia podada ou item estacionado em `openspec/radar-oportunidades.md`. |
| `explorar-produto` (`/explorar`, `/evoluir`) | Conselho de 3 especialistas *read-only* em modo divergente: mercado, ouro barato e UX. | Sob demanda, para pensar V2 e apostas "efeito uau" sem mexer no código. | Nunca automático no ciclo; para diagnóstico exaustivo use `/auditar-produto`. | `openspec/project.md`, `openspec/radar-oportunidades.md`, código real. | Artefato `exploracao-produto-AAAA-MM-DD.md` e entradas em `openspec/radar-oportunidades.md`. |

### Fase C — Execução, Depuração e Qualidade de Engenharia

| Skill & Comando | O que faz | Quando usar | Quando não usar | O que lê | O que gera |
|---|---|---|---|---|---|
| `ciclo-especificacao` (`/proxima-fatia`, `/fix`) | Conduz `Via 1a /fix` ou `Via 2` completa (delta OpenSpec → Gate 1 com Intenção Visual → Test-First → Prova visual e interativa por escolha explícita ao tocar UI → Gate 2 → archive). | Para implementar qualquer feature ou correção com código de produção. | Durante auditorias com código congelado. | `openspec/roadmap.md`, delta ativo, `constitution.md`. | Delta em `openspec/changes/<fatia>/`, `plano-fatia-XX.md`, código/testes e `entrega-fatia-XX.md`. |
| `depuracao-sistematica` (`/debug`) | Protocolo científico em 4 fases (reprodução, evidência, causa raiz, roteamento) com código congelado. | Sob demanda ou **obrigatório na 2ª falha consecutiva** antes da 3ª tentativa. | Como chute sem ler logs/erro real. | Logs, stack trace, testes falhando e arquivos envolvidos. | Diagnóstico de causa raiz, `.agents/handoff.md` (opcional) e entrada em `docs/aprendizados.md`. |
| `revisar-fatia` (`/revisar`) | Inspetor Forense cego compara `git diff` contra o plano/roadmap e trava deriva ou teatralidade. | Antes do Gate 2 em entregas críticas ou quando houver suspeita de desvio. | Em ajuste cosmético mínimo de texto (`Via 1b`). | `git diff`, `openspec/roadmap.md`, `openspec/changes/<fatia>/`, `docs/arquitetura.md`. | Parecer factual de conformidade para corrigir desvios antes do commit. |
| `reuso-e-modularizacao` (`/auditar-reuso`) | Subagente *read-only* audita estilos desalinhados, convergência para o componente mais robusto, duplicação de lógica/UI, código morto e monólitos (`<= 350` linhas úteis). | Quando UI/módulos crescerem ou quiser enxugar, uniformizar e reduzir código duplicado. | Em projeto vazio antes da primeira tela/módulo. | Código-fonte, `docs/identidade-visual.md`, `docs/catalogo-reuso.md`, `docs/arquitetura.md` e `docs/relatorios/decisoes-triagem.md`. | Relatório em `docs/relatorios/auditoria-reuso/<AAAA-MM-DD>/00-resumo-executivo.md` e proposta `Via 1.5`. |

### Fase D — Vistoria Visual, Produto, Analytics e Segurança

| Skill & Comando | O que faz | Quando usar | Quando não usar | O que lê | O que gera |
|---|---|---|---|---|---|
| `vistoria-ui` (`/vistoria-ui`, `/auditar-ui`) | Navega página a página no browser com Painel de 3 papéis *read-only* (Design Anti-AI-Slop, QA/Copy, Segurança UI) e gera prompts de redesign por rota. | Pré-release ou após mudanças grandes em todo o app (a checagem cirúrgica da fatia já ocorre antes do Gate 2). | Em APIs headless sem interface visual. | App rodando no browser, prints, rotas e `docs/catalogo-reuso.md`. | Relatórios em `docs/relatorios/vistoria-ui/<AAAA-MM-DD>/` (com `prints/` no `.gitignore`) e `.agents/prompts-ui/NN-slug.txt`. |
| `preparar-prompt-ui` (`/preparar-prompt-ui`, `/prompt-stitch`) | Localiza arquivos da tela, redige orientações precisas e empacota o código literal em `.agents/prompts-ui/` com 0 tokens no chat. | Ao querer redesenhar uma tela no Google Stitch e propagar o estilo pelo sistema em branch isolada. | Quando a tela ainda não existe em código. | Arquivos da rota, componentes e `docs/catalogo-reuso.md`. | Pacote pronto em `.agents/prompts-ui/<slug>.txt` (via `scripts/gerar-prompt-ui.mjs`). |
| `auditoria-produto` (`/auditar-produto`) | Painel de 4 papéis *read-only* cruza telas, schemas e concorrentes (Tier 1/2, navegação, fluxos, 3 eixos de dados ociosos). | Para descobrir o que falta no produto, menus mal posicionados e métricas desperdiçadas. | Para consertar botão quebrado ou CSS (use `/vistoria-ui`). | Dossiê de `docs/relatorios/vistoria-ui/`, schemas/models e pesquisa web viva. | 6 relatórios em `docs/relatorios/auditoria-produto/<AAAA-MM-DD>/` roteados para radar/roadmap. |
| `auditoria-ux-analytics` (`/auditar-ux`) | Configura PostHog ou Clarity sob demanda (LGPD/CSP) e analisa funis/heatmaps reais com código congelado. | Quando precisar medir comportamento real ou instrumentar o plano de eventos. | No Gate 0 sem pedido explícito (evita bloat e rastreamento prematuro). | Plano de eventos, código de tracking, métricas PostHog/Clarity. | Relatório em `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md` e integração LGPD/CSP. |
| `auditoria-seguranca` (`/auditar-seguranca`) | Audita 29 controles AppSec (Auth, IDOR, XSS, CSRF, segredos, logs, CVEs, resiliência) e linguagem humana na UI. | Antes de deploy/produção ou após mexer em auth, pagamentos, uploads e APIs. | Para ajustes visuais puros sem lógica ou dados. | Rotas, middlewares, `.env.example`, schemas, configs e textos de UI. | Relatório em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` e correções roteadas por severidade. |

### Fase E — Manutenção do Protocolo

| Skill & Comando | O que faz | Quando usar | Quando não usar | O que lê | O que gera |
|---|---|---|---|---|---|
| `atualizar-governanca` (`/atualizar-governanca`) | Guia a atualização segura via `copier update` preservando arquivos protegidos do projeto. | Quando sair nova versão da governança e quiser atualizar este repositório. | Com working tree sujo (commite ou faça stash antes). | `.copier-answers.yml` e histórico Git local. | Regras, scripts, skills e este guia atualizados via merge 3-way. |

---

## 4. Mapa Completo de Documentos, Regras e Artefatos

### 4.1. Núcleo Constitucional, Configurações e Regras Modulares

| Caminho | Para que serve | Quem atualiza | Quando você lê | Vai pro Git? |
|---|---|---|---|---|
| `AGENTS.md` | Ponto de entrada universal para qualquer IA: invariantes `P0`, gates e tabela de comandos `/`. | Governança (`copier update`) + humano na seção do projeto | Ao configurar comandos locais ou revisar regras. | Sim |
| `constitution.md` | Lei suprema do repositório em 3 Faixas de severidade (14 Artigos auditados por scripts e hooks). | Governança (`copier update`) + exceções explícitas da stack | Quando precisar entender por que uma trava bloqueou um commit. | Sim |
| `CHANGELOG.md` | Histórico cronológico de versões e entregas (Keep a Changelog / SemVer). | Agente no Gate 2 / humano em releases | Para conferir o que entrou em cada release. | Sim |
| `README.md` | Cartão de visitas do projeto com visão geral, comandos e índice de documentos vivos. | Humano / agente no Gate 0 (protegido no Copier) | No onboarding ou para consultar links rápidos do projeto. | Sim |
| `lefthook.yml` | Hooks Git locais (`pre-commit`, `commit-msg`, `pre-push`, `post-commit`) com auditoria e testes. | Governança (`copier update`) | Ao investigar por que um commit/push local foi bloqueado. | Sim |
| `.github/workflows/ci.yml` | Esteira remota no GitHub Actions (Gitleaks, `commit-msg`, OpenSpec, `--ci` e testes poliglotas). | Governança (`copier update`) | Ao depurar falhas de CI em Pull Requests ou pushes. | Sim |
| `.github/pull_request_template.md` | Checklist de revisão e evidências para abertura de Pull Requests (`branch-por-fatia`). | Governança (`copier update`) | Ao abrir ou revisar um Pull Request. | Sim |
| `.env.example` | Contrato público de variáveis de ambiente esperadas (sem segredos reais). | Humano / agente ao introduzir variável nova | Ao configurar o ambiente local (`.env`). | Sim |
| `.gitattributes` / `.gitignore` | Normalização de quebras de linha (LF/CRLF) e exclusão de segredos, prints e artefatos efêmeros. | Governança (inicial) + projeto | Ao adicionar novos arquivos ignorados ou corrigir fim de linha. | Sim |
| `.agents/hooks.json` | Lifecycle hooks (`PreToolUse`, `PostToolUse`, `PreCompact`, `SessionStart`) do agente. | Governança (`copier update`) | Raramente; apenas ao depurar hooks do agente. | Sim |
| `.mcp.json` | Lista enxuta de servidores MCP configurados para o projeto (ex.: Linear, Playwright). | Humano / agente sob demanda | Ao ativar ou trocar integrações MCP. | Sim |
| `.agents/rules/web-ui-pwa.md` | Regras de UI responsiva 320px+, PWA, estados assíncronos, contratos e linguagem humana. | Governança (`copier update`) | Quando revisar padrões de frontend. | Sim |
| `.agents/rules/backend-seguranca-dados.md` | Zero-Trust, anti-IDOR, ACID, anti-mock de banco, *expand-and-contract* e observabilidade. | Governança (`copier update`) | Quando revisar APIs, banco e segurança. | Sim |
| `.agents/rules/jogos-engines.md` | Regras de desacoplamento lógica/renderização e testes headless para jogos (quando perfil `jogo` ativo). | Governança (`copier update`) | Apenas em projetos de jogos. | Sim |
| `.agents/rules/linear-mcp.md` | Handshake `whoami` e isolamento na Tríade de Âncora do Linear (quando perfil Linear ativo). | Governança (`copier update`) | Ao usar integração com Linear. | Sim |

### 4.2. OpenSpec — Planejamento e Especificações (`openspec/`)

| Caminho | Para que serve | Quem atualiza | Quando você lê | Vai pro Git? |
|---|---|---|---|---|
| `openspec/config.yaml` | Schema spec-driven que define regras e estrutura mínima dos deltas. | Governança (`copier update`) | Apenas se precisar ajustar o workflow OpenSpec. | Sim |
| `openspec/project.md` | Visão polida do produto, fora de escopo, stack e âncora Linear. | Humano + agente no Gate 0 / `/mapear-projeto` | Sempre que alinhar visão de produto ou onboarding. | Sim |
| `openspec/roadmap.md` | Invariantes Globais, Mapa Macro de Capacidades e fila cirúrgica (*Rolling Wave*). | Gate 0, `/fatiar` e Gate 2 (`[x]`) | Para ver o que já foi entregue e o que vem a seguir. | Sim |
| `openspec/matriz-requisitos.md` | Rastreabilidade ponta-a-ponta (`REQ-01..NN`) ligando conhecimento a provas em código/teste. | `/sintetizar`, `/fatiar` e Gate 2 | Em projetos médios/grandes para auditar cobertura real. | Sim |
| `openspec/radar-oportunidades.md` | Estacionamento de ideias V2, concorrentes e refatorações sem poluir o roadmap ativo. | `/explorar`, `/refinar`, `/auditar-produto` | Ao decidir futuras evoluções pós-MVP. | Sim |
| `openspec/specs/` | Especificações vivas consolidadas automaticamente após cada fatia concluída. | Automático via `openspec archive` no Gate 2 | Quando quiser consultar o comportamento oficial entregue. | Sim |
| `openspec/changes/` | Pasta do delta ativo em desenvolvimento (e histórico arquivado em `archive/`). | `/proxima-fatia` e `openspec archive` | Durante o Gate 1 e Gate 2 da fatia atual. | Sim |

### 4.3. Documentação Viva do Projeto (`docs/`)

| Caminho | Para que serve | Quem atualiza | Quando você lê | Vai pro Git? |
|---|---|---|---|---|
| `docs/guia-skills-e-documentos.md` | Este guia de referência humana cobrindo comandos, skills, regras e documentos. | Governança (`copier update` automático) | Sempre que tiver dúvida de qual comando ou arquivo usar. | Sim |
| `docs/identidade-visual.md` | Assinatura visual oficial **RR Vector** (logo SVG imutável, paleta Preto Obsidiana + Ouro Imperial, tipografia, coreografia de animações e flag `white-label` na §8). | Governança (`copier update` automático) + projeto na §8 | No Gate 0, Gate 1 de UI, `/vistoria-ui` e `/preparar-prompt-ui`. | Sim |
| `docs/arquitetura.md` | Diagramas C4, `erDiagram`, Glossário e **§5 Mapa Físico de Módulos**. | Gate 0, `/mapear-projeto` e mudanças estruturais/banco | Ao entender a arquitetura ou revisar módulos. | Sim |
| `docs/catalogo-reuso.md` | Inventário de tokens visuais/movimento e componentes reutilizáveis (anti-duplicação). | Agente após Fatia 01 / `/auditar-reuso` | Ao revisar uniformidade de UI e utilitários. | Sim |
| `docs/particularidades.md` | Portas locais, limites de provedores/planos, webhooks e regras de domínio não-óbvias. | Humano + agente ao descobrir restrições reais | Ao configurar ambiente ou revisar integrações externas. | Sim |
| `docs/runbook.md` | Deploy, *smoke check* pós-deploy, migrations/rollback e checklist de Go-Live. | Gate 0, Onboarding e fatias de infra/deploy | Antes de publicar em produção ou agir em incidente. | Sim |
| `docs/aprendizados.md` | Diário de cicatrizes empíricas e armadilhas superadas para o agente não repetir erros. | Agente/humano via `/aprendizado` ou após `/debug` | Periodicamente ou quando um erro recorrente surgir. | Sim |
| `docs/preferencias.md` | Memória enxuta (≤ 50 linhas) com preferências operacionais e estéticas do mantenedor herdadas por qualquer IA. | Humano/agente via `/preferencia` (com confirmação) | No Gate 0/1 ou sempre que ajustar seu estilo de trabalho. | Sim |
| `docs/entregas/` | Resumos persistentes de cada fatia (`fatia-XX-<slug>.md`) em linguagem natural e prática (o que mudou, onde usar e como testar). | Agente no Gate 2 (trava determinística no archive) | Sempre que quiser consultar o que foi entregue sem depender do histórico de chat. | Sim |
| `docs/adr/0000-usar-madr.md` | ADR fundacional explicando o padrão MADR adotado para decisões arquiteturais. | Governança (inicial) | Na primeira consulta sobre como registrar ADRs. | Sim |
| `docs/adr/template.md` | Modelo padrão MADR para criar novos Registros de Decisão de Arquitetura. | Agente/humano ao criar novo ADR | Como base ao formalizar decisão estrutural no Gate 1. | Sim |
| `docs/conhecimento/INDICE.md` | Índice mestre do livro vivo de domínio criado nas mesas de descoberta. | `/descobrir` (`/mesa`) quando autorizado | Para navegar regras de negócio consolidadas. | Sim |
| `docs/conhecimento/materiais/` | Pasta onde você deposita livros, PDFs ou anotações brutas para síntese. | Humano | Ao preparar entrada para rodar `/sintetizar`. | Sim |

### 4.4. Relatórios Sob Demanda e Artefatos Efêmeros

| Artefato / Pasta | Para que serve | Quem atualiza | Quando você lê | Vai pro Git? |
|---|---|---|---|---|
| `docs/relatorios/feedback-governanca/` | Registro de atritos, falsos positivos ou ambiguidades da própria governança para correção na matriz. | Agente no Gate 2 (só se houve atrito) | Para levar melhorias empíricas ao repositório `governanca-agentica`. | Opcional |
| `docs/relatorios/revisao-conhecimento/` | Parecer consolidado (`00-`) + os 3 pareceres individuais completos (`01-`, `02-`, `03-`) persistidos em disco. | `/revisar-conhecimento` | Sempre que quiser consultar os relatórios completos da revisão. | Sim (persistente) |
| `docs/relatorios/vistoria-ui/` | Dossiê visual/funcional página a página e resumo com nota Design vs. AI Slop. | `/vistoria-ui` (`/auditar-ui`) | Após auditoria de UI (pasta `prints/` fica no `.gitignore`). | Opcional (prints não) |
| `docs/relatorios/auditoria-produto/` | Diagnóstico de mercado, navegação `De → Para → Por quê`, fluxos e dados ociosos. | `/auditar-produto` | Para decidir próximas fatias (pasta `prints/` fica no `.gitignore`). | Opcional (prints não) |
| `docs/relatorios/auditoria-seguranca/` | Parecer consolidado (`00-resumo-executivo.md`) com vulnerabilidades AppSec e linguagem humana. | `/auditar-seguranca` | Para priorizar correções ou ingerir via `/planejar-auditoria`. | Opcional |
| `docs/relatorios/auditoria-ux/` | Diagnóstico quantitativo de fricção UX/analytics (`00-resumo-executivo.md`) sob LGPD/CSP. | `/auditar-ux` | Para priorizar melhorias de UX ou ingerir via `/planejar-auditoria`. | Opcional |
| `docs/relatorios/auditoria-reuso/` | Diagnóstico estrutural de estilos desalinhados, convergência para componentes mais robustos, lógica duplicada, código morto e monólitos (`00-resumo-executivo.md`). | `/auditar-reuso` | Para enxugar e uniformizar o código ou ingerir via `/planejar-auditoria`. | Opcional |
| `docs/relatorios/decisoes-triagem.md` | Memória persistente de achados aceitos/descartados ou falsos positivos já julgados nas auditorias. | `/planejar-auditoria` (lido pelas 5 skills de auditoria) | Ao revisar por que um achado foi descartado em auditorias anteriores. | Opcional |
| `docs/relatorios/entregas/<fatia>/prints/` | Screenshots locais da tela e de cada modal/drawer alterado em `1280px+` e `320px`. | Agente no Gate 2 (`web-ui`) | Como prova visual local da entrega (pasta `prints/` fica no `.gitignore`). | Não |
| `.agents/handoff.md` | Continuidade efêmera de sessão quando não há delta ativo em `openspec/changes/`. | Agente / `PreCompact` / `/debug` (limpo no Gate 2) | Raramente; lido automaticamente via `/retomar`. | Não (`.gitignore`) |
| `.agents/prompts-ui/` | Pacotes prontos (`<slug>.txt` ou `NN-slug.txt`) com orientação + código literal para Google Stitch. | `/preparar-prompt-ui` e `/vistoria-ui` (via `scripts/gerar-prompt-ui.mjs`) | Para abrir, copiar (`Ctrl+A` → `Ctrl+C`) e colar no Stitch sem gastar tokens no chat. | Não (`.gitignore`) |
| `plano-fatia-XX.md` | Artefato da conversa apresentado no **Gate 1** com escopo, arquivos e plano de testes. | Agente no Gate 1 | Para aprovar ou ajustar o plano antes de o agente codar. | Não (artefato de chat) |
| `entrega-fatia-XX.md` | Artefato da conversa apresentado no **Gate 2** com evidências, roteiro humano e válvulas. | Agente no Gate 2 | Para testar na prática e autorizar o commit final. | Não (artefato de chat) |
| `exploracao-produto-AAAA-MM-DD.md` | Síntese em 4 quadrantes gerada ao final de uma sessão divergente. | `/explorar` (`/evoluir`) | Para escolher ideias que vão ao radar ou ao `/fatiar`. | Não (artefato de chat) |
| `scripts/verificar-governanca.mjs` / `scripts/validar-commit-msg.mjs` / `scripts/hook-agente.mjs` | Motor determinístico central (auditoria de código/OpenSpec/cerimônia, `commit-msg` PT-BR e hooks do agente). | Governança (`copier update`) | Acionados automaticamente pelo Lefthook, CI e hooks do agente. | Sim |
| `scripts/painel-projeto.mjs` / `abrir-painel.bat` / `scripts/gerar-prompt-ui.mjs` / `scripts/varrer-segredos.mjs` | Painel web local de métricas Git/tokens, gerador zero-tokens de prompts UI e varredura preventiva de vazamentos de `.env`. | Governança (`copier update`) | Sob demanda via CLI ou dois cliques em `abrir-painel.bat`. | Sim |
| `abrir-sistema.bat` (e `.sh` se multi-OS) | Lançador idempotente por 2 cliques do próprio aplicativo (`.env`, Docker/banco, deps, migrations + seed, app e navegador). | Agente na fundação/Brownfield e mantido no Gate 2 | Sempre que for testar o sistema localmente com dois cliques. | Sim |

