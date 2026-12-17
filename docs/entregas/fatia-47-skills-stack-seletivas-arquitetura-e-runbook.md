# Entrega — `fatia-47-skills-stack-seletivas-arquitetura-e-runbook` (`v4.33.0` / `D75`)

> **Data:** 2026-12-17
> **Versão:** Governança v4.33.0 (`D75`)

## O que mudou na prática
- **Instalação seletiva, condicional e evolutiva de skills oficiais no Gate 0:** projetos novos (ou projetos existentes que adotarem novas tecnologias ao crescer) passam a instalar apenas a skill exata da tecnologia via `--skill`: `supabase-postgres-best-practices` para qualquer PostgreSQL, `supabase` apenas para plataforma Supabase, `vercel-react-best-practices` para React/Next.js e `affaan-m/ecc --skill hexagonal-architecture` apenas sob demanda no Nível 3 — sem instalar pacotes concorrentes (`obra/superpowers`, `addyosmani/agent-skills`) nem duplicar Segurança (mantida interna em `auditoria-seguranca`) ou Google Apps Script (mantido interno).
- **Rastreabilidade nativa e precedência explícita:** versionamento do `skills-lock.json` gerado pelo `skills` CLI (sem gerenciador próprio), atualização deliberada (`skills check` → revisão → `skills update` / `--frozen-lockfile`), registro enxuto em `openspec/project.md` e precedência da Governança sobre qualquer skill externa (fakes unitários de `hexagonal-architecture` nunca substituem testes reais de banco do Artigo 2.6).
- **Arquitetura Proporcional (3 níveis evolutivos) e Portabilidade:** régua clara entre CRUD simples, Monólito Modular com adaptadores em serviços externos e Hexagonal completa sob demanda, registrada em `template/docs/arquitetura.md` (§6) junto à portabilidade aberta dos artefatos da governança.
- **Reforço Operacional do Runbook:** nova Seção 6 em `template/docs/runbook.md` (preenchida evolutivamente até o Go-Live) cobrindo teste real de restauração de backup, plano de saída de fornecedores e propriedade dos dados, domínio/DNS/certificados e limites/alertas de custo.

## Onde encontrar e como usar
- **Perfis seletivos e régua de arquitetura:** `template/.agents/skills/inicializar-stack/SKILL.md` (Eixo 3 e Passo 5) e `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md` (§9B).
- **Registro de skills externas no projeto:** `template/openspec/project.md.jinja` (§2 — *Skills Externas Instaladas*).
- **Fronteiras, isolamento de fornecedores e portabilidade:** `template/docs/arquitetura.md` (§6).
- **Continuidade e anti-lock-in operacional:** `template/docs/runbook.md` (§6).

## Como testar na prática
1. Execute a suíte dedicada da Fatia 47:
   ```bash
   node --test tests/skills-stack-arquitetura-runbook.test.mjs
   ```
   **Esperado:** `6 passed, 0 failed`.
2. Valide as especificações OpenSpec:
   ```bash
   npx --yes @fission-ai/openspec validate --all --no-interactive
   ```
   **Esperado:** `0 failed`.
3. Opcionalmente, gere um repositório descartável com `uvx copier copy --defaults . /tmp/teste-gov` e instale uma skill seletiva com `npx --yes skills add supabase/agent-skills --skill supabase-postgres-best-practices -y` para ver o `skills-lock.json` v2 criado automaticamente.
