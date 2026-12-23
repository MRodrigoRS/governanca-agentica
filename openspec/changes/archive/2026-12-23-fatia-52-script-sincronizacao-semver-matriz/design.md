# Design Técnico — Fatia 52: Script de Sincronização SemVer da Matriz

## Contratos, Dados e Schemas
- **Arquivo:** `scripts/sincronizar-versao.mjs` (Node.js ESM puro, `<= 180` linhas úteis, zero dependências externas, fora de `template/`).
- **API Exportada:**
  - `ALVOS_VERSAO`: lista declarativa dos 9 arquivos e suas regras de substituição regex ancoradas:
    1. `package.json`: `"version": "X.Y.Z"`
    2. `template/constitution.md`: `<!-- governanca:inicio vX.Y.Z`
    3. `template/AGENTS.md`: `<!-- governanca:inicio vX.Y.Z`
    4. `template/openspec/project.md.jinja`: `Governança vX.Y.Z`
    5. `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`: `Governança vX.Y.Z`
    6. `AGENTS.md`: `Governança vX.Y.Z`
    7. `README.md`: `Governança%20vX.Y.Z`
    8. `00_INDICE_E_DECISOES.md`: `Versão vX.Y.Z Estável` e `v4.1.x–vX.Y.Z`
    9. `CHANGELOG.md`: `# Changelog — Governança Agêntica (vX.Y.Z)`
  - `validarSemVer(versao)`: regex `/^\d+\.\d+\.\d+$/`.
  - `sincronizarVersaoMatriz(raiz, versaoAlvo, { dryRun = false, check = false } = {})`:
    - Em modo `check`: lê `version` de `package.json` como referência e verifica se todos os 9 alvos batem com ela, retornando `{ ok, versao, alterados, divergentes, erros }`.
    - Em modo normal / `dryRun`: valida `versaoAlvo`, lê e aplica todas as regras **em memória**, acumula erros se algum arquivo/marcador não casar; só grava no disco se `erros.length === 0 && !dryRun`.
- **CLI:**
  - `npm run versao -- 4.38.0` (aplica)
  - `npm run versao -- 4.38.0 --dry-run` (simula)
  - `npm run versao -- --check` (verifica sincronia atual)
  - Código de saída `0` no sucesso e `1` em erro/divergência.

## Interface e Estados Assíncronos
Não se aplica (`cli-biblioteca`): ferramenta puramente de linha de comando (CLI) da matriz, sem rotas nem interface web.

## Regras de Negócio e Segurança
- **Zero Escrita Parcial:** nenhuma gravação ocorre em disco enquanto qualquer um dos 9 arquivos falhar na validação de existência ou marcador.
- **Isolamento Copier:** vive exclusivamente em `scripts/sincronizar-versao.mjs` na raiz (nunca em `template/scripts/`).
- **Artigo 11 Preservado:** o script nunca executa comandos `git` (`commit`, `tag`, `push`).
- **Fontes Consultadas:** leitura física de `package.json`, `docs/arquitetura.md §5`, `docs/runbook.md`, `lefthook.yml`, `.github/workflows/ci.yml` e os 9 arquivos-alvo da matriz.
