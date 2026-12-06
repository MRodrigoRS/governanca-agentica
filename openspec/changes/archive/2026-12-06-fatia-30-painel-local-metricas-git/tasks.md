# Tarefas — Fatia 30: Painel Web Local de Métricas Git

- [x] 1. **(Vermelho)** Criar `tests/painel-projeto.test.mjs` cobrindo coleta real em repositório Git temporário (commits, `+`/`-` linhas, tokens, filtro de lockfile, divisão Produção/Testes/Docs, flag `> 350`), servidor HTTP local (`GET /`, `GET /api/metricas`, `POST /api/encerrar`), modo `--json`, existência/CRLF de `abrir-painel.bat` e documentação/versão `4.16.0`; rodar e confirmar falha legítima.
- [x] 2. **(Verde)** Implementar `template/scripts/lib/metricas-git.mjs` (< 350 linhas) com coleta Git real, filtros e estimativa de tokens.
- [x] 3. **(Verde)** Implementar `template/scripts/lib/painel-html.mjs` (< 350 linhas) com interface responsiva, gráficos SVG e os 4 estados assíncronos.
- [x] 4. **(Verde)** Implementar `template/scripts/painel-projeto.mjs` (< 350 linhas) com servidor `127.0.0.1`, CLI (`--no-open`, `--port`, `--json`), `template/abrir-painel.bat` e `abrir-painel.bat`.
- [x] 5. **(Verde)** Atualizar `template/scripts/lib/classificar-arquivos.mjs`, `docs/arquitetura.md`, `template/docs/guia-skills-e-documentos.md`, `AGENTS.md`, `template/AGENTS.md`, `template/README.md.jinja`, `README.md`, `.github/workflows/ci.yml`, `package.json` (`4.16.0`), `CHANGELOG.md`, `00_INDICE_E_DECISOES.md` (`D58`) e flexibilizar regex de versão em `tests/feedback-governanca.test.mjs`.
- [x] 6. **(Refatorar & Validar)** Revisar limites de 350 linhas, nomes em PT-BR, executar `npm test`, `node template/scripts/verificar-governanca.mjs`, `npx --yes @fission-ai/openspec validate --all --no-interactive` e Prova de Runtime real (`--json` + servidor `--no-open` + `curl` em `/` e `/api/metricas`).

## Roteiro de Validação Prática

1. No terminal do repositório, execute `npm run painel` (ou dê dois cliques em `abrir-painel.bat` no Windows).
2. Observe o navegador abrir automaticamente em `http://127.0.0.1:<porta>` exibindo total de commits, linhas úteis, tokens estimados, gráfico de evolução e top arquivos.
3. Faça uma alteração ou novo commit e aperte **F5** (ou clique em **Atualizar agora**) para confirmar que os números atualizam ao vivo.
4. Clique em **Encerrar servidor** (ou pressione `Ctrl+C` no terminal) para finalizar.

## Notas de Sessão

- **Status:** Aguardando aprovação do Gate 1.
- **Próximo passo:** Aprovar `plano-fatia-30.md` para iniciar o Test-First (`tests/painel-projeto.test.mjs`).
