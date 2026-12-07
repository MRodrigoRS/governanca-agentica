# planejar-auditoria Specification

## Purpose

TBD - created by archiving change fatia-31-planejamento-pos-auditoria. Update Purpose after archive.

## Requirements

### Requirement: Ingestão e Triagem de Relatórios Pós-Auditoria sob Congelamento
A skill `planejar-auditoria` (`/planejar-auditoria` e `/absorver-auditoria`) SHALL ingerir relatórios gerados em `docs/relatorios/` sem editar código de produção durante a análise, evitando estouro de contexto e preservando o modelo *Rolling Wave*.

#### Scenario: Descoberta e triagem por subagente read-only
- GIVEN um projeto que possui relatórios em `docs/relatorios/vistoria-ui/` e/ou `docs/relatorios/auditoria-produto/` (ou `auditoria-seguranca/` / `auditoria-ux/`)
- WHEN o usuário aciona `/planejar-auditoria` ou `/absorver-auditoria`
- THEN o agente congela edições de código, lê os resumos executivos mais recentes (carregando detalhes sob demanda) e delega a um subagente *read-only* (ou fallback sequencial em CLIs) o cruzamento com `openspec/roadmap.md`, `openspec/matriz-requisitos.md` e código real afetado.

#### Scenario: Roteamento em dois trilhos sem pré-fabricar fatias futuras
- GIVEN o parecer consolidado e deduplicado do subagente *read-only*
- WHEN o agente apresenta o plano ao humano com alinhamento `grill-me` (`➡️`) e recebe aprovação explícita
- THEN itens pequenos (`Via 1b`, `Via 1a /fix`, `Via 1.5`) são organizados em um lote ordenado de correções, ideias de médio prazo vão para `openspec/radar-oportunidades.md`, e capacidades novas (`Via 2`) entram no Mapa Macro (`openspec/roadmap.md` §2) materializando na Seção 3 apenas a próxima fatia imediata (ou subfatia `fatia-XXa`).

### Requirement: Encadeamento na Esteira, Guia Vivo e Trava Bidirecional
O protocolo SHALL documentar a nova skill no Guia Vivo, nos ponteiros de `vistoria-ui` e `auditoria-produto`, nos índices universais e no pipeline Copier mantendo 100% da integridade referencial.

#### Scenario: Cobertura bidirecional em testes automatizados
- GIVEN a adição de `template/.agents/skills/planejar-auditoria/SKILL.md`
- WHEN `npm test` e `node template/scripts/verificar-governanca.mjs` forem executados
- THEN `tests/planejar-auditoria-skill.test.mjs`, `tests/guia-skills-e-documentos.test.mjs` e toda a suíte devem passar sem órfãos nem ponteiros mortos.
