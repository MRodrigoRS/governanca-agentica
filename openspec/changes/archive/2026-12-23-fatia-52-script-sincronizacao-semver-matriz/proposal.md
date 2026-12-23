# Proposta — Fatia 52: Script de Sincronização SemVer da Matriz (`scripts/sincronizar-versao.mjs`)

## Por que
Hoje, a cada fatia ou release da matriz `governanca-agentica`, a sincronia do número SemVer (`X.Y.Z`) precisa ser editada manualmente em 9 arquivos distintos (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md` e `CHANGELOG.md`). Isso consome chamadas de edição repetitivas, tokens e risco de esquecer um ponteiro até cair nos testes.

## O que muda
1. **Novo script exclusivo da matriz `scripts/sincronizar-versao.mjs` (`<= 180` linhas úteis, ESM nativo zero-deps, fora de `template/`):**
   - Recebe a nova versão SemVer estrita (`X.Y.Z`) e sincroniza todos os 9 ponteiros mecânicos de versão de uma só vez.
   - Valida e prepara todas as substituições **em memória antes de gravar**, falhando explicitamente (`exit 1`) sem escrita parcial se qualquer arquivo ou marcador estiver ausente.
   - Suporta `--dry-run` (mostra alterações sem gravar em disco) e `--check` (audita se os 9 arquivos estão 100% sincronizados com a versão em `package.json`).
   - Exporta a função pura `sincronizarVersaoMatriz(raiz, versaoAlvo, opcoes)` para testes automatizados isolados.
2. **Integração na matriz:** comando `"versao": "node scripts/sincronizar-versao.mjs"` em `package.json`, documentação em `AGENTS.md`, `docs/runbook.md` (§1) e `docs/arquitetura.md` (§5), e `node --check scripts/sincronizar-versao.mjs` em `lefthook.yml` e `.github/workflows/ci.yml`.
3. **Suíte Test-First (`tests/sincronizar-versao.test.mjs`) e Dogfooding `v4.38.0` (`D80`):** o próprio script executará o bump `4.37.0` → `4.38.0` na entrega desta fatia.

## Fica de Fora
- Escrita automática de prosa editorial em `CHANGELOG.md` (bullets da versão) ou da linha de decisão `DXX` em `00_INDICE_E_DECISOES.md`.
- Execução automática de `git commit`, `git tag` ou `git push` (preservando o Artigo 11).
- Distribuição do script dentro de `template/` (exclusivo da matriz).
