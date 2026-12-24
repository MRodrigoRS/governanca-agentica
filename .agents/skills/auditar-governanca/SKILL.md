---
name: auditar-governanca
description: Use quando o humano invocar /auditar-governanca ou /evoluir-governanca (opcionalmente com [foco]) na matriz governanca-agentica para auditar o próprio protocolo com modelo de fronteira (pro) e 3 subagentes read-only. Não use em repositórios consumidores, nem para implementar código/fatias ou corrigir bugs diretamente.
disable-model-invocation: true
---
# Skill: Auto-Desenvolvimento e Auditoria da Matriz (`auditar-governanca`)

Esta skill é **exclusiva do repositório matriz `governanca-agentica`** (não é distribuída em `template/`) e atua sob demanda via `/auditar-governanca [foco]` ou `/evoluir-governanca [foco]` para auditar o próprio protocolo com rigor científico.

> **CONGELAMENTO ESTRITO & MODELO DE FRONTEIRA (`pro`):**
> 1. **Recomendação de Capacidade:** antes de iniciar, recomende explicitamente executar a sessão e os subagentes com o modelo de fronteira mais capaz disponível (`pro`).
> 2. **Congelamento:** é **proibido** editar `template/`, `tests/`, `openspec/roadmap.md` ou abrir delta em `openspec/changes/` durante a auditoria.
> 3. **Escopo Opcional (`[foco]`):** sem argumento, executa auditoria completa com os 3 subagentes; com foco (ex.: `skills`, `motor`, `ecossistema`), prioriza a(s) lente(s) pedida(s) para economizar cota.

---

## Fase 0 — Inventário Rápido & Memória Histórica
1. Leia `AGENTS.md`, `00_INDICE_E_DECISOES.md` (últimas decisões), `docs/arquitetura.md` (§5) e `docs/aprendizados.md`.
2. Se houver relatórios em `docs/relatorios/feedback-governanca/`, inclua-os como insumo empírico obrigatório.
3. Se houver parecer anterior em `docs/relatorios/auditoria-governanca/`, leia o `00-parecer-evolucao.md` mais recente para rastrear itens ainda pendentes ou regressões.

---

## Fase 1 — Painel Paralelo de 3 Subagentes *Read-Only*

Convoque **3 subagentes *read-only* em paralelo** (em CLIs sem subagentes, execute as 3 lentes em **fallback sequencial**):

1. **Subagente 1 — Pesquisador de Padrões & Ecossistema:**
   - Executa **pesquisa web viva obrigatória** sobre padrões atuais de *Agent Skills*, *OpenSpec*, *harness engineering* e repositórios de referência famosos. *(Se o subagente read-only rodar sem acesso à rede no harness atual, o agente principal executa as buscas web antes e injeta as URLs/trechos no dossiê — proibido simular pesquisa de memória.)*
   - Mede objetivamente o **orçamento de tokens na abertura** (`template/AGENTS.md`, `template/constitution.md`, `SessionStart` e skills mais extensas) frente às práticas anti-diluição atuais.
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
   - Identifica regras prometidas no Markdown sem enforcement real, sensores propensos a falsos positivos/negativos e status da Catraca Anti-Monólito (350 linhas úteis).
   - Audita a **qualidade dos próprios testes da matriz** (testes frágeis, falsos verdes ou acoplamento excessivo a strings literais), a **experiência empírica de consumidores** (`copier copy`/`copier update`, `_skip_if_exists` e conflitos de atualização) e **sinais empíricos de atrito** (frequência de válvulas `governanca:*-justificado`, arquivos próximos do teto de 350 linhas úteis e tempo de execução de `npm test`).

---

## Fase 2 — Persistência dos Pareceres, Consolidação & Conversão em Fatias (`docs/relatorios/auditoria-governanca/AAAA-MM-DD/`)

1. **Persistir os 3 pareceres brutos** na pasta `docs/relatorios/auditoria-governanca/AAAA-MM-DD/` antes ou junto da consolidação (sem omitir evidências, linhas ou URLs):
   - `01-pesquisador-ecossistema.md`
   - `02-coerencia-e-skills.md`
   - `03-motor-vs-regra.md`
2. **Consolidar os 3 pareceres** gravando `docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md` com:
   - **Cortes & Simplificações (Anti-Diluição):** o que remover ou enxugar sem perder rigor.
   - **Contradições, Qualidade de Skills & Furos Motor × Regra:** achados objetivos com caminho de arquivo e linha.
   - **Propostas Roteadas por Via (aguardando aprovação humana):**
     - **Correções Pontuais (`Via 1a /fix`):** bugs determinísticos cirúrgicos em até 3 arquivos de produção + teste;
     - **Limpeza / Refatoração Interna (`Via 1.5`):** ajustes de texto/código sem mudar contratos;
     - **Apostas Futuras (`openspec/radar-oportunidades.md`):** ideias de médio/longo prazo;
     - **Candidatas a Nova Fatia (`Via 2` → `openspec/roadmap.md`):** já formatadas com *Objetivo de Valor*, *Entidades/Contratos Tocados*, *O que ENTRA* e *O que FICA DE FORA*.
3. **Regra de Conversão com Qualidade:** nenhuma proposta é implementada automaticamente; após aprovação humana, cada candidata entra **uma fatia por vez** em `openspec/roadmap.md` seguindo o ciclo completo (`Gate 1` com tarefas atômicas → `Test-First` → `Gate 2`).
