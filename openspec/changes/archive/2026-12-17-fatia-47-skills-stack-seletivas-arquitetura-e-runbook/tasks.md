# Tasks: `fatia-47-skills-stack-seletivas-arquitetura-e-runbook` (`v4.33.0` / `D75`)

## Checklist de Execução (Test-First)
- [x] **T1 (Vermelho):** Criar `tests/skills-stack-arquitetura-runbook.test.mjs` cobrindo instalação seletiva `--skill`, fronteira Postgres vs. Supabase, `skills-lock.json` nativo, precedência da governança (fakes vs. Artigo 2.6), segurança/GAS internos, régua evolutiva de arquitetura proporcional, `docs/arquitetura.md` §6, `docs/runbook.md` §6, `openspec/project.md.jinja` §2 e sincronia `v4.33.0` / `D75`; executar e comprovar falha (Vermelho).
- [x] **T2 (Verde — Skills Seletivas & Gate 0):** Atualizar `template/.agents/skills/inicializar-stack/SKILL.md`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md` e `template/openspec/project.md.jinja`.
- [x] **T3 (Verde — Arquitetura & Runbook):** Atualizar `template/docs/arquitetura.md` (§6) e `template/docs/runbook.md` (§6), preservando intactas todas as seções anteriores.
- [x] **T4 (Verde — Sincronia SemVer `v4.33.0` e Memória):** Atualizar `package.json`, `template/AGENTS.md`, `template/constitution.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md` (`D75`), `CHANGELOG.md` e ajustar eventual asserção estrita de versão `4.32.0` em testes anteriores (se houver).
- [x] **T5 (Verificação & Prova de Runtime):** Executar `node --test tests/skills-stack-arquitetura-runbook.test.mjs` (Verde), `npm test`, `npx --yes @fission-ai/openspec validate --all --no-interactive`, `node template/scripts/verificar-governanca.mjs` e prova real em repositório descartável via `uvx copier copy --defaults . <tmp>` (+ teste de `npx --yes skills add` / `skills-lock.json` com declaração honesta caso o sandbox restrinja rede).

## Roteiro Prático de Validação Humana (Gate 2)
1. Inspecionar `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md` (§9B) e `template/.agents/skills/inicializar-stack/SKILL.md` (Eixo 3 e Passo 5) confirmando os comandos `--skill`, `skills-lock.json`, precedência da governança e caráter evolutivo.
2. Inspecionar `template/docs/arquitetura.md` (§6) e `template/docs/runbook.md` (§6) confirmando a régua de 3 níveis de arquitetura e os 4 pilares operacionais (restore testado, plano de saída, DNS, custos).
3. Rodar `npm test` e `node template/scripts/verificar-governanca.mjs` confirmando 100% verde.

## Notas de Sessão
- Fatia 47 aberta após aprovação do plano `plano-fatia-47.md` no Gate 1.
