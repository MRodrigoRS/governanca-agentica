---
name: ciclo-especificacao
description: Conduz o desenvolvimento guiado por especificação (SDD) via OpenSpec, níveis de cerimônia (Via 1a /fix, Via 1b style, Via 1.5 Estrutural e Via 2 Feature), Test-First mandatório e Gates 1 e 2.
---

# Skill: Ciclo de Especificação e Desenvolvimento (SDD)

Esta skill orienta o agente em qualquer alteração de código no projeto, garantindo conformidade com a Constituição, níveis de cerimônia e Test-First com evidências.

---

## 1. Escolha do Nível de Cerimônia

Antes de iniciar, determine a via adequada conforme a Matriz de Cerimônia (D14 + D32):

### Via 1a — Correção Funcional Pontual (`fix`)
* **Quando usar:** Correção de bug de lógica ou cálculo.
* **Regra estrita:** Toca em **no máximo 3 arquivos de produção** (fora testes), **exige ao menos um arquivo de teste staged**, consulta `docs/catalogo-reuso.md` antes de tocar UI/cenas (Artigo 14) e **não altera** schemas de banco nem adiciona novos pacotes em `package.json`. Se a correção alterar comportamento/UX, contrato de dados ou parecer um remendo sobre dívida estrutural, **exponha o impacto e alinhe antes de codar** (atalho vs. correção estrutural). Quando tocar UI, exige checagem visual e interativa pontual da tela afetada antes do Gate 2.
* **Fluxo:** Diagnóstico → Alinhamento prévio (se não trivial) → Consulta a `docs/catalogo-reuso.md` (se UI/jogo) → Teste que reproduz a falha (**Vermelho**) → Código mínimo (**Verde**) → Prova de Runtime (visual/interativa se UI) → `CHANGELOG.md` em `### Corrigido` → (opcional, se houver mudança perceptível ao usuário: `docs/entregas/AAAA-MM-DD-fix-<slug>.md`) → Gate 2.

### Via 1b — Ajuste Estético / Copy (`style`)
* **Quando usar:** Ajuste de cores, fontes, classes CSS/Tailwind ou copy textual.
* **Regra estrita:** Toca em **no máximo 3 arquivos**, dispensa teste novo e **é isento da discussão pré-plano e do Gate 1** (ajustes puramente triviais/cosméticos), mas é inspecionada pela heurística anti-contrabando (linhas adicionadas em código não podem conter condicionais, hooks, handlers ou I/O). Quando houver navegador disponível, faça apenas uma conferência visual rápida da tela ajustada.

### Via 1.5 — Manutenção Estrutural Blindada (`refactor` / `perf` / `style` / `chore` / `build`)
* **Quando usar:** Refatoração interna que toque em **mais de 3 arquivos de produção** ou atualização/bump de versão de dependências já presentes em `package.json`.
* **Regra estrita:** Bloqueia terminantemente schemas ou migrações de banco, dependências inéditas, manifestos não-npm e linhas novas sob `### Adicionado` no `CHANGELOG.md`.
* **Handoff fora do OpenSpec:** Quando uma Via 1a, Via 1.5 ou plano de auditoria (`/auditar-seguranca`, `/auditar-ux`) precisar ser pausado ou compactado (`/compact`) antes do fechamento no Gate 2, registre o estado em `.agents/handoff.md` (campos `**Status:** Em andamento`, `**Contexto:**`, `**Hipótese / Tentativas:**`, `**Arquivos tocados:**`, `**Próximo passo:**`), que será injetado automaticamente pelo `SessionStart`.

### Via 2 — Ciclo Completo (Feature / Nova Capacidade de Domínio)
* **Quando usar:** Nova funcionalidade de produto, regras de negócio inéditas, pacotes novos, rotas de API ou alterações no banco de dados.
* **Fluxo:** Exige delta formal no OpenSpec (`openspec/changes/fatia-XX-<slug>/`), Gate 1, Test-First e Gate 2.

---

## 2. Via 2 — Seleção da Fatia e Criação do Delta de Mudança

1. **Consulte a Fila Executável (ou Acione o Fatiador Cirúrgico):** Leia `openspec/roadmap.md` e localize na Fila Executável uma fatia com status `[ ] Pendente` (ou a fatia solicitada pelo humano). **Se não houver nenhuma fatia `[ ] Pendente` na Seção 3 de `openspec/roadmap.md`**, acione obrigatoriamente `.agents/skills/planejar-proxima-fatia/SKILL.md` (`/fatiar`) para inspecionar livro + código real e aprovar/gravar a próxima fatia antes de rodar `npx --yes @fission-ai/openspec new change`.
2. **Leitura Física Obrigatória do Bloco da Fatia (Artigo 12 — Proibido Deduzir de Cabeça):**
   - É expressamente proibido resumir ou abrir delta com base apenas na memória da sessão. Execute a ferramenta de leitura física no bloco correspondente em `openspec/roadmap.md`.
   - Revise as 4 âncoras obrigatórias: `Depende de`, `Objetivo de Valor`, `O que ENTRA` e `O que FICA DE FORA`.
3. **Abra o Delta no OpenSpec:**
   ```bash
   npx --yes @fission-ai/openspec new change fatia-XX-<slug>
   ```
4. Preencha os arquivos da pasta criada em `openspec/changes/fatia-XX-<slug>/` atendendo aos cabeçalhos canônicos e linhas úteis mínimas auditados pela governança:
   - `proposal.md` (mín. 10 linhas): `## Por que` (ou `## Why`), `## O que muda` (ou `## What Changes`, citando explicitamente os `REQ-XX` atendidos quando `openspec/matriz-requisitos.md` existir) e `## Fica de Fora` (ou `## Out of Scope`).
   - `specs/<dominio>/spec.md`: Deltas com cabeçalhos oficiais (`## ADDED Requirements`), `### Requirement:` e cenários `#### Scenario:` contendo `WHEN` e `THEN` (`GIVEN` recomendado).
   - `design.md` (mín. 18 linhas): `## Contratos, Dados e Schemas`, `## Interface e Estados Assíncronos` (loading, empty, error, success, Toasts e Modais, matriz `Reutilizar vs. Extrair Novo` consultando `docs/catalogo-reuso.md` conforme Artigo 14, e **Intenção Visual** explícita com hierarquia da tela, tokens/componentes, **ações primárias vs. menu recolhível `...`, ícones clássicos com tooltip e ajuda contextual `?`** e diretrizes anti-AI-slop quando tocar UI — ou `Não se aplica: <motivo>`; **e, sempre que a fatia substituir ou refatorar tela/modal existente, tabela obrigatória `Legado → Novo` listando blocos, campos, cálculos auxiliares, escalas de cores e posição de controles, com justificativa explícita para itens adiados — auditada deterministicamente por `verificar-governanca.mjs` quando o delta declarar `Migração de UI` / `Refatoração de UI`**), e `## Regras de Negócio e Segurança` (incluindo registro explícito das **fontes consultadas** em docs vivas/segurança ou declaração de ambiente offline quando tocar bibliotecas, APIs externas ou autenticação).
   - `tasks.md` (mín. 12 linhas): Checklist `- [ ]` com marcação Test-First (`Vermelho` / `Red`), estruturado em **4 a 8 tarefas atômicas** por fatia (1 comportamento observável/`Scenario:`/`REQ-XX` por tarefa, evitando tanto tarefas genéricas quanto micro-fragmentação excessiva), cada linha declarando **onde** (arquivo/módulo), **o quê** (regra/comportamento) e **como provar** (asserção/teste real), além das seções obrigatórias `## Roteiro de Validação Prática` e `## Notas de Sessão` (decisões fora do plano, bloqueios e próximo passo acionável).
   - **Profundidade Integral (Zero Abreviamento):** Os limites de linhas do protocolo (`≤ 20` no chat, `≤ 130` em `AGENTS.md`, `≤ 350` em código) **não se aplicam** a `proposal.md`, `specs/`, `design.md`, `tasks.md` nem a `plano-fatia-XX.md`. Detalhe regras, contratos, validações e cenários por completo, sem abreviar com `"etc."`.
5. Marque o status da fatia como `[~] Em Andamento` em `openspec/roadmap.md` e os `REQ-XX` vinculados como `[~] Em andamento` em `openspec/matriz-requisitos.md` (se existir).

---

## 3. Discussão Pré-Plano Obrigatória, Check-up Arquitetural, Pesquisa Viva e ADR

> **Gate 1 em 2 tempos (Artigo 8 — Exceto Ajustes Triviais):** É proibido ir direto do roadmap para o plano fechado (`plano-fatia-XX.md`) no piloto automático. Antes de consolidar `design.md`/`tasks.md` e pedir `Proceed` no Gate 1:

1. **Check-up Ativo de Saúde Arquitetural:** Inspecione o trecho relacionado do repositório em busca de caminho vicioso, acoplamento excessivo, padrão atrasado ou dívida crítica. Se detectar problema estrutural, alerte o humano antes de construir em cima e proponha correção (`Via 1.5` ou ajuste no roadmap).
2. **Pesquisa Viva Obrigatória (Anti-Memória de Treinamento):** Quando a fatia envolver novas bibliotecas, APIs externas, autenticação ou configurações de segurança, consulte documentação viva (`context7`, `/llms.txt` ou busca web) para confirmar versões e práticas atuais, registrando as **fontes consultadas** em `design.md` (ou declarando honestamente se o ambiente estiver offline).
3. **Discussão Pré-Plano Obrigatória (`grill-me`):** Conduza uma rodada prévia de alinhamento expondo decisões em aberto, trade-offs técnicos, riscos e sua recomendação fundamentada (`➡️`) antes de fechar o plano para aprovação no Gate 1. *(Ajustes puramente triviais/cosméticos via `Via 1b` ficam isentos dessa cerimônia).*
4. **ADR (Decisão de Arquitetura):** Se a mudança introduzir um novo padrão estrutural, biblioteca fundamental ou modelo de persistência, crie um novo ADR em `docs/adr/` baseado em `template.md`.

---

## 4. Gate 1 — Aprovação do Plano da Fatia

> **PARADA OBRIGATÓRIA (Artigo 8 e Artigo 12.5):**
> Apresente a proposta, o desenho técnico e as tarefas da fatia atual (assegurando que todas as dúvidas e ambiguidades foram esgotadas no clarify/grill-me).
>
> **Apresentação por Artefato Interativo vs. Higiene de Chat:**
> - **Em harnesses com suporte a artefatos nativos (ex.: Antigravity):** É expressamente proibido despejar o plano longo em texto corrido no chat. Crie um artefato dedicado no diretório de artefatos denominado `plano-fatia-XX.md` com `RequestFeedback: true` (fornecendo o botão de ação e renderização rica de tabelas e diagramas). No chat, limite-se a uma mensagem concisa de no máximo 20 linhas apontando o link do artefato e fazendo a pergunta de parada.
> - **Em harnesses baseados em terminal/CLI puro (ex.: Claude Code, Cursor CLI):** Mantenha o chat estritamente conciso (≤ 20 linhas), destacando objetivo, escopo e apontando os caminhos físicos dos arquivos em `openspec/changes/fatia-XX-<slug>/`.
>
> Pergunte: *"Você aprova este plano e desenho técnico da Fatia XX para iniciarmos a implementação?"*
> **Nenhum código de produção deve ser escrito antes da aprovação do Gate 1.**
> 
> *(Sincronização Linear MCP):* Caso o MCP `linear` esteja configurado, execute o handshake mandatório `whoami` (Artigo 13) e, mediante confirmação prévia do humano, associe ou crie a issue correspondente no Linear (`[LIN-XXX] fatia-XXa-...`) e atualize seu estado para *In Progress*.
> 
> *(Fluxo Git Branch por Fatia):* Caso o projeto utilize o modo `fluxo_git: branch-por-fatia`, crie e migre para a branch da fatia antes de codificar (`git checkout -b feat/fatia-XX-<slug>`). No modo padrão `trunk`, permaneça na branch principal de desenvolvimento.

---

## 5. Implementação com Test-First Mandatório

> **RELEITURA PRÉ-CÓDIGO (Artigo 12):** Imediatamente antes de escrever o primeiro teste ou linha de código, o executor deve reler o bloco físico em `openspec/roadmap.md` e os arquivos do delta ativo para garantir fidelidade total aos contratos de dados, schemas e regras sem desvios de contexto.

Para cada item listado em `tasks.md`:
1. **Vermelho (Especificar):** Escreva o teste correspondente com asserções reais (sem `.only` ou testes ocos). Execute e capture o log da falha legítima.
2. **Verde (Faça Funcionar):** Implemente o código mínimo e direto de produção necessário para fazer o teste passar.
3. **Refatorar (Faça Direito):** Eleve a qualidade antes de ir para a próxima tarefa:
   - Reduza aninhamentos de `if/else` usando *early returns*;
   - Elimine trechos de código duplicados estruturalmente (DRY);
   - Garanta nomes de domínio em PT-BR (Artigo 10);
   - Teste mentalmente se a inversão de operadores quebraria o teste (prova de mutação).
4. **Circuit Breaker + `/debug` na 2ª Falha:** Ao atingir a **2ª falha consecutiva** no mesmo teste ou erro, congele edições especulativas e acione `.agents/skills/depuracao-sistematica/SKILL.md` (`/debug`) para provar a causa raiz antes da 3ª tentativa. Se a 3ª tentativa falhar, pare imediatamente, registre o bloqueio em `tasks.md` (`## Notas de Sessão`) ou em `.agents/handoff.md` e consulte o humano.

---

## 6. Gate 2 — Entrega com Evidências, Revisão Independente e Puxada da Próxima Fatia

Antes de finalizar a tarefa ou commit:
1. Valide a integridade do OpenSpec:
   ```bash
   npx --yes @fission-ai/openspec validate --all --no-interactive
   ```
2. Execute o auditor determinístico local:
   ```bash
   node scripts/verificar-governanca.mjs
   ```
3. Atualize o arquivo `CHANGELOG.md` na seção correspondente (`### Adicionado` ou `### Modificado`).
4. **Validação Determinística, Prova de Runtime Visual + Interativa e Auditoria Sob Demanda (Artigos 2, 8 e 12):** Execute a suíte completa de testes (`npm test`) comprovando aprovação verde **e** execute a **Prova de Runtime Pré-Gate 2** conforme o perfil do projeto (`web-ui`, `api-backend`, `cli-biblioteca`, `desktop`/`mobile`/`jogo`), registrando a saída real observada:
   - **Em `web-ui` (ou `Via 1a /fix` com UI) — Prova de Runtime Visual + Interativa (Escopo Cirúrgico da Fatia):** Uma **suíte E2E real** no navegador contra app e banco reais satisfaz a checagem funcional (`pageerror === 0`, HTTP e fluxos), mas **não** dispensa a inspeção visual. Priorize **1º Chrome/Chromium local** via Playwright MCP ou Playwright CLI → **2º driver/subagente nativo de navegador** do harness. Inspecione **apenas as rotas/componentes alterados pela fatia** — abrindo a tela e **cada modal/drawer alterado** — em desktop (`1280px+`) e mobile (`320px`/`375px`), conferindo contra a tabela `Legado → Novo` (quando houver legado), corrigindo hierarquia, contraste, alinhamento, *clipping*, overflow e estética *anti-AI-slop* antes do Gate 2, **e salvando os screenshots localmente** em `docs/relatorios/entregas/<fatia>/prints/` (ignorado no Git via `.gitignore`). Exercite também os botões, formulários (envio vazio/inválido), modais (`Escape`), toasts e estados assíncronos. Se não conseguir abrir ou acessar o navegador, aplique **Honestidade Radical**: declare o bloqueio e peça ao usuário para configurar o acesso/MCP ou validar pelo roteiro guiado (proibido fingir).
   - Para fatias críticas de alto risco, o usuário ou o agente podem acionar sob demanda a auditoria cega do Subagente Inspetor Forense através do comando `/revisar`.
5. **Apresentação do Gate 2 e Higiene de Contexto (Artigo 8 e Artigo 12.5):**
   - **Feedback Empírico para a Governança (somente se houve atrito):** Se durante a tarefa a própria governança (regras, skills, OpenSpec ou `scripts/`) causou erro, falso positivo ou ambiguidade que você precisou contornar/resolver localmente, **sem interromper o fluxo**, gere ao final em `docs/relatorios/feedback-governanca/AAAA-MM-DD-<slug>.md` (e como artefato de conversa quando suportado) um registro curto com: (a) versão da governança e perfil do projeto; (b) problema literal encontrado (arquivo/regra/script); (c) como foi contornado/resolvido localmente; e (d) sugestão objetiva de correção definitiva para a matriz `governanca-agentica`. Cite o caminho em 1 linha no `entrega-fatia-XX.md`. Em fatias normais sem atrito da governança, não gere nada.
   - **Em harnesses com suporte a artefatos (ex.: Antigravity):** Crie um artefato dedicado `entrega-fatia-XX.md` contendo o relatório completo de entrega, comprovação dos testes executados, **Prova de Runtime Pré-Gate 2** (incluindo os caminhos dos prints salvos em `docs/relatorios/entregas/<fatia>/prints/`), **destaque obrigatório de todas as válvulas de escape ativas no diff** (`[GOVERNANÇA] VÁLVULAS DE ESCAPE ATIVAS NO DIFF` ou `Nenhuma`) e o Roteiro de Teste Prático Passo a Passo (**atualizando antes `abrir-sistema.bat` — e `abrir-sistema.sh` se existir — caso a fatia tenha adicionado serviço, porta, migração, seed ou nova dependência, e citando-o no roteiro**). No chat, publique apenas uma mensagem concisa (teto de ≤ 20 linhas) com o link do artefato, resumo executivo e a pergunta formal de autorização para commit.
   - **Em harnesses CLI:** Mantenha a resposta no chat em no máximo 20 linhas com o roteiro sintético, válvulas ativas (se houver) e solicitação de autorização.
6. **Autorização Humana, Fechamento Atômico e Commit (Artigo 11):** Somente após a aprovação explícita humana, execute o fechamento atômico na ordem abaixo (**arquivar e atualizar status antes de comitar**, garantindo working tree limpo e disparo real das travas determinísticas de archive):
   1. Atualize os `REQ-XX` da fatia em `openspec/matriz-requisitos.md` (quando existir) para `[x] Entregue` com ao menos 1 caminho real em disco na coluna `Prova Real` (ou `[-] Descartado`);
   2. Gere o **Documento Persistente de Entrega** em `docs/entregas/fatia-XX-<slug>.md` (exigido deterministicamente por `verificar-governanca.mjs` ao arquivar) em **linguagem natural e prática** (zero jargão técnico) com as 3 seções obrigatórias: `## O que mudou na prática`, `## Onde encontrar e como usar` e `## Como testar na prática` (mínimo 8 linhas úteis);
   3. Arquive o delta e marque `[x] Concluído` em `openspec/roadmap.md` + `Entregue` no Mapa Macro de Capacidades;
   4. Realize o commit atômico da entrega:
      ```bash
      npx --yes @fission-ai/openspec archive fatia-XX-<slug> -y
      git add .
      git commit -m "feat(<escopo>): implementa fatia XX - <descrição em PT-BR>"
      ```
   *(Abertura de PR no modo branch-por-fatia):* Em projetos com `fluxo_git: branch-por-fatia`, envie a branch e abra o PR utilizando a CLI oficial `gh` (evitando MCPs de GitHub):
   ```bash
   git push origin feat/fatia-XX-<slug>
   gh pr create --fill --template .github/pull_request_template.md
   ```
7. Remova ou marque `**Status:** Concluído` em `.agents/handoff.md` (se houver handoff avulso ativo), recomende renovar a sessão (`/compact` ou nova conversa limpa) e acione `.agents/skills/planejar-proxima-fatia/SKILL.md` (`/fatiar`) para inspecionar o código recém-entregue e propor a próxima fatia cirúrgica.
