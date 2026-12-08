# tarefas-atomicas-gate1 Specification

## Purpose

TBD - created by archiving change fatia-33-tarefas-atomicas-no-gate1. Update Purpose after archive.

## Requirements

### Requirement: Tarefas Atômicas no Gate 1 (4 a 8 Itens com Onde + O Quê + Como Provar)
Ao elaborar `tasks.md` antes do Gate 1 em `ciclo-especificacao/SKILL.md` e na Constituição (Artigo 8 §3), o agente SHALL estruturar o plano em **4 a 8 tarefas atômicas** mapeadas aos `Scenario:`/`REQ-XX`, cada uma declarando **onde** (arquivo/módulo), **o quê** (comportamento) e **como provar** (teste/asserção real).

#### Scenario: Contrato de granularidade atômica documentado e validado
- GIVEN os arquivos `template/.agents/skills/ciclo-especificacao/SKILL.md` e `template/constitution.md`
- WHEN a suíte `tests/tarefas-atomicas-gate1.test.mjs` for executada
- THEN ambos SHALL conter a diretriz explícita de **4 a 8 tarefas atômicas** por fatia no formato **onde + o quê + como provar**, sem adicionar bloqueios artificiais em `verificar-governanca.mjs`.
