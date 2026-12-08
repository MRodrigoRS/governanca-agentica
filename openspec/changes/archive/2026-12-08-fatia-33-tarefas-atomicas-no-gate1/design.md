# Design: Granularidade Atômica de Tarefas no Gate 1 (`fatia-33-tarefas-atomicas-no-gate1`)

## Contratos, Dados e Schemas
- **Skill `template/.agents/skills/ciclo-especificacao/SKILL.md`:**
  - Em §2 (`tasks.md`): exigir checklist `- [ ]` com **4 a 8 tarefas atômicas** por fatia (1 comportamento observável/`Scenario:`/`REQ-XX` por tarefa), cada item declarando **onde** (arquivo/módulo), **o quê** (regra/comportamento) e **como provar** (asserção/teste real).
  - Em §3 (Gate 1): verificar que `tasks.md` respeita essa granularidade antes de submeter `plano-fatia-XX.md`.
- **Constituição `template/constitution.md`:**
  - Em Artigo 8 §3: registrar a exigência de detalhamento atômico (4 a 8 tarefas com *onde + o quê + como provar*) para que modelos mais simples executem sem adivinhar regras nem desperdiçar cota.
- **Sem novos scripts em `template/scripts/`:** diretriz puramente normativa e auditada por `tests/tarefas-atomicas-gate1.test.mjs`.

## Interface e Estados Assíncronos
- Não se aplica interface web/PWA: evolução normativa e de testes na matriz `governanca-agentica` (`Reutilizar vs. Extrair Novo`: reutiliza a estrutura existente de `ciclo-especificacao/SKILL.md` e `template/constitution.md`).

## Regras de Negócio e Segurança
- **Equilíbrio de Cota:** Evitar tanto tarefas genéricas (que geram esquecimentos e retrabalho) quanto micro-fragmentação excessiva (> 8 tarefas por fatia simples), salvo fatias naturalmente maiores.
- **Fontes Consultadas:** Leitura física de `template/.agents/skills/ciclo-especificacao/SKILL.md` e `template/constitution.md` (conhecimento interno do repositório matriz).
