# Design: Skill Universal `planejar-auditoria` (`fatia-31-planejamento-pos-auditoria`)

## Contratos, Dados e Schemas
- **Nova Skill:** `template/.agents/skills/planejar-auditoria/SKILL.md` (Padrão Universal puro, sem wrappers proprietários; frontmatter `name: planejar-auditoria`).
- **Entradas aceitas:** `docs/relatorios/vistoria-ui/<YYYY-MM-DD>/`, `docs/relatorios/auditoria-produto/<YYYY-MM-DD>/`, `docs/relatorios/auditoria-seguranca/<YYYY-MM-DD>/` e `docs/relatorios/auditoria-ux/<YYYY-MM-DD>/` (ou subpasta informada manualmente), além de `openspec/roadmap.md`, `openspec/matriz-requisitos.md`, `openspec/radar-oportunidades.md` e arquivos de código citados nos achados.
- **Saídas oficiais (somente pós-aprovação humana):**
  1. **Lote Ordenado de Correções (`Via 1b` / `Via 1a /fix` / `Via 1.5`):** checklist priorizado por severidade e dependência (registrado em `.agents/handoff.md` ou arquivo de plano em `docs/relatorios/` quando não houver delta ativo);
  2. **Trilho Evolutivo (`Via 2`):** atualização de `openspec/roadmap.md` (§2 Mapa Macro de Capacidades e no máximo 1 bloco imediato em §3, ou subfatia `fatia-XXa`) + `openspec/matriz-requisitos.md`;
  3. **Estacionamento V2:** `openspec/radar-oportunidades.md`.

## Interface e Estados Assíncronos
- Não se aplica interface web/PWA nesta fatia: o repositório matriz `governanca-agentica` possui perfil `cli-biblioteca`, e a entrega consiste em skill Markdown universal, documentação viva e suíte de testes Node.js ESM (`Reutilizar vs. Extrair Novo`: reutiliza o padrão de subagente *read-only* de `planejar-proxima-fatia` e o roteamento de `auditoria-produto`).

## Regras de Negócio e Segurança
- **Congelamento Estrito de Código:** Nenhum arquivo de produção, schema ou delta OpenSpec é alterado antes da aprovação explícita humana do plano consolidado.
- **Higiene de Contexto:** Leitura em duas camadas — primeiro apenas `00-resumo-executivo.md` / `00-parecer-consolidado.md` e `01-mapa-de-rotas.md`; arquivos detalhados (`paginas/*.md`, `01..05-*.md`) só são lidos sob demanda pelo subagente *read-only*.
- **Anti-Pré-Fabricação:** Proibido gerar múltiplos blocos `fatia-XX` futuros em `openspec/roadmap.md` §3; capacidades `Via 2` adicionais ficam no Mapa Macro (§2) para o `/fatiar` futuro.
- **Teto Anti-Diluição:** Manter o bloco gerenciado de `template/AGENTS.md` dentro do teto de `<= 130` linhas.
- **Fontes Consultadas:** Leitura física de `template/.agents/skills/planejar-proxima-fatia/SKILL.md`, `template/.agents/skills/auditoria-produto/SKILL.md`, `template/.agents/skills/vistoria-ui/SKILL.md`, `template/AGENTS.md` e `tests/guia-skills-e-documentos.test.mjs` (conhecimento interno do repositório matriz; sem dependências externas).
