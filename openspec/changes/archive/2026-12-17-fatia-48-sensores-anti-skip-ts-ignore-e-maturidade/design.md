# Design: `fatia-48-sensores-anti-skip-ts-ignore-e-maturidade`

## Context
Os módulos determinísticos da matriz (`sensores-codigo.mjs` com 301 linhas úteis, `hook-guards.mjs` com 244, `sensores-maturidade.mjs` com 139 e `verificar-governanca.mjs` com 290) possuem folga confortável abaixo do teto anti-monólito de 350 linhas úteis. Esta fatia fecha 2 brechas reais de atalhos de LLM, amplia 2 avisos não-bloqueantes de maturidade e melhora o pós-update em `_skip_if_exists`.

## Arquitetura e Contratos
- `template/scripts/lib/sensores-codigo.mjs`:
  - Estender `verificarIntegridadeDeTestes` para detectar `.skip(`, `.skip\``, `\b(?:xit|xdescribe|xtest)\s*\(`, `\{\s*skip\s*:\s*true\s*\}` e `@pytest\.mark\.skip\b`.
  - Exportar `verificarSupressaoTipagem(cwd, listaArquivos, modoCi = false)` retornando `{ erros }` ao detectar `/(?:\/\/|\/\*)\s*@ts-(?:nocheck|ignore)\b/` em arquivos de produção JS/TS (excluindo testes, `.d.ts` e scripts nativos da governança).
- `template/scripts/verificar-governanca.mjs`: importar e chamar `verificarSupressaoTipagem(cwd, arquivosParaAuditar, modoCi)` no fluxo principal agregando seus erros.
- `template/scripts/lib/hook-guards.mjs`: estender `validarMutacaoConteudoArquivo` com os mesmos dois guardas em tempo real (`.skip`/equivalentes em arquivos de teste e `@ts-nocheck`/`@ts-ignore` em arquivos de produção JS/TS).
- `template/scripts/lib/sensores-maturidade.mjs`:
  - Estender `verificarSensorRunbook` para contar placeholders tanto das Seções 1–4 (`*(Ex.:`) quanto da Seção 6 (`*(Frequência,`, `*(Formato aberto`, `*(Registrador do`, `*(Plano atual`).
  - Adicionar `verificarSensorSkillsLock(cwd)` comparando subpastas de `.agents/skills/` contra o conjunto das 19 skills nativas da governança + prefixo `openspec-`; se houver skill externa e `!existsSync(join(cwd, 'skills-lock.json'))`, emitir `[AVISO MATURIDADE]`.
- `template/.agents/skills/atualizar-governanca/SKILL.md`: incluir passo pós-update no Passo 4 para inspecionar novidades do `CHANGELOG` em arquivos `_skip_if_exists` e oferecer adoção não-destrutiva.

## Interface e Telas
- Não se aplica: fatia exclusiva de sensores determinísticos CLI, hooks e skill documental (`cli-biblioteca`), sem interface gráfica alterada.

## Regras, Validações e Segurança
- Zero dependências externas (Node.js ESM puro).
- Todos os módulos modificados permanecem rigorosamente `<= 350` linhas úteis (Artigo 14).
- `@ts-expect-error`, arquivos de teste e `.d.ts` permanecem isentos da trava de supressão de tipagem para evitar falsos positivos.
- Avisos de maturidade (`Runbook §6` e `skills-lock.json`) permanecem estritamente informativos (nunca `exit 1`).
