# Proposta: Skill Universal de Planejamento Pós-Auditoria (`fatia-31-planejamento-pos-auditoria`)

## Por que
As skills de auditoria (`vistoria-ui`, `auditoria-produto`, `auditoria-seguranca`, `auditoria-ux-analytics`) geram relatórios ricos em `docs/relatorios/`, mas encerram sua atuação no diagnóstico. Por outro lado, o `planejar-proxima-fatia` (`/fatiar`) foi desenhado exclusivamente para ler Livro (`docs/conhecimento/`) + código e propor 1 fatia `Via 2`, sem ingerir `docs/relatorios/` nem consolidar lotes de correções (`Via 1a`/`Via 1b`/`Via 1.5`). Falta uma ponte formal que absorva os relatórios gerados, cruze com o código real e o roadmap atual e transforme os achados aprovados pelo humano em plano acionável de implementação.

## O que muda
- Criação da skill universal `template/.agents/skills/planejar-auditoria/SKILL.md` (comandos `/planejar-auditoria` e `/absorver-auditoria`), operando sob congelamento estrito de código durante a triagem.
- Descoberta dos relatórios mais recentes em `docs/relatorios/` (`vistoria-ui`, `auditoria-produto`, `auditoria-seguranca`, `auditoria-ux`), priorizando resumos executivos para evitar estouro de contexto e carregando páginas/anexos sob demanda.
- Delegação a subagente *read-only* (`Planejador Pós-Auditoria`, com fallback sequencial em CLIs) para deduplicar achados entre auditorias, confrontar com o código real e `openspec/roadmap.md`, e organizar as entregas em dois trilhos:
  - **Trilho Rápido (Lote Ordenado de Correções):** `Via 1b` (`style`), `Via 1a` (`/fix`) e `Via 1.5` (`refactor`);
  - **Trilho Evolutivo (`Via 2` / *Rolling Wave*):** promoção para o Mapa Macro (`openspec/roadmap.md` §2) + `openspec/matriz-requisitos.md`, materializando na Seção 3 apenas a próxima fatia imediata (ou subfatia `fatia-XXa`), e envio de apostas V2 para `openspec/radar-oportunidades.md`.
- Atualização dos ponteiros de encadeamento em `vistoria-ui/SKILL.md` e `auditoria-produto/SKILL.md`, do Guia Vivo (`template/docs/guia-skills-e-documentos.md`), índices (`AGENTS.md`, `template/AGENTS.md`, `template/README.md.jinja`), job Copier do CI, SemVer `v4.17.0` (`D59`) e suíte Test-First `tests/planejar-auditoria-skill.test.mjs`.

## Fica de Fora
- Pré-fabricação automática de múltiplas fatias `Via 2` no escuro na Seção 3 de `openspec/roadmap.md`.
- Execução automática de correções ou mutação de código/roadmap sem aprovação explícita humana.
- Criação de novos sensores ou scripts em `template/scripts/`.
