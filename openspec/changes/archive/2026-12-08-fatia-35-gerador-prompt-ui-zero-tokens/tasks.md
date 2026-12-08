# Tarefas — `fatia-35-gerador-prompt-ui-zero-tokens`

- [x] 1. [Vermelho] Criar `tests/gerar-prompt-ui.test.mjs` testando CLI (`--instrucao`, múltiplos arquivos, bloqueio de `.env*`, erro em arquivo inexistente), skill `preparar-prompt-ui/SKILL.md`, `.gitignore`, `classificar-arquivos.mjs`, `guia-skills-e-documentos.md`, índices, CI e SemVer `4.21.0` (`D63`); provar falha inicial com `node --test`.
- [x] 2. [Verde] Implementar `template/scripts/gerar-prompt-ui.mjs` (≤ 150 linhas úteis, ESM puro zero-deps) e registrar em `classificar-arquivos.mjs`, `template/.gitignore` e `.gitignore`; provar via `tests/gerar-prompt-ui.test.mjs`.
- [x] 3. [Verde] Criar `template/.agents/skills/preparar-prompt-ui/SKILL.md` com fluxo em 4 passos (localizar arquivos → redigir instruções da tela → rodar CLI sem colar código no chat → retorno seguro pelos tokens); provar via `tests/gerar-prompt-ui.test.mjs`.
- [x] 4. [Verde] Atualizar `template/docs/guia-skills-e-documentos.md` (19 skills, Cola Rápida, Catálogo e `.agents/prompt-ui.txt`), `template/AGENTS.md` (≤ 130 linhas), `AGENTS.md` (raiz) e `template/README.md.jinja`; provar via `tests/guia-skills-e-documentos.test.mjs`.
- [x] 5. [Verde & Validar] Atualizar `docs/arquitetura.md` (§5), `.github/workflows/ci.yml`, `lefthook.yml`, SemVer `4.21.0` (`D63`) e rodar `npm test`, `node --check`, `verificar-governanca.mjs` e `openspec validate --all --no-interactive`.

## Roteiro de Validação Prática
- Executar `node template/scripts/gerar-prompt-ui.mjs template/scripts/lib/painel-html.mjs` e conferir o arquivo `.agents/prompt-ui.txt`.
- Executar `npm test` confirmando 100% verde.

## Notas de Sessão
- Plano ajustado para skill dedicada `preparar-prompt-ui` sem alterar `vistoria-ui`.
