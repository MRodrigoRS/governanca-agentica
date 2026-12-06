# Desenho Técnico — Fatia 28: Revisão Crítica do Livro de Conhecimento (`v4.14.0`)

## Contratos, Dados e Schemas
- **Nova Skill Universal:** `template/.agents/skills/revisar-conhecimento/SKILL.md`
  - **Gatilhos:** `/revisar-conhecimento`, `/auditar-conhecimento` (sob demanda).
  - **Aviso de Capacidade:** instrui explicitamente a usar o modelo mais capaz disponível (`pro` / frontier) na sessão e nos subagentes (`Model: "pro"` quando suportado).
  - **Fase 0 — Congelamento & Inventário:** proíbe editar `docs/conhecimento/`, `openspec/roadmap.md` ou código durante a auditoria; lê `docs/conhecimento/INDICE.md`, capítulos, `materiais/`, e se o projeto já tiver começado, lê `openspec/project.md` e `openspec/roadmap.md` para mapear impacto no que já foi construído.
  - **Fase 1 — Painel Paralelo de 3 Especialistas *Read-Only* (com fallback sequencial em CLIs e *Map* em lotes se `> 8` arquivos):**
    1. *Estrategista de Mercado & Concorrência:* pesquisa web viva de concorrentes reais + análise honesta de viabilidade (se a proposta tem futuro, diferenciais vs. *commodity*, riscos).
    2. *Arquiteto Crítico de Domínio & Engenharia:* identifica vícios leigos, soluções amadoras, lacunas de fluxo/dados/segurança e impacto em código/roadmap já existente.
    3. *Auditor de Coerência & Contradições:* cruza capítulos e `materiais/` apontando conflitos literais e termos ambíguos.
  - **Fase 2 — Parecer Consolidado:** grava em `docs/relatorios/revisao-conhecimento/AAAA-MM-DD/00-parecer-consolidado.md` com veredito honesto de futuro, matriz de concorrência, lista priorizada de problemas e propostas cirúrgicas por capítulo.
  - **Fase 3 — Aplicação Autorizada:** aplica em `docs/conhecimento/` somente o que o humano aprovar, sincroniza `INDICE.md` e recomenda `/refinar` ou `/sintetizar` caso haja impacto em roadmap já iniciado.
- **Ponteiro em `sintetizar-conhecimento/SKILL.md`:** sugere `/revisar-conhecimento` se o corpus parecer raso, leigo ou cheio de contradições.

## Interface e Estados Assíncronos
- Não se aplica: fatia documental/normativa do protocolo `governanca-agentica` (perfil `cli-biblioteca`).

## Regras de Negócio e Segurança
- **Trava Bidirecional do Guia Vivo (`tests/guia-skills-e-documentos.test.mjs`):** A nova skill `revisar-conhecimento` será obrigatoriamente catalogada em `template/docs/guia-skills-e-documentos.md` (elevando o catálogo para 17 skills), evitando falha por skill órfã.
- **Teto Anti-Diluição (`template/AGENTS.md`):** Preservar bloco gerenciado `<= 130` linhas adicionando o atalho `/revisar-conhecimento` de forma enxuta.
- **Sincronia SemVer `v4.14.0` (`D56`):** Atualizar `package.json`, cabeçalhos `v4.14.0`, `00_INDICE_E_DECISOES.md`, `README.md`, `CHANGELOG.md`, `.github/workflows/ci.yml` (checagem Copier de `revisar-conhecimento/SKILL.md`) e flexibilizar `4.13+` em `tests/validacao-visual-na-fatia.test.mjs`.
- **Fontes consultadas:** Leitura física de `template/.agents/skills/sintetizar-conhecimento/SKILL.md`, `template/.agents/skills/auditoria-produto/SKILL.md`, `template/docs/guia-skills-e-documentos.md` e `tests/guia-skills-e-documentos.test.mjs`.
