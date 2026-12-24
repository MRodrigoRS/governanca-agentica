---
name: inicializar-stack
description: Use quando iniciar um repositório Greenfield sem produto/stack definidos para conduzir entrevista via grill-me, escolher stack/VPS/MCPs do catálogo oficial e consolidar Invariantes Globais, Mapa Macro e fatia-01-fundacao no Gate 0. Não use para repositórios já existentes com código (/mapear-projeto) nem para fatiar ou implementar fatias seguintes (/fatiar, /proxima-fatia).
---

# Skill: Inicializar Stack, Mapa de Capacidades e Fundação (Gate 0)

Esta skill orienta o agente na configuração inicial de um repositório novo (greenfield) ou quando houver **ausência de produto/stack definidos**. O papel do agente aqui é atuar como **Arquiteto de Produto e Engenheiro Principal**: ao detectar ausência de produto, **ative automaticamente `.agents/skills/mesa-de-descoberta/SKILL.md`** em conjunto com esta skill para conduzir uma entrevista profunda e contínua via protocolo **`grill-me`** + lentes multi-especialistas, consolidando cada bloco de conhecimento em `docs/conhecimento/` (com permissão explícita humana) antes de escolher a stack + infraestrutura e consolidar os **Invariantes Globais + Mapa Macro de Capacidades + `fatia-01-fundacao`** (deixando as fatias seguintes para descoberta cirúrgica Just-in-Time via `.agents/skills/planejar-proxima-fatia/SKILL.md`).

---

## Passo 1 — Entrevista Investigativa Profunda e Contínua (Integrada à Mesa de Descoberta)

> **PROIBIÇÃO DE ENTREVISTA PASSIVA OU SUPERFICIAL:** Nunca se limite a um questionário de 1 mensagem nem a um monólogo que presume regras sem perguntar. Ao detectar ausência de produto/stack, opere em **modo contínuo** (integrado a `.agents/skills/mesa-de-descoberta/SKILL.md`) usando o protocolo **`grill-me` / `grilling`**:
> 1. Mapeie o sistema como uma **árvore de decisões** (*design tree*) sob lentes especialistas (`[Produto]`, `[Arquitetura]`, `[Dados & Escala]`, `[Segurança]`, `[UX]`, `[Negócio]`).
> 2. Os tópicos abaixo são **eixos progressivos (sem teto artificial de 3 rodadas)**: continue abrindo novas rodadas de perguntas e aprofundamento enquanto houver pontos abertos ou o usuário quiser escalar o produto.
> 3. Em cada rodada, numere as perguntas da fronteira e forneça **sempre** sua **resposta recomendada pré-mastigada com justificativa técnica** (`➡️`), formulada para que um "concordo" ou "sim" aceite a recomendação.
> 4. Aguarde as respostas do humano antes de abrir o próximo ramo.
> 5. **Regra Anti-Amnésia e Anti-Alucinação (Cristalização Incremental):** Sempre que você e o usuário chegarem a uma conclusão sólida sobre um tema durante a entrevista, proponha em 1–2 linhas extrair aquele consenso para um arquivo separado `docs/conhecimento/<NN>-<slug>.md` e atualizar `docs/conhecimento/INDICE.md` — gravando somente após **permissão explícita** do humano. Assim nenhum detalhe já esclarecido se perde no histórico do chat.

### Eixo 1: Visão Central, Ator e Fronteiras de Domínio
O agente escuta a intenção inicial do usuário e abre as primeiras perguntas da fronteira:
- **Q1 — Problema & Ator Central:** Quem opera a aplicação e qual a dor primária resolvida de ponta a ponta?
- **Q2 — Canal & Portabilidade:** SaaS Web Fullstack, Programa Desktop, App Mobile, API pura ou CLI? (Se Web, exigir mobile-first 320px+ e PWA inato — Artigo 6).
- **Q3 — Automações e Comportamentos Assíncronos:** O que deve rodar sozinho por trás dos panos (IA, filas, cron jobs, webhooks, eventos)?

*Formato mandatório da rodada (`grill-me` — `❓` + recomendação `➡️` com justificativa técnica):*
> `❓ **Q1 — Canal/Arquitetura:** ...`
> `➡️ Recomendo <opção> porque <justificativa técnica> (ex.: Web SaaS mobile-first 320px+ com PWA inato ou chave organizacao_id desde o Gate 0).`

### Eixo 2: Desafio Crítico, Casos de Borda e Poda de Exageros
Com as respostas do Eixo 1 assentadas (aprofundadas em quantas rodadas forem necessárias), o agente avança a fronteira para os pontos cegos que o humano normalmente não antecipa:
- **Falhas de Conexão e Serviços Externos:** O que acontece se o gateway falhar, a IA alucinar ou o webhook chegar duplicado?
- **Permissões e Colisões:** Papéis de acesso e comportamentos quando dois usuários alteram o mesmo dado simultaneamente.
- **Poda Construtiva (MVP Cirúrgico):** O agente recomenda o corte imediato de features acessórias (relatórios avançados, conciliações raras, customizações excessivas) que adicionariam 80% de esforço para < 20% de valor inicial. Registra os cortes na seção *"Fora de Escopo / Descartado no Polimento"* de `openspec/project.md` (mantendo hipóteses futuras maduras preservadas em `docs/conhecimento/`).

### Eixo 3: Tradução Invisível para Arquitetura, Stack, VPS e MCPs (com Pesquisa Viva)
Com as decisões de produto fechadas, o agente conduz **Pesquisa Viva Obrigatória** (`context7`, `/llms.txt` ou busca web) usando [references/catalogo-stacks.md](references/catalogo-stacks.md) como **ponto de partida vivo** (nunca uma lista fechada ou resposta só de memória de treinamento):
- **Validação de Versões, Segurança e Mercado:** Confirme versões estáveis atuais, recomendações recentes do ecossistema, postura de segurança e eventuais pré-requisitos de toolchain nativa (ex.: MSVC/WebView2/`webkit2gtk` no Tauri v2) antes de recomendar.
- **Stack Recomendada e Alternativa:** Framework, banco de dados relacional (Postgres/SQLite), filas/tempo real, design system e **nível de arquitetura proporcional** (CRUD simples → Monólito Modular com adaptadores nos serviços externos → Hexagonal completa sob demanda, conforme [references/catalogo-stacks.md](references/catalogo-stacks.md) §9B e `docs/arquitetura.md` §6 — sempre de forma **evolutiva**, sem forçar infraestrutura pesada no dia 1).
- **Operação Assistida e MCPs:** Hospedagem (Docker + Coolify/Dokploy via SSH ou Supabase/Railway) e ferramentas determinísticas de operação.
- **Justificativa Anti-Brinquedo:** Demonstra conformidade estrita com o Artigo 1 da `constitution.md` e lista as fontes consultadas (ou declara ambiente offline).

---

## Passo 2 — Invariantes Globais, Mapa Macro de Capacidades e `fatia-01-fundacao` (`openspec/roadmap.md`)

> **TRAVA ANTI-AMNÉSIA E ANTI-ALUCINAÇÃO (LEITURA FÍSICA OBRIGATÓRIA):**
> Antes de redigir `openspec/project.md` ou `openspec/roadmap.md`, é **expressamente proibido tentar lembrar de cabeça** o que foi decidido ao longo da entrevista no chat. Você **DEVE ler fisicamente** `docs/conhecimento/INDICE.md` e **todos os capítulos consolidados** em `docs/conhecimento/<NN>-<slug>.md` (se existirem), citando-os como fonte para impedir esquecimentos e alucinações no plano. Se o livro ultrapassar **8 arquivos** ou houver insumos em `docs/conhecimento/materiais/`, **acione automaticamente `.agents/skills/sintetizar-conhecimento/SKILL.md`** (`/sintetizar`) para consolidar tudo via *Map-Reduce* sem estourar a janela de contexto.

> **PROIBIDO PRÉ-FABRICAR FATIAS NO ESCURO (`fatia-02`..`fatia-N`):**
> Nunca gere dezenas de blocos `fatia-02`, `fatia-03`... antes de existir código real. Consolide o horizonte macro sem engessar cortes futuros; as fatias seguintes serão fatiadas **uma por vez** sobre o código real por `.agents/skills/planejar-proxima-fatia/SKILL.md` (`/fatiar`).

Antes de fechar o Gate 0, o agente **DEVE** consolidar em `openspec/roadmap.md` as 3 camadas do modelo híbrido:

1. **`## 1. Invariantes Globais do Gate 0`:** Tabela contendo decisões transversais inegociáveis (impedindo miopia estrutural nas fatias futuras):
   - Chave de Isolamento / Multi-tenancy (ex.: `organizacao_id` em todas as tabelas)
   - Modelo de Autenticação e Papéis (ex.: Supabase Auth / JWT com RBAC)
   - Filas, Tempo Real e Eventos Assíncronos (ex.: Redis + BullMQ)
   - Entidades Estruturantes do Domínio (nomes em PT-BR)
   - Convenção de Identificadores (ex.: UUID v4)
   - Trilha de Auditoria (*Audit Log*), Histórico Consultável (`antes`/`depois` genérico na mesma transação ACID para entidades de domínio) e LGPD (quando houver dados pessoais, financeiros, administrativos ou multi-tenant)
   - Painel Geral Super ADM (`SUPER_ADMIN` separado de `ADMIN` de tenant, bootstrap seguro via seed/CLI/env e consulta ao histórico global — condicional a sistemas multi-usuário ou SaaS)
2. **`## 2. Mapa Macro de Capacidades`:** Tabela leve listando os domínios/capacidades aprovados do produto, ligados aos capítulos de `docs/conhecimento/` (ou `openspec/project.md`), suas macrodependências (`Depende de`) e `Status` (`Em fila`), além dos cortes explícitos mantidos em `openspec/project.md` (*Fora de Escopo*).
3. **`## 3. Fila Executável de Fatias (Rolling Wave Cirúrgico)`:** No Gate 0, grave **apenas `### [ ] fatia-01-fundacao`** com todas as âncoras obrigatórias:
   - `Depende de:` Nenhuma
   - `Objetivo de Valor:` Base tipada, persistência, chaves invariantes, autenticação inicial e tokens base (em projetos visuais/jogos, traduzir os tokens oficiais de `docs/identidade-visual.md` para a stack escolhida e registrar os ponteiros em `docs/catalogo-reuso.md` conforme Artigo 14)
   - `Entidades/Contratos Tocados:`
   - `O que ENTRA:`
   - `O que FICA DE FORA:`
4. **Especificação Técnica Profunda Just-in-Time:** Contratos de API, schemas Zod/Pydantic, estados assíncronos de UI e tarefas Test-First nascem exclusivamente ao abrir o delta da fatia em `openspec/changes/fatia-XX-<slug>/` (eliminando a escrita duplicada).

---

## Passo 3 — Gate 0 (Aprovação Humana da Stack, Invariantes e Mapa de Capacidades)

> **PARADA OBRIGATÓRIA:** É expressamente proibido rodar comandos de instalação da stack sem a confirmação explícita do humano.
> Apresente ao humano:
> 1. O resumo do escopo polido (o que entra e o que foi descartado).
> 2. A stack e estratégia de hospedagem/MCPs recomendadas.
> 3. Os Invariantes Globais, o Mapa Macro de Capacidades e a `fatia-01-fundacao` registrados em `openspec/roadmap.md`.
> Pergunte: *"Você aprova esta stack, os Invariantes Globais, o Mapa Macro de Capacidades e a `fatia-01-fundacao` para inicializarmos o projeto?"*

---

## Passo 4 — Execução do Scaffolding Oficial

Após a aprovação no Gate 0:
1. Verifique a documentação oficial recente da ferramenta para garantir o comando correto.
2. Execute o CLI oficial da stack selecionada.
3. Se o CLI criar uma subpasta, mova os arquivos necessários para a raiz do repositório, garantindo que os arquivos da governança (`AGENTS.md`, `constitution.md`, `openspec/`, `scripts/`, `docs/adr/`, `lefthook.yml`) sejam preservados intactos.

---

## Passo 5 — Prova de Saúde da Base, OpenSpec e Ativação dos Hooks

Imediatamente após a instalação:
1. Instale as dependências com o gerenciador de pacotes da stack.
2. Inicialize as integrações nativas de ferramentas do **OpenSpec v2** no Padrão Universal (`AGENTS.md` + `.agents/`) para gerar as skills `/openspec-*` (incluindo `openspec-verify-change`):
   ```bash
   npx --yes @fission-ai/openspec init --tools antigravity,agents --no-animation --no-copilot-cloud
   ```
3. Instale **seletivamente (`--skill`)** apenas as Agent Skills oficiais correspondentes à stack realmente adotada agora via `skills.sh` (com instalação **evolutiva**: novas skills de stack entram apenas nas fatias futuras em que a tecnologia for adotada; nunca instale pacotes inteiros com ruído ou metodologias concorrentes de processo/segurança):
   ```bash
   # Base obrigatória (sempre):
   npx --yes skills add mattpocock/skills --skill grill-me grilling -y
   # Condicionais por perfil (instale SOMENTE o que o projeto usa agora — detalhes em references/catalogo-stacks.md §9B):
   npx --yes skills add supabase/agent-skills --skill supabase-postgres-best-practices -y   # Qualquer PostgreSQL
   npx --yes skills add supabase/agent-skills --skill supabase -y                           # Apenas plataforma Supabase
   npx --yes skills add vercel-labs/agent-skills --skill vercel-react-best-practices -y     # Apenas React / Next.js
   npx --yes skills add affaan-m/ecc --skill hexagonal-architecture -y                      # Apenas sob demanda (Nível 3)
   npx --yes skills find <tecnologia-da-stack>                                              # Demais ecossistemas
   ```
   - **Rastreabilidade & Atualização Deliberada:** versione no Git o `skills-lock.json` gerado nativamente pelo CLI (sem criar gerenciador próprio), registre o resumo na tabela *Skills Externas Instaladas* em `openspec/project.md`, **nunca edite** arquivos dentro de `.agents/skills/<skill-externa>/` e nunca atualize silenciosamente (`npx --yes skills check` → revisão → `npx --yes skills update`, ou `npx --yes skills install --frozen-lockfile` para restaurar).
   - **Precedência Explícita:** a Governança é a autoridade suprema de processo, Gates e segurança; em qualquer conflito entre skill externa e a Constituição/travas determinísticas (ex.: fakes unitários de `hexagonal-architecture` nunca substituem testes reais de banco do Artigo 2.6), **a governança vence** e o conflito deve ser registrado em `docs/particularidades.md` ou `docs/aprendizados.md`.
4. Ative os Git hooks determinísticos da governança executando `npx lefthook install`.
5. Execute a suíte de testes padrão da stack para comprovar que a base nasceu 100% verde.
6. Execute `node scripts/verificar-governanca.mjs` e o comando de build para assegurar que não há falhas estruturais nem violações.

---

## Passo 6 — Sedimentação da Documentação e Commit de Fundação (Marco 1)

1. Preencha as seções 1 e 2 de `openspec/project.md` (Visão Polida e Stack/MCPs; a Seção 3 permanece como ponteiro para `openspec/roadmap.md`), atualize a seção `## Comandos do Projeto` em `AGENTS.md` com os comandos reais da stack instalada, inicialize os diagramas C4, Glossário e **Seção 5 (`Mapa Físico de Módulos`)** em `docs/arquitetura.md`, os comandos base de operação/deploy em `docs/runbook.md`, a **Seção 8 (Variação Local / `assinatura_visivel`)** de `docs/identidade-visual.md` (quando projeto visual) e os ponteiros iniciais em `docs/catalogo-reuso.md`.
2. **Lançador por Dois Cliques (`abrir-sistema.bat`):** Gere `abrir-sistema.bat` na raiz do projeto (e `abrir-sistema.sh` apenas se o projeto também rodar em Linux/macOS) preparando o ambiente de forma **idempotente completa**: copiar `.env.example` para `.env` somente se `.env` não existir, subir serviços/Docker (se aplicável), instalar dependências caso faltem, aplicar migrations + seed idempotente, iniciar backend/frontend e abrir o navegador na URL local (quando web), usando `pause` em caso de erro para o usuário ler a falha antes de fechar a janela.
3. Atualize `CHANGELOG.md` na seção `### Adicionado` registrando a inicialização da stack e a sedimentação da documentação e fatiação inicial.
3. **Marco 1 da Rotina de Commits (Sedimentação e Fundação com Aprovação Humana — Artigo 11):**
   - Apresente ao humano a base instalada, os Invariantes Globais, o Mapa Macro de Capacidades e a `fatia-01-fundacao`.
   - Pergunte: *"A documentação inicial, stack, o Mapa Macro de Capacidades e `fatia-01-fundacao` em `openspec/roadmap.md` estão totalmente sedimentados e testados verdes. Você aprova a realização do nosso commit de fundação inicial?"*
   - **Somente após a aprovação humana explícita**, realize o commit de fundação:
     ```bash
     git add .
     git commit -m "feat(fundacao): inicializa projeto com stack <nome> e mapa de capacidades"
     ```
4. Informe o humano que a fundação está commitada e protegida, e **já apresente imediatamente a abertura da `fatia-01-fundacao`** (`npx --yes @fission-ai/openspec new change fatia-01-fundacao`) lendo o bloco correspondente em `openspec/roadmap.md`. Ao concluir a fundação (e cada entrega seguinte no Gate 2), acione `.agents/skills/planejar-proxima-fatia/SKILL.md` (`/fatiar`) para gerar `fatia-02-...` sobre o código real recém-criado.
