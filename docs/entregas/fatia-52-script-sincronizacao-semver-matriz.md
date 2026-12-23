# Entrega — Fatia 52: Script de Sincronização SemVer da Matriz (`v4.38.0`)

## O que mudou na prática
- A atualização de versão da matriz (`governanca-agentica`) deixou de exigir 9 edições manuais por entrega: agora basta executar `npm run versao -- <X.Y.Z>` para sincronizar atomicamente todos os 9 ponteiros mecânicos de SemVer em menos de 1 segundo.
- O script valida todas as substituições em memória antes de gravar no disco (zero escrita parcial em caso de erro ou marcador ausente), oferece simulação segura via `--dry-run` e auditoria instantânea de sincronia via `--check`.
- O utilitário foi criado estritamente na raiz da matriz (`scripts/sincronizar-versao.mjs`, fora de `template/`), garantindo que não vaze para repositórios consumidores gerados pelo Copier.

## Onde encontrar e como usar
- **Script exclusivo da matriz:** [scripts/sincronizar-versao.mjs](../../scripts/sincronizar-versao.mjs)
- **Suíte de testes:** [tests/sincronizar-versao.test.mjs](../../tests/sincronizar-versao.test.mjs)
- **Comandos principais:**
  - Simular bump sem gravar: `npm run versao -- 4.39.0 --dry-run`
  - Aplicar bump nos 9 arquivos: `npm run versao -- 4.39.0`
  - Auditar sincronia atual contra `package.json`: `npm run versao -- --check`

## Como testar na prática
1. Execute `npm run versao -- --check` na raiz e confirme `[VERSÃO] OK: todos os 9 arquivos estão sincronizados em v4.38.0.`
2. Execute `npm run versao -- 4.99.0 --dry-run` e confirme a listagem dos 9 arquivos sem alterar `git status`.
3. Execute `node --test tests/sincronizar-versao.test.mjs` para validar todos os 5 cenários automatizados (incluindo falha atômica e isolamento fora de `template/`).
