# Entrega — `fatia-48-sensores-anti-skip-ts-ignore-e-maturidade` (`v4.34.0` / `D76`)

> **Data:** 2026-12-17
> **Versão:** Governança v4.34.0 (`D76`)

## O que mudou na prática
- **Trava contra testes desativados (`.skip`):** nenhum agente consegue mais "deixar o teste verde" desligando testes quebrados com `.skip(`, `xit(`, `xdescribe(`, `{ skip: true }` ou `@pytest.mark.skip` — o bloqueio acontece tanto no momento de editar o arquivo quanto antes do commit e no CI.
- **Trava contra silenciar erros de tipo (`@ts-nocheck` / `@ts-ignore`):** impede que a IA esconda erros de tipagem em código de produção TypeScript/JavaScript com `@ts-nocheck` ou `@ts-ignore`, preservando `@ts-expect-error`, testes e `.d.ts` sem falsos positivos.
- **Dois avisos leves de maturidade (sem travar projetos pequenos):** lembra de preencher a Seção 6 do `docs/runbook.md` (restore testado, saída de fornecedores, DNS e custos) quando surgir arquivo de deploy no projeto, e avisa se houver skill externa em `.agents/skills/` sem `skills-lock.json` versionado na raiz.
- **Checagem não-destrutiva pós-atualização:** `/atualizar-governanca` agora lembra o agente de conferir o `CHANGELOG` após `copier update` e oferecer adicionar apenas os trechos novos em arquivos protegidos (`_skip_if_exists`), sem sobrescrever nada do projeto.

## Onde encontrar e como usar
- **Sensores bloqueantes:** `template/scripts/lib/sensores-codigo.mjs`, `template/scripts/verificar-governanca.mjs` e `template/scripts/lib/hook-guards.mjs` (ativos automaticamente em todo projeto governado).
- **Avisos de maturidade:** `template/scripts/lib/sensores-maturidade.mjs` (exibidos automaticamente ao rodar `node scripts/verificar-governanca.mjs`).
- **Atualização de projetos antigos:** `template/.agents/skills/atualizar-governanca/SKILL.md` (Passo 4).

## Como testar na prática
1. Execute a suíte dedicada da Fatia 48:
   ```bash
   node --test tests/sensores-anti-skip-ts-ignore-maturidade.test.mjs
   ```
   **Esperado:** `6 passed, 0 failed`.
2. Valide as especificações OpenSpec:
   ```bash
   npx --yes @fission-ai/openspec validate --all --no-interactive
   ```
   **Esperado:** `0 failed`.
