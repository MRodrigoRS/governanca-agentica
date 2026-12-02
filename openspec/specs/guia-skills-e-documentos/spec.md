# guia-skills-e-documentos Specification

## Purpose

TBD - created by archiving change fatia-26-guia-skills-documentos-e-trava-cobertura. Update Purpose after archive.

## Requirements

### Requirement: Guia de Referência em Fonte Única e Atualização Automática via Copier
O kit SHALL fornecer `template/docs/guia-skills-e-documentos.md` como fonte única para humanos contendo Cola Rápida, Fluxograma Mermaid, Catálogo das 16 skills (comando, função, quando usar, quando não usar, entradas e saídas) e Mapa completo de documentos e artefatos (`openspec/`, `docs/`, `.agents/`, raiz, relatórios sob demanda e artefatos da conversa), mantido fora de `_skip_if_exists` em `copier.yml` para atualização automática via `copier update`.

#### Scenario: Consulta e propagação automática em atualizações
- **GIVEN** um repositório novo ou atualizado via `copier update` (`/atualizar-governanca`)
- **WHEN** `docs/guia-skills-e-documentos.md` é gerado no projeto consumidor
- **THEN** o arquivo reflete integralmente as skills, rules e documentos vigentes da versão sem ser bloqueado por `_skip_if_exists` e sem duplicar cópia paralela na raiz da matriz.

### Requirement: Trava Determinística Bidirecional de Cobertura
A suíte `tests/guia-skills-e-documentos.test.mjs` SHALL varrer fisicamente os diretórios de `template/` e falhar determinísticamente caso qualquer skill em `template/.agents/skills/*/`, regra em `template/.agents/rules/*`, documento em `template/docs/` ou `template/openspec/`, ou arquivo estrutural da raiz do template esteja ausente no guia (**zero órfãos**) ou caso o guia contenha ponteiros para itens inexistentes (**zero ponteiros mortos**).

#### Scenario: Bloqueio de skill ou documento esquecido e de ponteiro morto
- **GIVEN** o catálogo físico de skills, rules e documentos sob `template/`
- **WHEN** `npm test` é executado no pré-commit (Lefthook) ou no GitHub Actions CI
- **THEN** todos os itens físicos não isentos aparecem documentados em `template/docs/guia-skills-e-documentos.md` e todos os caminhos citados pelo guia resolvem para artefatos reais no template (ou isenções explícitas sob demanda).

### Requirement: Registro nos Índices, Verificação no CI Copier e Sincronia SemVer
O guia SHALL ser referenciado em `template/AGENTS.md` (mantendo o bloco gerenciado em `<= 130` linhas), `template/README.md.jinja`, `README.md` e `AGENTS.md` da raiz, verificado explicitamente no job Copier de `.github/workflows/ci.yml`, e sincronizado com a versão `v4.12.0` (`D54`).

#### Scenario: Integridade de índices, Copier e versão v4.12.0
- **GIVEN** o template atualizado na versão `4.12.0`
- **WHEN** os testes da suíte completa e o job Copier do CI são executados
- **THEN** `docs/guia-skills-e-documentos.md` existe no projeto gerado pelo Copier, os índices apontam para ele dentro do teto anti-diluição e os metadados refletem `v4.12.0` e `D54`.
