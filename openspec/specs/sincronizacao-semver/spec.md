# sincronizacao-semver Specification

## Purpose

TBD - created by archiving change fatia-52-script-sincronizacao-semver-matriz. Update Purpose after archive.

## Requirements

### Requirement: Sincronização Atômica dos 9 Ponteiros SemVer da Matriz
O script `scripts/sincronizar-versao.mjs` DEVE atualizar deterministicamente os 9 arquivos de versão da matriz (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md`, `CHANGELOG.md`) somente após validar todos os marcadores em memória, rejeitando SemVer inválido e sem gravar parcialmente em caso de erro.

#### Scenario: Sincronização completa com SemVer válido
- **GIVEN** um diretório espelho da matriz na versão `4.37.0` contendo os 9 arquivos com seus marcadores canônicos
- **WHEN** `sincronizarVersaoMatriz(dir, '4.38.0')` é executado
- **THEN** todos os 9 arquivos são atualizados para `4.38.0` preservando o restante do conteúdo intacto
- **AND** uma chamada subsequente com `{ check: true }` retorna `ok: true` sem divergências.

#### Scenario: Falha atômica sem escrita parcial quando falta marcador ou arquivo
- **GIVEN** um diretório onde um dos 9 arquivos está ausente ou sem o marcador esperado
- **WHEN** `sincronizarVersaoMatriz(dir, '4.38.0')` é executado
- **THEN** a operação falha retornando `ok: false` com a lista explícita de erros
- **AND** nenhum dos demais arquivos no disco é modificado.

### Requirement: Modos `--dry-run`, `--check` e Isolamento Fora de `template/`
O script DEVE suportar `--dry-run` (relatar alterações sem tocar o disco) e `--check` (comparar os demais 8 arquivos contra `package.json`), mantendo-se estritamente na raiz (`scripts/sincronizar-versao.mjs`) sem vazar para `template/`.

#### Scenario: Modo `--dry-run` não modifica arquivos e `--check` detecta dessincronia
- **GIVEN** um diretório espelho na versão `4.37.0`
- **WHEN** executado com `{ dryRun: true }` para `4.38.0`, nenhum arquivo em disco é alterado
- **AND** quando um único arquivo diverge para `4.36.0`, `{ check: true }` retorna `ok: false` apontando exatamente o arquivo dessincronizado.
