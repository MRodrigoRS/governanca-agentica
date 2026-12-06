# revisar-conhecimento Specification

## Purpose

TBD - created by archiving change fatia-28-revisao-critica-conhecimento. Update Purpose after archive.

## Requirements

### Requirement: Revisão Crítica com Recomendação de Modelo Capaz e Painel de 3 Subagentes
A skill `revisar-conhecimento` (`/revisar-conhecimento` e `/auditar-conhecimento`) deve auditar a base de conhecimento do projeto recomendando o modelo de maior capacidade disponível (`pro` / frontier) e orquestrando 3 especialistas *read-only* para eliminar vícios leigos, contradições, lacunas e avaliar viabilidade real e concorrência.

#### Scenario: Auditoria crítica do livro com painel de 3 subagentes
- **GIVEN** um repositório com capítulos em `docs/conhecimento/` e/ou arquivos em `docs/conhecimento/materiais/`
- **WHEN** o usuário aciona `/revisar-conhecimento` ou `/auditar-conhecimento`
- **THEN** o agente recomenda o uso do modelo de raciocínio mais capaz (`pro`), congela edições durante a auditoria, e aciona em paralelo (ou sequência em CLIs) 3 especialistas *read-only*: (1) Estrategista de Mercado & Concorrência (com pesquisa web viva e análise honesta se a proposta tem futuro), (2) Arquiteto Crítico (caçando vícios leigos, lacunas técnicas e impacto em `openspec/roadmap.md` se houver código), e (3) Auditor de Coerência & Contradições

#### Scenario: Aplicação somente após aprovação humana
- **GIVEN** o relatório consolidado em `docs/relatorios/revisao-conhecimento/AAAA-MM-DD/00-parecer-consolidado.md`
- **WHEN** o agente apresenta as melhorias propostas por capítulo
- **THEN** nenhuma alteração é gravada em `docs/conhecimento/` sem autorização explícita do usuário sobre o que entra
