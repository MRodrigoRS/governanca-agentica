# Design: Documento Persistente de Entregas (`fatia-32-documento-persistente-entregas`)

## Contratos, Dados e Schemas
- **Pasta no template:** `template/docs/entregas/.gitkeep` (fora de `_skip_if_exists` para propagar a pasta em `copier update`), com `docs/entregas/*.md` listado em `_skip_if_exists` no `copier.yml` para nunca sobrescrever entregas do projeto consumidor.
- **Módulo determinístico:** `template/scripts/lib/auditar-entregas.mjs` (ESM puro, zero dependências externas, `<= 350` linhas úteis), exportando `auditarDocumentosDeEntrega({ cwd, arquivosModificados })` retornando `{ erros: string[], avisos: string[] }`.
- **Regra do sensor:**
  - Só ativa se `existsSync(join(cwd, 'docs', 'entregas'))` for verdadeiro (preserva compatibilidade com suítes unitárias antigas sem `docs/entregas/`).
  - Detecta pastas `openspec/changes/archive/<YYYY-MM-DD->(fatia-[^/]+)/` presentes em `arquivosModificados` (staged ou `--ci` `HEAD~1..HEAD`).
  - Para cada `fatia-XX-<slug>` arquivada, exige `docs/entregas/fatia-XX-<slug>.md` no disco com `>= 8` linhas úteis não vazias e presença dos 3 cabeçalhos (`## O que mudou na prática`, `## Onde encontrar e como usar`, `## Como testar na prática`) sem placeholders (`[preencher]`, `TODO:`, `TBD:`).
- **Integração:** `template/scripts/verificar-governanca.mjs` importa e agrega `auditarDocumentosDeEntrega` junto aos demais validadores.

## Interface e Estados Assíncronos
- Não se aplica interface web/PWA: módulo CLI/ESM puro na matriz `governanca-agentica` (`Reutilizar vs. Extrair Novo`: extrai em `template/scripts/lib/auditar-entregas.mjs` respeitando a Catraca Anti-Monólito de `verificar-governanca.mjs`).

## Regras de Negócio e Segurança
- **Linguagem Humana:** O documento em `docs/entregas/` deve explicar a entrega para humanos sem jargão técnico, complementando (não substituindo) o artefato de chat `entrega-fatia-XX.md`.
- **Fontes Consultadas:** Leitura física de `template/scripts/verificar-governanca.mjs`, `template/scripts/lib/auditar-openspec.mjs`, `tests/auditar-matriz-requisitos.test.mjs` e `copier.yml` (conhecimento interno do repositório matriz).
