# auditar-governanca Specification

## Purpose

TBD - created by archiving change fatia-34-skill-autodesenvolvimento-matriz. Update Purpose after archive.

## Requirements

### Requirement: Skill Exclusiva da Matriz para Auditoria e Evolução da Governança
A skill `.agents/skills/auditar-governanca/SKILL.md` (`/auditar-governanca` e `/evoluir-governanca`) SHALL residir exclusivamente na raiz da matriz `governanca-agentica` (ausente de `template/.agents/skills/`), operando sob congelamento de código com recomendação de modelo `pro` e painel de 3 subagentes *read-only*.

#### Scenario: Isolamento Copier e anatomia dos 3 subagentes
- GIVEN o repositório matriz `governanca-agentica`
- WHEN `tests/auditar-governanca-matriz.test.mjs` inspecionar `.agents/skills/auditar-governanca/SKILL.md` e `template/.agents/skills/`
- THEN a skill SHALL existir na raiz com os 3 papéis (*Pesquisador de Padrões & Ecossistema* com pesquisa web viva, *Auditor de Coerência & Redundância* e *Auditor Motor × Regra*), fallback sequencial e relatório em `docs/relatorios/auditoria-governanca/`, e SHALL NOT existir em `template/.agents/skills/`.
