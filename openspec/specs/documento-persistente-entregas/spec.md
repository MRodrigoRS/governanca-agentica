# documento-persistente-entregas Specification

## Purpose

TBD - created by archiving change fatia-32-documento-persistente-entregas. Update Purpose after archive.

## Requirements

### Requirement: Documento Persistente de Entrega em Linguagem Natural no Gate 2
Ao concluir uma fatia `Via 2` no Gate 2 (e opcionalmente em `Via 1a /fix`), o agente SHALL gravar `docs/entregas/fatia-XX-<slug>.md` em linguagem natural e prática contendo o que mudou, onde encontrar/como usar e passo a passo de teste antes do commit final.

#### Scenario: Trava determinística bloqueia arquivamento sem documento de entrega
- GIVEN um repositório governado onde `docs/entregas/` existe e uma fatia `openspec/changes/archive/2026-12-07-fatia-01-exemplo/` é staged ou comitada
- WHEN `node scripts/verificar-governanca.mjs` for executado sem `docs/entregas/fatia-01-exemplo.md` válido (ou sem os cabeçalhos práticos e mínimo de 8 linhas úteis)
- THEN o auditor SHALL encerrar com `exit 1` apontando o caminho exato e os cabeçalhos exigidos.

#### Scenario: Arquivamento aprovado com documento completo e compatibilidade retroativa
- GIVEN um repositório com `docs/entregas/fatia-01-exemplo.md` preenchido com `## O que mudou na prática`, `## Onde encontrar e como usar` e `## Como testar na prática` (mínimo 8 linhas úteis)
- WHEN `node scripts/verificar-governanca.mjs` for executado
- THEN a trava de entrega SHALL aprovar sem erros, e repositórios legados de teste sem `docs/entregas/` SHALL permanecer compatíveis.
