# Tarefas — Fatia 52: Script de Sincronização SemVer da Matriz

- [x] **T1 (Vermelho — Test-First):** Criar `tests/sincronizar-versao.test.mjs` testando sincronização completa dos 9 arquivos em pasta temporária, `--dry-run` sem alterar disco, `--check` verde e vermelho (detectando 1 arquivo dessincronizado), rejeição de SemVer inválido, falha atômica sem escrita parcial quando falta marcador/arquivo, isolamento fora de `template/` e sincronia real da matriz em `4.38.0`, confirmando falha legítima (**Red**) via `node --test tests/sincronizar-versao.test.mjs`.
- [x] **T2 (Verde — Script ESM Zero-Deps):** Implementar `scripts/sincronizar-versao.mjs` (`<= 180` linhas úteis) com `ALVOS_VERSAO`, `validarSemVer`, `sincronizarVersaoMatriz` e entrypoint CLI suportando `<X.Y.Z>`, `--dry-run` e `--check`.
- [x] **T3 (Verde — Integração na Matriz):** Adicionar `"versao": "node scripts/sincronizar-versao.mjs"` em `package.json`, documentar em `AGENTS.md`, `docs/runbook.md` (§1) e `docs/arquitetura.md` (§5), e incluir `node --check scripts/sincronizar-versao.mjs` em `lefthook.yml` e `.github/workflows/ci.yml`.
- [x] **T4 (Verde — Dogfooding `v4.38.0` / `D80` e Prova de Runtime):** Executar `npm run versao -- 4.38.0 --dry-run`, `npm run versao -- 4.38.0` e `npm run versao -- --check` para promover a própria matriz para `v4.38.0`, adicionar a entrada editorial `D80` em `00_INDICE_E_DECISOES.md` e `## [4.38.0]` em `CHANGELOG.md`, e validar `npm test`, `npm run validar:openspec` e `node template/scripts/verificar-governanca.mjs`.

## Roteiro de Validação Prática
1. Executar `npm run versao -- --check` e confirmar saída `OK` com os 9 arquivos sincronizados em `4.38.0`.
2. Executar `npm run versao -- 4.99.0 --dry-run` e confirmar simulação sem modificar `git status`.
3. Executar `npm test`, `npm run validar:openspec` e `node --check scripts/sincronizar-versao.mjs`.

## Notas de Sessão
- Fatia 52 motivada diretamente pela auditoria empírica pós-Fatia 51 (eliminação de 9 edições manuais por release).
- Próximo passo: apresentar relatório de entrega no Gate 2 e aguardar aprovação humana para fechamento atômico (`archive` + commit).
