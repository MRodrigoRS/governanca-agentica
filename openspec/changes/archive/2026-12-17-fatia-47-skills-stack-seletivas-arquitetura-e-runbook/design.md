# Design: `fatia-47-skills-stack-seletivas-arquitetura-e-runbook`

## Context
A Governança v4.32.0 já opera com 19 skills integradas, OpenSpec v2, Gates 0/1/2 e travas determinísticas em `template/scripts/`. O objetivo desta fatia é incorporar exclusivamente as lacunas validadas com o mantenedor sem inchar `template/AGENTS.md` nem mexer no motor determinístico:
1. Refinar `inicializar-stack/SKILL.md` e `inicializar-stack/references/catalogo-stacks.md` para instalação seletiva (`--skill`), condicional e evolutiva via `skills.sh`, usando o `skills-lock.json` nativo do `vercel-labs/skills` (pesquisa viva confirmou schema v2 com `source`, `commit` e `computedHash` SHA-256 + `npx skills check` / `update` / `install --frozen-lockfile`).
2. Introduzir a régua evolutiva de Arquitetura Proporcional e Portas/Adaptadores em `catalogo-stacks.md`, `inicializar-stack/SKILL.md` e `template/docs/arquitetura.md` (Seção 6).
3. Adicionar a Seção 6 de continuidade, anti-lock-in operacional e custos em `template/docs/runbook.md`, mantendo 100% de compatibilidade com os testes existentes (`tests/template-docs.test.mjs`, `tests/hardening-producao.test.mjs`).
4. Adicionar subbloco compacto de registro de skills externas em `template/openspec/project.md.jinja` (§2).

## Decisions
- **Zero gerenciador próprio de skills:** `skills-lock.json` do `vercel-labs/skills` já resolve pinagem por commit + SHA-256 + restauração determinística (`--frozen-lockfile`).
- **Zero duplicação de processo:** `obra/superpowers`, `addyosmani/agent-skills` e `sickn33/agentic-awesome-skills` ficam explicitamente fora do template; Segurança permanece 100% interna (`auditoria-seguranca` + Artigo 7) e GAS permanece interno.
- **Precedência explícita e resolução de conflito real:** Na pesquisa viva da skill `affaan-m/ecc` (`hexagonal-architecture`), ela recomenda fakes para testes de casos de uso e testes reais para adaptadores. A governança explicita que, sob o Artigo 2.6, fakes são aceitos apenas em testes unitários puros de domínio/orquestração e **nunca** substituem testes de integração reais dos adaptadores de banco.
- **Caráter evolutivo (anti-overengineering):** Nenhuma dessas camadas (hexagonal, skills de bancos/frameworks ainda não adotados, preenchimento completo da Seção 6 do Runbook) é exigida no dia 1 para projetos pequenos ou locais — elas entram sob demanda quando o projeto cresce ou chega à fatia de deploy/Go-Live.
- **Orçamento de contexto preservado:** `template/AGENTS.md` e `template/constitution.md` recebem apenas o bump SemVer `4.33.0`, preservando o orçamento anti-diluição da Fatia 42.

## Fontes Consultadas (Pesquisa Viva)
- `https://github.com/vercel-labs/skills` (`skills-lock.json` v2, `computedHash`, `check`, `update`, `install --frozen-lockfile`)
- `https://github.com/supabase/agent-skills` (`supabase`, `supabase-postgres-best-practices`)
- `https://github.com/vercel-labs/agent-skills` (`vercel-react-best-practices`)
- `https://github.com/affaan-m/ecc` (`hexagonal-architecture` — instructions-only)

## Arquitetura e Contratos
- Contratos documentais e templates Copier sob `template/`: `inicializar-stack/SKILL.md`, `inicializar-stack/references/catalogo-stacks.md` (§9B), `docs/arquitetura.md` (§6), `docs/runbook.md` (§6) e `openspec/project.md.jinja` (§2).
- Sem alteração em `template/scripts/*.mjs` nem criação de nova pasta de skill (mantidas as 19 skills no template).

## Interface e Telas
- Não se aplica: fatia exclusiva de templates, documentação e suíte de testes automatizados (`cli-biblioteca`), sem interface gráfica alterada.

## Regras, Validações e Segurança
- Precedência absoluta da Governança v4 sobre skills externas; fakes unitários de `hexagonal-architecture` nunca substituem testes reais de banco (Artigo 2.6).
- Segurança (AppSec) permanece sob autoridade única interna (`auditoria-seguranca` + Artigo 7) e Google Apps Script (GAS) permanece interno.
- Validação determinística por `tests/skills-stack-arquitetura-runbook.test.mjs`, `openspec validate` e prova em repositório descartável via `uvx copier copy` + `npx skills add --skill` + `skills-lock.json` + `--frozen-lockfile`.
