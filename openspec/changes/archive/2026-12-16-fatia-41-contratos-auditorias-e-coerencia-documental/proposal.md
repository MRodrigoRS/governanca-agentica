# Proposta: Fatia 41 — Contratos de Auditorias e Coerência Documental

## Por que

A auditoria formal da matriz (`docs/relatorios/auditoria-governanca/2026-12-16/00-parecer-evolucao.md`) apontou três quebras estruturais de contrato documental:

1. **Ponte quebrada com `planejar-auditoria`:** `planejar-auditoria/SKILL.md` promete ingerir `docs/relatorios/auditoria-seguranca/` e `docs/relatorios/auditoria-ux/` (`00-resumo-executivo.md`), mas `auditoria-seguranca/SKILL.md` emitia apenas artefato efêmero de chat (`auditoria-seguranca.md`) e `auditoria-ux-analytics/SKILL.md` não declarava congelamento de código nem persistia relatório em disco.
2. **Mapa (§4) incompleto em `template/docs/guia-skills-e-documentos.md`:** o guia omitia arquivos centrais de infraestrutura distribuídos pelo Copier (`lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`, `README.md`) e scripts centrais (`scripts/verificar-governanca.mjs`, `scripts/validar-commit-msg.mjs`, `scripts/hook-agente.mjs`, `scripts/gerar-prompt-ui.mjs`), além das pastas de relatórios de segurança e UX.
3. **Ausência de trava automatizada de coerência:** divergências de aliases `/` entre `template/AGENTS.md` e `guia-skills-e-documentos.md`, links quebrados dentro de `template/.agents/skills/*/references/*.md` e contagens vivas desatualizadas (`19 skills`, `D1–DXX`) podiam se acumular sem falhar `npm test`.

## O que muda

- Padroniza persistência em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` (`auditoria-seguranca`) e `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md` (`auditoria-ux-analytics`, com congelamento explícito e roteamento completo), fechando o contrato com `planejar-auditoria` e `template/AGENTS.md`.
- Completa `template/docs/guia-skills-e-documentos.md` (§1, §3 e §4) com infraestrutura, scripts centrais, pastas de relatórios e paridade de aliases (`/`).
- Estende `tests/template-docs.test.mjs` para auditar referências em `skills/*/references/*.md` e cria `tests/contratos-auditorias-e-coerencia.test.mjs` travando contratos de auditoria, paridade de aliases `/` e contagens vivas.
- Sincroniza SemVer `v4.27.0` (`D69`).

## Fica de Fora

- Enxugamento estrutural de `template/AGENTS.md` e `template/constitution.md`, *progressive disclosure* das 4 skills mais longas, frontmatter `disable-model-invocation` e migração para OpenSpec v2 (tratados na `fatia-42`).
- Alterações em scripts determinísticos de runtime (`template/scripts/*.mjs`).
