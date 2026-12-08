# Proposta: Skill Exclusiva da Matriz para Auto-Desenvolvimento da Governança (`fatia-34-skill-autodesenvolvimento-matriz`)

## Por que
A skill `explorar-produto` (`/explorar`) é genérica para produtos de mercado/UX e não audita a anatomia interna do próprio protocolo `governanca-agentica` (coerência entre `constitution.md`, `AGENTS.md`, `rules/`, `skills/` e `template/scripts/*.mjs`, redundâncias que causam diluição de contexto, lacunas de fluxo nem comparação com pesquisas vivas de *Agent Skills*, *OpenSpec* e *harness engineering*). Criar uma skill dedicada **exclusivamente na raiz da matriz** (fora de `template/`, para não poluir projetos consumidores) permite evoluir a governança com rigor científico sob demanda.

## O que muda
- Criação de `.agents/skills/auditar-governanca/SKILL.md` (comandos `/auditar-governanca` e `/evoluir-governanca`), exclusiva da raiz da matriz `governanca-agentica`.
- Fluxo com recomendação explícita de modelo de fronteira (`pro`), congelamento estrito de código durante a auditoria, **Painel Paralelo de 3 Subagentes *Read-Only*** (*Pesquisador de Padrões & Ecossistema* com pesquisa web viva, *Auditor de Coerência & Redundância* e *Auditor Motor × Regra*) com fallback sequencial em CLIs, e consolidação em `docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md`.
- Registro em `AGENTS.md` (raiz), `docs/arquitetura.md` (§5), sincronia SemVer `v4.20.0` (`D62`) e suíte Test-First `tests/auditar-governanca-matriz.test.mjs`.

## Fica de Fora
- Inclusão da skill em `template/.agents/skills/` (não deve ser copiada para projetos consumidores).
- Edição automática de regras ou scripts durante a auditoria sem aprovação humana.
- Novos sensores em `template/scripts/verificar-governanca.mjs`.
