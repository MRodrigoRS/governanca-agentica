# preferencias-do-mantenedor Specification

## Purpose

TBD - created by archiving change fatia-44-preferencias-do-mantenedor. Update Purpose after archive.

## Requirements

### Requirement: Análise determinística e teto enxuto de `docs/preferencias.md`
O módulo `template/scripts/lib/preferencias-mantenedor.mjs` SHALL ler `docs/preferencias.md` sem dependências externas, contabilizar linhas úteis e itens ativos (ignorando comentários e linhas de exemplo do modelo) e sinalizar quando o arquivo ultrapassar 50 linhas úteis.

#### Scenario: Arquivo preenchido dentro do teto de 50 linhas
- **GIVEN** um repositório contendo `docs/preferencias.md` com 4 itens reais preenchidos em 18 linhas úteis
- **WHEN** `analisarPreferenciasMantenedor(dir)` é executado
- **THEN** o retorno informa `existe: true`, `itensAtivos: 4`, `linhasUteis: 18`, `acimaLimite50: false` e `formatarResumoPreferenciasSessao(dir)` retorna aviso compacto mencionando `docs/preferencias.md` e `4 itens`.

#### Scenario: Arquivo excedendo o teto de 50 linhas úteis
- **GIVEN** um repositório contendo `docs/preferencias.md` com 60 linhas úteis
- **WHEN** `analisarPreferenciasMantenedor(dir)` e `formatarResumoPreferenciasSessao(dir)` são executados
- **THEN** `acimaLimite50` é `true` e o resumo de sessão inclui alerta de teto `> 50 linhas`.

#### Scenario: Ausência de `docs/preferencias.md` ou apenas template vazio
- **GIVEN** um repositório sem `docs/preferencias.md` ou apenas com linhas de exemplo do modelo e comentários HTML
- **WHEN** `formatarResumoPreferenciasSessao(dir)` é executado
- **THEN** a função retorna string vazia `""` sem lançar erro nem poluir o `SessionStart`.

### Requirement: Integração com `SessionStart`, Painel Vivo e Copier
O hook `template/scripts/hook-agente.mjs` SHALL injetar o resumo compacto de preferências no `SessionStart` (respeitando o limite de 600 chars), `template/scripts/lib/metricas-governanca.mjs` SHALL contabilizar `docs/preferencias.md` em `contextoAbertura` e expor `saude.preferencias`, e `copier.yml` SHALL proteger `docs/preferencias.md` em `_skip_if_exists`.

#### Scenario: `SessionStart` e `coletarMetricasGovernanca` refletem preferências ativas
- **GIVEN** um repositório com `docs/preferencias.md` preenchido com 3 itens ativos
- **WHEN** `hook-agente.mjs session-start` e `coletarMetricasGovernanca(dir)` são executados
- **THEN** o `SessionStart` inclui referência a `docs/preferencias.md` (dentro de 600 chars) e `coletarMetricasGovernanca(dir)` inclui `docs/preferencias.md` em `contextoAbertura.arquivos` e retorna `saude.preferencias.itensAtivos === 3`.

### Requirement: Atalho `/preferencia` e integridade documental bidirecional
O protocolo SHALL registrar o atalho `/preferencia` e o documento `docs/preferencias.md` em `template/AGENTS.md`, `template/README.md.jinja`, `template/docs/guia-skills-e-documentos.md` e `AGENTS.md` (raiz), mantendo o orçamento anti-diluição (`<= 85` linhas no bloco gerenciado de `template/AGENTS.md`) e 19 skills no template.

#### Scenario: Paridade documental e proteção Copier
- **GIVEN** o template atualizado na versão `4.30.0`
- **WHEN** os testes de integridade referencial, guia bidirecional e anti-diluição executam
- **THEN** `template/docs/preferencias.md` existe, consta em `copier.yml` (`_skip_if_exists`), está referenciado em `template/AGENTS.md`, `template/README.md.jinja` e `template/docs/guia-skills-e-documentos.md` junto ao alias `/preferencia`, e o bloco gerenciado de `template/AGENTS.md` permanece `<= 85` linhas.

### Requirement: Cards interativos do pipeline no Painel Vivo (`GET /api/etapa`)
O servidor `template/scripts/painel-projeto.mjs` SHALL expor `GET /api/etapa?nome=<etapa>` aceitando exclusivamente o enum fixo (`roadmap`, `proposal`, `design`, `specs`, `tasks`, `gate2`) e rejeitando qualquer outro valor com HTTP 400; a UI do painel SHALL tornar os 6 cards do pipeline clicáveis abrindo um modal de leitura fechável com `Escape` ou clique fora.

#### Scenario: Leitura segura de etapa válida e rejeição de etapa inválida
- **GIVEN** o servidor `painel-projeto.mjs` ativo em um repositório com delta OpenSpec
- **WHEN** o cliente consulta `GET /api/etapa?nome=proposal` e depois `GET /api/etapa?nome=../../.env`
- **THEN** a primeira chamada retorna HTTP 200 com `titulo`, `caminho` e `conteudo` do `proposal.md`, e a segunda retorna HTTP 400 sem expor nenhum arquivo fora da whitelist.
