# governanca Specification

## Purpose

TBD - created by archiving change fatia-39-notificacao-automatica-atualizacao. Update Purpose after archive.

## Requirements

### Requirement: Detecção e comparação de versão da Governança com cache local de 24h
O sistema MUST ler `_commit` e `_src_path` de `.copier-answers.yml`, comparar a versão instalada com a tag SemVer mais recente do repositório matriz via `git ls-remote --tags` (com timeout curto e fallback seguro offline) e armazenar o resultado em `.git/governanca-update-cache.json` com TTL de 24 horas.

#### Scenario: Nova versão disponível na matriz sem cache válido
- **GIVEN** um repositório consumidor com `.copier-answers.yml` contendo `_commit: v4.24.0` e `_src_path: gh:MRodrigoRS/governanca-agentica`
- **AND** ausência de cache válido em `.git/governanca-update-cache.json`
- **WHEN** a função de verificação de atualização é executada e o remoto retorna a tag `v4.25.0`
- **THEN** o módulo retorna `temAtualizacao: true`, `versaoAtual: "v4.24.0"`, `versaoMaisRecente: "v4.25.0"` e grava o cache com timestamp atual em `.git/governanca-update-cache.json`.

#### Scenario: Cache válido dentro da janela de 24 horas evita consulta de rede
- **GIVEN** um arquivo `.git/governanca-update-cache.json` gravado há menos de 24 horas com `ultimaTag: "v4.25.0"`
- **WHEN** a verificação de atualização é executada novamente
- **THEN** o módulo reutiliza `ultimaTag` do cache sem disparar `git ls-remote`.

#### Scenario: Falha de rede, timeout ou ausência de .copier-answers.yml nunca quebra o fluxo
- **GIVEN** um repositório sem `.copier-answers.yml` ou sem conectividade de rede (timeout/erro no `git ls-remote`)
- **WHEN** a verificação de atualização é executada
- **THEN** o módulo retorna `temAtualizacao: false` silenciosamente sem lançar exceção e sem bloquear o caller.

### Requirement: Notificação não-bloqueante no post-commit (Lefthook) e no SessionStart (hook-agente)
O sistema MUST exibir o aviso de atualização disponível no `post-commit` do `template/lefthook.yml` (via `lefthook-runner.mjs`) e injetar o alerta no início de `obterMensagemSessao` em `template/scripts/hook-agente.mjs`, sem truncamento prematuro e com código de saída `0`.

#### Scenario: Exibição de aviso após commit bem-sucedido via post-commit
- **GIVEN** um repositório consumidor com versão desatualizada em `.copier-answers.yml`
- **WHEN** `node scripts/lib/lefthook-runner.mjs post-commit` é executado após um commit
- **THEN** o comando imprime no terminal a mensagem informando a versão atual, a nova versão e o comando de atualização (`/atualizar-governanca` ou `uvx copier update`), encerrando com código `0`.

#### Scenario: Injeção do aviso no início de SessionStart sem corte pelo limite de 600 chars
- **GIVEN** um repositório com mudança ativa extensa em `openspec/changes/` e atualização disponível detectada
- **WHEN** `hook-agente.mjs session-start` gera a mensagem de sessão
- **THEN** o aviso de atualização aparece imediatamente após `"Governança Agêntica Ativa."` antes do resumo da mudança ativa, preservando visibilidade integral dentro dos 600 caracteres.
