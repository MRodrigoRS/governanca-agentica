---
name: revisar-fatia
description: Use quando o humano invocar /revisar para auditoria factual cega (Inspeção Forense) do git diff staged e Duelo de Conformidade contra o roadmap/OpenSpec. Não use para auditoria de segurança completa (/auditar-seguranca), vistoria visual no navegador (/vistoria-ui) nem para aprovar Gate 1.
disable-model-invocation: true
---

# Skill: Revisar Fatia (Auditoria Factual Cega e Duelo de Conformidade Sob Demanda)

Protocolo de auditoria sob demanda (`/revisar`) que separa estritamente a inspeção cega do código do confronto com a especificação, eliminando viés de confirmação:

```mermaid
flowchart TD
    A["Código Staged Não-Commitado (git diff)"] --> B["1. Subagente Inspetor Forense (Auditoria Cega)"]
    B -->|Linguagem literal fria| C["Relatório Factual do Código"]
    C --> D["2. Agente Principal (Duelo de Conformidade)"]
    E["openspec/changes/<fatia>/ + openspec/roadmap.md"] --> D
    D -->|Cruza Fato vs. Requisito| F{"100% atendido?"}
    F -->|Não| G["Executor Corrige Código e Testes"] --> A
    F -->|Sim| H["Gate 2 com Evidência Factual"]
```

## 1. Papel 1: Subagente Inspetor Forense (Auditoria Cega Universal)
- Convoque um subagente isolado *read-only* (`invoke_subagent` ou equivalente; em CLIs sem subagentes, execute em modo sequencial restrito lendo apenas o `git diff` antes de abrir specs).
- **Instrução cega obrigatória:** o inspetor **NÃO deve ler** `openspec/changes/`, `openspec/roadmap.md` nem roadmaps legados.
- **Missão e estrutura do laudo:** inspecionar o `git diff` staged e emitir o **Relatório Factual do Código** seguindo integralmente os itens 1 a 9 de [references/roteiro-inspetor-forense.md](references/roteiro-inspetor-forense.md).

## 2. Papel 2: Agente Principal (Duelo de Conformidade)
Receba o Relatório Factual, leia `openspec/changes/<fatia>/` (`proposal.md`, `specs/`, `design.md`, `tasks.md`) e `openspec/roadmap.md` e preencha a **Tabela do Duelo de Conformidade**:

| Artefato de Planejamento | O que a Fatia Exigia | O que o Relatório Factual Provou | Status |
|---|---|---|---|
| **Design / Schema** | *Entidades e contratos tipados em PT-BR* | *Tabelas, schemas e migrações verificados* | ✅ Atendido |
| **Spec / Requisitos de UI** | *4 estados (`loading`, `empty`, `error`, `success`), Toasts, Modais* | *Estados e linguagem humana verificados* | ✅ Atendido |
| **Spec / Regras de Negócio** | *Regras e controles AppSec da fatia* | *Validações server-side comprovadas* | ✅ Atendido |
| **Tasks / Test-First & Mutação** | *Testes reais sem mock de banco próprio* | *Asserções reais cobrindo mutação mental* | ✅ Atendido |
| **Prova de Runtime** | *Execução real + inspeção visual/interativa quando solicitada em UI* | *Saída de runtime e prints validados (ou `não executada (não solicitada)` / limitação declarada)* | ✅ Atendido |
| **Matriz `REQ-XX` *(pós-aprovação)*** | *`REQ-XX` prontos para `[x] Entregue` com prova real* | *Caminhos de teste/spec prontos para gravar em `openspec/matriz-requisitos.md` no fechamento* | ✅ Atendido |
| **Entrega `docs/entregas/` *(pós-aprovação)*** | *Resumo prático em linguagem natural (`fatia-XX-<slug>.md`)* | *Conteúdo prático pronto para gravar no fechamento* | ✅ Atendido |

## 3. Decisão do Agente Principal
- **Se houver divergência ou omissão:** **NÃO apresente o Gate 2**. Corrija o código e testes, garanta suíte verde e repita a inspeção se a mudança for substancial.
- **Se 100% conforme:** registre o parecer e o duelo em `parecer-forense.md` (ou integrado em `entrega-fatia-XX.md`) em harnesses com artefatos — mantendo o chat ≤ 20 linhas — ou resuma em ≤ 20 linhas no terminal CLI.
