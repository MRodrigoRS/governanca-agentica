---
name: auditar-governanca
description: Audita e orienta o auto-desenvolvimento da própria matriz governanca-agentica (/auditar-governanca e /evoluir-governanca) com modelo de fronteira (pro) e 3 subagentes read-only cruzando pesquisa web viva, coerência/qualidade de escrita das skills e paridade entre regras e scripts.
---
# Skill: Auto-Desenvolvimento e Auditoria da Matriz (`auditar-governanca`)

Esta skill é **exclusiva do repositório matriz `governanca-agentica`** (não é distribuída em `template/`) e atua sob demanda via `/auditar-governanca` ou `/evoluir-governanca` para auditar o próprio protocolo com rigor científico.

> **CONGELAMENTO ESTRITO & MODELO DE FRONTEIRA (`pro`):**
> 1. **Recomendação de Capacidade:** antes de iniciar, recomende explicitamente executar a sessão e os subagentes com o modelo de fronteira mais capaz disponível (`pro`).
> 2. **Congelamento:** é **proibido** editar `template/`, `tests/`, `openspec/roadmap.md` ou abrir delta em `openspec/changes/` durante a auditoria.

---

## Fase 0 — Inventário Rápido
1. Leia `AGENTS.md`, `00_INDICE_E_DECISOES.md` (últimas decisões), `docs/arquitetura.md` (§5) e `docs/aprendizados.md`.
2. Se houver relatórios em `docs/relatorios/feedback-governanca/`, inclua-os como insumo empírico obrigatório.

---

## Fase 1 — Painel Paralelo de 3 Subagentes *Read-Only*

Convoque **3 subagentes *read-only* em paralelo** (em CLIs sem subagentes, execute as 3 lentes em **fallback sequencial**):

1. **Subagente 1 — Pesquisador de Padrões & Ecossistema:**
   - Executa **pesquisa web viva obrigatória** sobre padrões atuais de *Agent Skills*, *OpenSpec*, *harness engineering* e repositórios de referência famosos.
   - Aponta o que o protocolo ainda não cobre, práticas que ficaram obsoletas e simplificações adotadas pela comunidade (`[fonte: URL]`).
2. **Subagente 2 — Auditor de Coerência, Qualidade de Skills & Redundância:**
   - Cruza `template/constitution.md`, `template/AGENTS.md`, `template/.agents/rules/`, `template/.agents/skills/` e `template/docs/guia-skills-e-documentos.md`.
   - Caça contradições entre arquivos, regras duplicadas/diluídas e avalia a **qualidade de escrita de cada `SKILL.md`**:
     - Frontmatter `description` e gatilho (*quando usar* vs. *quando não usar* sem colisão);
     - Clareza e executabilidade passo a passo para modelos menores;
     - Tamanho e *progressive disclosure* (detalhes extensos em `references/` em vez de inflar o `SKILL.md`);
     - Fronteiras limpas entre skills e cobertura de todos os documentos/fluxos.
3. **Subagente 3 — Auditor Motor × Regra:**
   - Cruza `template/scripts/*.mjs`, `template/scripts/lib/*.mjs`, `tests/*.test.mjs`, `copier.yml` e `.github/workflows/ci.yml`.
   - Identifica regras prometidas no Markdown sem enforcement real, sensores propensos a falsos positivos e cobertura de testes ausente.

---

## Fase 2 — Consolidação & Conversão em Fatias (`docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md`)

Consolide os 3 pareceres gravando `docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md` com:
1. **Cortes & Simplificações (Anti-Diluição):** o que remover ou enxugar sem perder rigor.
2. **Contradições, Qualidade de Skills & Furos Motor × Regra:** achados objetivos com caminho de arquivo e linha.
3. **Propostas Roteadas por Via (aguardando aprovação humana):**
   - **Limpeza / Refatoração Interna (`Via 1.5`):** ajustes de texto/código sem mudar contratos;
   - **Apostas Futuras (`openspec/radar-oportunidades.md`):** ideias de médio/longo prazo;
   - **Candidatas a Nova Fatia (`Via 2` → `openspec/roadmap.md`):** já formatadas com *Objetivo de Valor*, *Entidades/Contratos Tocados*, *O que ENTRA* e *O que FICA DE FORA*.
4. **Regra de Conversão com Qualidade:** nenhuma proposta é implementada automaticamente; após aprovação humana, cada candidata entra **uma fatia por vez** em `openspec/roadmap.md` seguindo o ciclo completo (`Gate 1` com tarefas atômicas → `Test-First` → `Gate 2`).
