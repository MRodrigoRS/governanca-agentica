# painel-vivo-governanca Specification

## Purpose

TBD - created by archiving change fatia-43-painel-vivo-governanca. Update Purpose after archive.

## Requirements

### Requirement: Coleta determinística de estado vivo da governança
O módulo `template/scripts/lib/metricas-governanca.mjs` SHALL coletar o estado atual da governança diretamente do disco (sem chamadas de rede e sem dependências externas) e retornar um objeto JSON estruturado com `assinatura` determinística.

#### Scenario: Repositório com roadmap, delta ativo, tasks e handoff
- **GIVEN** um repositório contendo `openspec/roadmap.md`, um delta ativo em `openspec/changes/fatia-01-exemplo/` com `proposal.md`, `design.md`, `specs/exemplo/spec.md` e `tasks.md` (2 tarefas concluídas e 1 pendente), além de `AGENTS.md`, `constitution.md` e `.agents/handoff.md`
- **WHEN** `coletarMetricasGovernanca(dir)` é executado
- **THEN** o resultado retorna `roadmap` com totais corretos (`concluidas`, `emAndamento`, `pendentes`, `percentual`, `fatias`), `deltaAtivo` com `estagioAtual`, `artefatos` (`proposal`, `design`, `specs`, `tasks`) e lista de tarefas (`concluidas: 2`, `total: 3`), `handoff` preenchido, `contextoAbertura` com tokens estimados > 0 e uma `assinatura` estável enquanto os arquivos não mudam.

#### Scenario: Mudança em tarefa altera assinatura imediatamente
- **GIVEN** um repositório com delta ativo lido previamente por `coletarMetricasGovernanca(dir)`
- **WHEN** uma tarefa `- [ ]` em `tasks.md` é marcada como `- [x]` no disco
- **THEN** a nova chamada a `coletarMetricasGovernanca(dir)` retorna `concluidas` incrementado e uma `assinatura` diferente da anterior.

#### Scenario: Repositório sem OpenSpec ou sem cache de atualização (graceful fallback)
- **GIVEN** um repositório Git simples sem pasta `openspec/`, sem `.agents/handoff.md` e sem `.git/governanca-update-cache.json`
- **WHEN** `coletarMetricasGovernanca(dir)` é executado
- **THEN** a função não lança exceção e retorna estado vazio consistente (`deltaAtivo: null`, `roadmap.total: 0`, `handoff: null`, `saude.atualizacao: null`).

### Requirement: Endpoint leve `/api/governanca` e retrocompatibilidade de `/api/metricas` e `--json`
O servidor `template/scripts/painel-projeto.mjs` SHALL expor `GET /api/governanca` para polling rápido sem executar `git log` e SHALL incluir `governanca` no retorno de `GET /api/metricas` e `--json` preservando todos os campos legados de métricas Git.

#### Scenario: Polling em `/api/governanca` reflete edição em `tasks.md` sem commit
- **GIVEN** o servidor `painel-projeto.mjs` ativo em um repositório com delta OpenSpec
- **WHEN** uma tarefa em `tasks.md` é marcada como concluída no disco (sem commit Git) e o cliente consulta `GET /api/governanca`
- **THEN** a resposta HTTP 200 retorna o novo progresso de `deltaAtivo.tarefas` e nova `assinatura` imediatamente.

#### Scenario: Retrocompatibilidade de `--json` e `/api/metricas`
- **GIVEN** um repositório Git com commits
- **WHEN** o usuário executa `node template/scripts/painel-projeto.mjs --json --cwd <repo>` ou `GET /api/metricas`
- **THEN** o JSON mantém `projeto`, `resumo`, `categorias`, `serieTemporal`, `topArquivos`, `hotspots`, `commitsRecentes` e inclui o objeto `governanca`.

### Requirement: Interface modular com abas, animações e polling inteligente
O renderizador do painel (`painel-html.mjs`, `painel-estilos.mjs` e `painel-script.mjs`) SHALL permanecer abaixo de 350 linhas úteis por arquivo, oferecer 2 abas (`Governança & Fatias` e `Métricas Git & Código`), pipeline visual animado do delta ativo, anéis/medidores SVG, polling automático com pausa em aba oculta e controle manual de Pausar/Retomar.

#### Scenario: HTML servido contém estrutura de abas, polling e respeito a movimento reduzido
- **GIVEN** o servidor `painel-projeto.mjs` rodando localmente
- **WHEN** o navegador requisita `GET /`
- **THEN** o HTML retornado contém as abas `Governança & Fatias` e `Métricas Git & Código`, indicador `Ao vivo`, botão de pausar/retomar polling, chamada a `/api/governanca` e `/api/metricas`, e regra CSS `@media (prefers-reduced-motion: reduce)`.
