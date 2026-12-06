# painel-metricas Specification

## Purpose

TBD - created by archiving change fatia-30-painel-local-metricas-git. Update Purpose after archive.

## Requirements

### Requirement: Coleta de Métricas Git e Estimativa de Tokens Zero-Dependências
O sistema MUST coletar métricas do repositório Git local usando exclusivamente Node.js ESM nativo e binário `git`, filtrando lockfiles, `node_modules`, `.git`, artefatos de build e arquivos binários.

#### Scenario: Repositório Git válido com histórico de commits
- **GIVEN** um diretório pertencente a um repositório Git com ao menos um commit
- **WHEN** `coletarMetricasProjeto(diretorio)` é executado
- **THEN** retorna resumo (`branch`, `totalCommits`, `totalAutores`, `totalArquivos`, `linhasUteis`, `tokensEstimados`), série temporal de commits (`+`/`-`/saldo), distribuição por categoria (`producao`, `testes`, `documentacao`), ranking dos maiores arquivos por tokens/linhas úteis (com flag `acimaLimite350`) e hotspots de churn

#### Scenario: Diretório sem repositório Git ou sem commits
- **GIVEN** um diretório que não é um repositório Git válido
- **WHEN** `coletarMetricasProjeto(diretorio)` é executado
- **THEN** lança erro estruturado legível sem expor stack trace bruto ao usuário

### Requirement: Servidor HTTP Local Efêmero com Atualização Viva
O sistema MUST subir um servidor HTTP local em `127.0.0.1` servindo a interface HTML e os dados frescos do Git em `GET /api/metricas`, suportando recarregamento (F5) sem criar arquivos temporários no repositório.

#### Scenario: Requisição à API de métricas e encerramento gracioso
- **GIVEN** o servidor `painel-projeto.mjs` iniciado com `--no-open` em uma porta livre
- **WHEN** um cliente realiza `GET /` e `GET /api/metricas`
- **THEN** recebe HTML `200 OK` com a interface do painel e JSON `200 OK` com as métricas atualizadas do repositório, encerrando o servidor ao receber `POST /api/encerrar`

### Requirement: Atalho Windows `.bat` e Modo CLI JSON
O template MUST incluir `abrir-painel.bat` na raiz do projeto distribuído (e na raiz da matriz) com terminação CRLF, além de suportar `--json` no terminal para saída direta em JSON.

#### Scenario: Execução via CLI com flag `--json`
- **GIVEN** o repositório da matriz ou um projeto gerado pelo Copier
- **WHEN** `node template/scripts/painel-projeto.mjs --json` é executado
- **THEN** imprime JSON válido das métricas no `stdout` e encerra com código `0`
