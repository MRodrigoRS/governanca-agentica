# Proposta: Documento Persistente de Entregas com Trava Determinística (`fatia-32-documento-persistente-entregas`)

## Por que
No fluxo atual, `entrega-fatia-XX.md` é um artefato efêmero da conversa (não vai para o Git) e `CHANGELOG.md` é um resumo técnico de versões. Quando uma sessão termina ou é compactada, o humano perde um registro persistente, em linguagem natural e prática, do que foi entregue naquela rodada, onde encontrar na aplicação e como testar. Além disso, sem trava determinística, o agente pode esquecer de gerar esse resumo antes do commit final do Gate 2.

## O que muda
- Criação de `template/docs/entregas/.gitkeep` (propagado via `copier copy`/`copier update`) com proteção em `_skip_if_exists` (`docs/entregas/*.md`) no `copier.yml`.
- Criação do módulo puro `template/scripts/lib/auditar-entregas.mjs` (`<= 350` linhas úteis) integrado ao `template/scripts/verificar-governanca.mjs`: sempre que `docs/entregas/` existir no projeto e uma fatia `Via 2` for arquivada (`openspec/changes/archive/YYYY-MM-DD-fatia-XX-<slug>/` no diff staged ou `--ci`), o auditor bloqueia (`exit 1`) caso `docs/entregas/fatia-XX-<slug>.md` não exista, tenha menos de 8 linhas úteis ou falte algum dos cabeçalhos obrigatórios em linguagem humana (`## O que mudou na prática`, `## Onde encontrar e como usar`, `## Como testar na prática`).
- Atualização de `template/constitution.md` (Artigo 8 §6), `template/.agents/skills/ciclo-especificacao/SKILL.md` (§1 `Via 1a /fix` opcional e §6 Gate 2 obrigatório), `template/.agents/skills/revisar-fatia/SKILL.md`, `template/AGENTS.md` (`<= 130` linhas), `template/docs/guia-skills-e-documentos.md` (§4.3), `template/README.md.jinja`, `docs/arquitetura.md` (§5), `.github/workflows/ci.yml`, `package.json` (`4.18.0`), `00_INDICE_E_DECISOES.md` (`D60`), `README.md`, `CHANGELOG.md` e suíte Test-First `tests/documento-entregas.test.mjs`.

## Fica de Fora
- Bloqueio determinístico em `Via 1b` (`style`), `Via 1.5` (`refactor`) ou `Via 1a` (`/fix`, onde o resumo é opcional).
- Geração automática de PDFs, HTMLs ou alteração de sensores de UI.
