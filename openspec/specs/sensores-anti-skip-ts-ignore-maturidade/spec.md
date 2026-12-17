# sensores-anti-skip-ts-ignore-maturidade Specification

## Purpose

TBD - created by archiving change fatia-48-sensores-anti-skip-ts-ignore-e-maturidade. Update Purpose after archive.

## Requirements

### Requirement: Bloqueio determinístico de testes desativados com skip
O motor de auditoria (`sensores-codigo.mjs`) e o hook de proteção em tempo real (`hook-guards.mjs`) SHALL bloquear arquivos de teste que contenham marcadores de desativação silenciosa (`.skip(`, `.skip\``, `xit(`, `xdescribe(`, `xtest(`, `{ skip: true }`, `@pytest.mark.skip`, `@unittest.skip`).

#### Scenario: Bloqueio de .skip em arquivo de teste
- **WHEN** um arquivo de teste contém `test.skip(`, `it.skip(`, `describe.skip(`, `xit(`, `xdescribe(`, `{ skip: true }` ou `@pytest.mark.skip`
- **THEN** `verificarIntegridadeDeTestes` retorna erro bloqueante (Artigo 2) e `validarMutacaoConteudoArquivo` bloqueia a mutação em tempo real.

### Requirement: Bloqueio determinístico de @ts-nocheck e @ts-ignore em código de produção
O motor de auditoria (`verificarSupressaoTipagem` em `sensores-codigo.mjs`, integrado em `verificar-governanca.mjs`) e `hook-guards.mjs` SHALL bloquear `// @ts-nocheck`, `/* @ts-nocheck */`, `// @ts-ignore` e `/* @ts-ignore */` em arquivos de produção JS/TS, permitindo `@ts-expect-error`, arquivos de teste e `.d.ts`.

#### Scenario: Bloqueio em produção e permissão de @ts-expect-error ou testes
- **WHEN** um arquivo de produção `.ts`/`.tsx`/`.js`/`.jsx` contém `@ts-ignore` ou `@ts-nocheck`
- **THEN** `verificarSupressaoTipagem` e `validarMutacaoConteudoArquivo` retornam erro bloqueante (Artigo 1 / Artigo 3);
- **AND** arquivos usando `@ts-expect-error`, arquivos de teste ou `.d.ts` passam sem bloqueio.

### Requirement: Avisos leves não-bloqueantes de maturidade para Runbook §6 e skills-lock.json
O módulo `sensores-maturidade.mjs` SHALL emitir `[AVISO MATURIDADE]` informativo (nunca bloqueante) quando houver infraestrutura de deploy com placeholders na Seção 6 de `docs/runbook.md` ou quando existir skill externa em `.agents/skills/` (fora das 19 nativas e `openspec-*`) sem `skills-lock.json` na raiz.

#### Scenario: Aviso informativo sem atrapalhar projetos pequenos
- **WHEN** um projeto possui `Dockerfile` e `docs/runbook.md` com placeholders da Seção 6, ou possui `.agents/skills/<skill-externa>/` sem `skills-lock.json`
- **THEN** `coletarAvisosMaturidade` inclui o `[AVISO MATURIDADE]` correspondente sem bloquear o commit;
- **AND** permanece silencioso quando não há deploy, quando a Seção 6 foi preenchida, quando não há skill externa ou quando `skills-lock.json` existe.

### Requirement: Checagem não-destrutiva de novidades em arquivos _skip_if_exists após copier update
A skill `template/.agents/skills/atualizar-governanca/SKILL.md` SHALL orientar o agente a verificar novidades no `CHANGELOG` da governança que afetem arquivos protegidos por `_skip_if_exists` e oferecer a inclusão pontual apenas dos trechos novos sem sobrescrever customizações do projeto.

#### Scenario: Orientação pós-update preservando arquivos do projeto
- **WHEN** um agente executa `/atualizar-governanca`
- **THEN** `atualizar-governanca/SKILL.md` instrui verificar seções novas em arquivos `_skip_if_exists` (como `.gitignore`, `docs/runbook.md` §6 e `docs/arquitetura.md` §6) e aplicá-las apenas mediante aprovação humana.
