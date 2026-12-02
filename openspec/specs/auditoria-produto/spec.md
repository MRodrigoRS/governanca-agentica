# auditoria-produto Specification

## Purpose

TBD - created by archiving change fatia-25-auditoria-produto-vies-mercado. Update Purpose after archive.

## Requirements

### Requirement: Fase 0 de Negócio e Painel Paralelo de 4 Papéis sobre Telas, Dados e Mercado
A skill universal `template/.agents/skills/auditoria-produto/SKILL.md` (`/auditar-produto`) SHALL manter congelamento estrito de código, conduzir uma Fase 0 de alinhamento de negócio (persona/público-alvo, modelo de negócio, métrica-norte, maturidade MVP inicial vs. produto em escala e 2–5 concorrentes completados por pesquisa web viva), reaproveitar o dossiê mais recente de `docs/relatorios/vistoria-ui/` (ou executar navegação leve de mapeamento com `prints/` ignorados via `template/.gitignore`), ler schemas/models e submeter o mesmo dossiê em paralelo a 4 papéis *read-only* (ou modo sequencial equivalente em CLIs sem subagentes).

#### Scenario: Diagnóstico paralelo calibrado à maturidade e com navegação acionável
- **GIVEN** um produto com contexto de negócio alinhado na Fase 0, telas mapeadas e modelo de dados físico no repositório
- **WHEN** o agente executa `/auditar-produto` com 2 a 5 concorrentes informados pelo humano
- **THEN** o agente submete o dossiê aos papéis `Estrategista de Mercado & Benchmark`, `Arquiteto de Informação & Navegação` (gerando árvore Mermaid, tabela `De → Para → Por quê`, separação Operacional vs. Configuracional vs. Analítico e checagem de clareza de Dia 1 e mobile), `Analista de Fluxos & Relatórios` e `Analista de Dados & Instrumentação`, sem editar código nem abrir delta.

### Requirement: Inventário de Dados em 3 Eixos e Plano de Eventos
O protocolo SHALL produzir um Inventário de Dados em 3 Eixos — (A) dados já gravados e ociosos (`entidade → campo → onde aparece → métrica possível`), (B) ações e transições sem rastro histórico (sem `createdAt`/`updatedAt`, status anterior, motivo ou autor) e (C) cruzamentos derivados entre 2+ entidades existentes — além de um plano de eventos encadeado com `/auditar-ux`, consultando banco real somente com autorização humana explícita (LGPD).

#### Scenario: Cruzamento tela × dado em 3 eixos
- **GIVEN** schemas/models e o mapa de telas do produto
- **WHEN** o Analista de Dados & Instrumentação analisa campos, mutações e relacionamentos
- **THEN** `04-inventario-de-dados.md` documenta os 3 eixos com evidência de arquivo e `05-plano-de-eventos.md` lista eventos a instrumentar com checagem de LGPD.

### Requirement: Placar Comparável, Resolução de Tensões, Teto de Propostas em 3 Faixas e Roteamento
Cada achado SHALL conter evidência (print, rota, arquivo de schema ou URL) e classificação Impacto/Esforço; o resumo executivo SHALL consolidar um Placar de Maturidade do Produto (`0–10` nos 4 pilares), registrar decisões sobre tensões entre papéis e limitar a síntese a no máximo 10 propostas agrupadas em 3 faixas (`Ouro Barato`, `Lacunas Críticas`, `Apostas V2`) roteadas para `openspec/radar-oportunidades.md`, `/refinar` ou `/fatiar`, mantendo `docs/relatorios/auditoria-produto/**/prints/` ignorado no `template/.gitignore`.

#### Scenario: Síntese roteada sem scope creep
- **GIVEN** os relatórios dos 4 papéis gravados em `docs/relatorios/auditoria-produto/AAAA-MM-DD/`
- **WHEN** o agente consolida `00-resumo-executivo.md`
- **THEN** o resumo apresenta o Placar de Maturidade (`0–10` por pilar), resolve conflitos entre papéis e prioriza no máximo 10 propostas nas faixas `Ouro Barato`, `Lacunas Críticas` e `Apostas V2` com evidência e destino (`radar-oportunidades`, `/refinar` ou `/fatiar`), sem cópia de concorrente sem justificativa de diferencial.
