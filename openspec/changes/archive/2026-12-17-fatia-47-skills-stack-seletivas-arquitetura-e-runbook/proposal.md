# Proposal: Skills Seletivas de Stack, Arquitetura Proporcional e Reforço Operacional do Runbook (`fatia-47`)

## Why
Na Governança v4.32.0, o núcleo de processo, gates humanos e enforcement determinístico já supera pacotes concorrentes de mercado (`obra/superpowers`, `addyosmani/agent-skills`). Contudo, uma auditoria cruzada identificou três lacunas concretas:
1. O Gate 0 (`inicializar-stack`) recomendava instalar pacotes inteiros via `skills.sh` (ex.: `vercel-labs/agent-skills` completo, puxando skills que conflitam com `vistoria-ui` ou deploy em VPS), sem instalar por `--skill`, sem separar Postgres puro de plataforma Supabase, sem registrar no projeto quais skills externas entraram, sem orientar versionamento do `skills-lock.json` nativo e sem regra explícita de precedência da governança.
2. Faltava uma régua objetiva e evolutiva de **Arquitetura Proporcional e Portas/Adaptadores** para evitar tanto *overengineering* em CRUDs simples quanto *vendor lock-in* em integrações externas críticas.
3. `template/docs/runbook.md` cobria deploy, *smoke check*, migrations e logs, mas não formalizava teste real de restauração de backup, plano de saída de fornecedores (*exit strategy*), domínio/DNS e tetos/alertas de custo.

## What Changes
- **Instalação seletiva, condicional e evolutiva de skills oficiais (`inicializar-stack/SKILL.md`, `catalogo-stacks.md`, `project.md.jinja`):**
  - Instalações pontuais com `--skill` por perfil de stack (base `grill-me`/`grilling`, Postgres `supabase-postgres-best-practices`, Supabase `supabase`, React/Next `vercel-react-best-practices`, Hexagonal sob demanda `affaan-m/ecc --skill hexagonal-architecture`).
  - Versionamento do `skills-lock.json` nativo do `vercel-labs/skills` (sem criar gerenciador próprio), atualização deliberada (`skills check` → revisão → `skills update` / `skills install --frozen-lockfile`) e tabela enxuta de registro em `openspec/project.md`.
  - Precedência explícita da governança sobre skills externas (incluindo compatibilização entre fakes unitários de `hexagonal-architecture` e o Artigo 2.6 de testes reais em adaptadores de banco).
  - Segurança mantida como autoridade única interna (`auditoria-seguranca` + Artigo 7) e Google Apps Script (GAS) declarado como lacuna interna.
- **Arquitetura Proporcional e Anti-Lock-In (`template/docs/arquitetura.md`, `inicializar-stack`, `catalogo-stacks.md`):**
  - Régua evolutiva em 3 níveis (CRUD simples → Monólito Modular com adaptadores nos serviços externos → Hexagonal completa sob demanda fatia a fatia).
  - Seção de Fronteiras e Isolamento de Fornecedores + nota de portabilidade aberta dos artefatos da governança (preservando §§1–5).
- **Continuidade e Anti-Lock-In Operacional (`template/docs/runbook.md`):**
  - Nova Seção 6 (*Continuidade, Anti-Lock-In Operacional e Custos*) de preenchimento evolutivo até o Go-Live, preservando intactas as Seções 1–5.
- **Sincronia SemVer `v4.33.0` (`D75`) e Suíte Test-First (`tests/skills-stack-arquitetura-runbook.test.mjs`).**

## Impact
- **Arquivos modificados:** `template/.agents/skills/inicializar-stack/SKILL.md`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `template/docs/arquitetura.md`, `template/docs/runbook.md`, `template/openspec/project.md.jinja`, `package.json`, `template/AGENTS.md`, `template/constitution.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md`, `CHANGELOG.md`.
- **Arquivos criados:** `tests/skills-stack-arquitetura-runbook.test.mjs`.
- **Sem impacto regressivo:** nenhum script do motor (`template/scripts/*.mjs`) é alterado; `docs/arquitetura.md`, `docs/runbook.md` e `openspec/project.md` permanecem protegidos por `_skip_if_exists` no `copier.yml`.

## O que Fica de Fora (Out of Scope)
- Substituição do núcleo da Governança v4 por `obra/superpowers`, `addyosmani/agent-skills` ou `sickn33/agentic-awesome-skills`.
- Criação de script gerenciador próprio de lockfile/hash/rollback (reusamos integralmente o `skills-lock.json` nativo do `vercel-labs/skills`).
- Alteração nos scripts determinísticos (`template/scripts/*.mjs`) ou criação de nova pasta de skill no template.
