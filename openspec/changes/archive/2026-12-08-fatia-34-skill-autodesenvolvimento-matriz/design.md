# Design: Skill Exclusiva `auditar-governanca` (`fatia-34-skill-autodesenvolvimento-matriz`)

## Contratos, Dados e Schemas
- **Localização exclusiva na matriz:** `.agents/skills/auditar-governanca/SKILL.md` (não entra em `template/`, preservando o isolamento `_subdirectory: template` do `copier.yml`).
- **Gatilhos:** `/auditar-governanca` e `/evoluir-governanca` (exclusivamente sob demanda humana).
- **Fluxo em 3 Fases:**
  1. **Fase 0 — Aviso de Capacidade & Congelamento:** recomenda modelo de fronteira (`pro`) e proíbe edições em `template/`, `tests/` ou `openspec/changes/` durante a auditoria.
  2. **Fase 1 — Painel Paralelo de 3 Subagentes *Read-Only*** (com fallback sequencial em CLIs):
     - *Subagente 1 — Pesquisador de Padrões & Ecossistema:* pesquisa web viva obrigatória sobre *Agent Skills*, *OpenSpec*, *harness engineering* e repositórios de referência, comparando lacunas e práticas obsoletas.
     - *Subagente 2 — Auditor de Coerência, Qualidade de Skills & Redundância:* cruza `template/constitution.md`, `template/AGENTS.md`, `template/.agents/rules/`, `template/.agents/skills/` e `template/docs/guia-skills-e-documentos.md` (além de `docs/aprendizados.md` e eventuais feedbacks empíricos) buscando contradições, duplicações, diluição e **qualidade de escrita das `SKILL.md`** (gatilho/frontmatter, clareza para modelos menores, *progressive disclosure* e fronteiras entre skills).
     - *Subagente 3 — Auditor Motor × Regra:* cruza `template/scripts/*.mjs`, `tests/*.test.mjs` e `copier.yml` identificando regras no Markdown sem enforcement ou sensores com falsos positivos.
  3. **Fase 2 — Consolidação & Conversão em Fatias (`docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md`):** lista priorizada de cortes/simplificações, contradições, qualidade de skills, lacunas e propostas já formatadas para `Via 1.5`, `openspec/radar-oportunidades.md` ou candidatas a fatia `Via 2` (com *Objetivo de Valor*, *O que ENTRA* e *O que FICA DE FORA*) para entrarem em `openspec/roadmap.md` uma por vez após aprovação humana, seguindo o ciclo completo (`Gate 1` atômico → `Test-First` → `Gate 2`).

## Interface e Estados Assíncronos
- Não se aplica interface web/PWA: skill Markdown universal na raiz da matriz `governanca-agentica` (`Reutilizar vs. Extrair Novo`: reutiliza o padrão de painel de 3 subagentes *read-only* de `revisar-conhecimento/SKILL.md`).

## Regras de Negócio e Segurança
- **Zero vazamento para consumidores:** garantido por asserção explícita em `tests/auditar-governanca-matriz.test.mjs` verificando que `template/.agents/skills/auditar-governanca` não existe.
- **Fontes Consultadas:** Leitura física de `AGENTS.md` (raiz), `docs/arquitetura.md` (§5) e `template/.agents/skills/revisar-conhecimento/SKILL.md` (conhecimento interno do repositório matriz).
