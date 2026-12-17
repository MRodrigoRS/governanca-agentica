# Proposal: Sensores Anti-Skip, Anti-@ts-ignore, Maturidade e Pós-Update (`fatia-48`)

## Why
Uma auditoria nos sensores determinísticos da Governança v4.33.0 identificou duas brechas clássicas de atalhos de LLM ainda descobertas (desativar testes com `.skip`/`xit`/`@pytest.mark.skip` e silenciar o compilador TypeScript com `@ts-nocheck`/`@ts-ignore` em produção), dois pontos leves de maturidade (`docs/runbook.md` §6 com placeholders no deploy e skills externas sem `skills-lock.json`) e o risco de projetos antigos não receberem novas seções em arquivos protegidos por `_skip_if_exists` após `copier update`.

## What Changes
- **Bloqueio Anti-`.skip` em Testes (`sensores-codigo.mjs` + `hook-guards.mjs`):** bloquear `.skip(`, `.skip\``, `xit(`, `xdescribe(`, `xtest(`, `{ skip: true }` e `@pytest.mark.skip` em arquivos de teste.
- **Bloqueio Anti-`@ts-nocheck`/`@ts-ignore` em Produção (`sensores-codigo.mjs` + `verificar-governanca.mjs` + `hook-guards.mjs`):** nova função `verificarSupressaoTipagem` bloqueando `@ts-nocheck` e `@ts-ignore` em produção JS/TS, mantendo `@ts-expect-error`, testes e `.d.ts` permitidos.
- **2 Avisos Leves Não-Bloqueantes (`sensores-maturidade.mjs`):** detecção de placeholders da Seção 6 de `docs/runbook.md` quando há infraestrutura de deploy e aviso quando houver skill externa em `.agents/skills/` sem `skills-lock.json` na raiz.
- **Checagem Pós-Update em `_skip_if_exists` (`atualizar-governanca/SKILL.md`):** orientar oferta não-destrutiva de seções novas (ex.: `.gitignore`, `docs/runbook.md` §6, `docs/arquitetura.md` §6) após `copier update`.
- **Sincronia SemVer `v4.34.0` (`D76`) e Suíte Test-First (`tests/sensores-anti-skip-ts-ignore-maturidade.test.mjs`).**

## Impact
- **Código de produção da matriz:** `template/scripts/lib/sensores-codigo.mjs`, `template/scripts/verificar-governanca.mjs`, `template/scripts/lib/hook-guards.mjs`, `template/scripts/lib/sensores-maturidade.mjs` (todos preservando o teto `<= 350` linhas úteis).
- **Template e documentação:** `template/.agents/skills/atualizar-governanca/SKILL.md`, `package.json`, `template/AGENTS.md`, `template/constitution.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md`, `CHANGELOG.md`.

## O que Fica de Fora (Out of Scope)
- Proibição de `any` por regex ou bloqueio de `console.log`.
- Bloqueio rígido (`exit 1`) para `skills-lock.json` ou `docs/runbook.md` §6 (mantidos informativos).
- Retirar arquivos do projeto de `_skip_if_exists` no `copier.yml`.
