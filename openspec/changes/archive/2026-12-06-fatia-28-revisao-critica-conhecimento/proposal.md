# Proposta — Fatia 28: Revisão Crítica do Livro de Conhecimento e Viabilidade (`v4.14.0`)

## Por que
Quando a base de conhecimento (`docs/conhecimento/` e `docs/conhecimento/materiais/`) é rascunhada inicialmente com um modelo menos capaz ou com visão ainda leiga, o `/sintetizar` apenas extrai requisitos e trava em contradições explícitas, e o `/auditar-produto` só opera depois que já existem telas e código rodando. Falta uma skill dedicada para elevar criticamente o próprio livro de conhecimento — usando o modelo de maior capacidade disponível (`pro` / frontier) e um painel de subagentes — antes ou durante o desenvolvimento.

## O que muda
1. **Nova Skill Universal `template/.agents/skills/revisar-conhecimento/SKILL.md` (`/revisar-conhecimento` e `/auditar-conhecimento`):**
   - Recomenda explicitamente o uso do modelo mais capaz (`pro` / frontier) tanto na sessão principal quanto nos subagentes;
   - Executa em **4 fases**: (0) Congelamento e inventário (lendo livro + `openspec/project.md` e `openspec/roadmap.md` se já houver projeto iniciado); (1) **Painel Paralelo de 3 Subagentes *Read-Only*** (*Estrategista de Mercado & Concorrência*, *Arquiteto Crítico Anti-Vícios Leigos* e *Auditor de Coerência & Contradições*, com *Map* em corpus `> 8` arquivos e fallback sequencial em CLIs); (2) Relatório consolidado em `docs/relatorios/revisao-conhecimento/AAAA-MM-DD/00-parecer-consolidado.md` com veredito honesto de futuro, concorrência real e melhorias; (3) Aplicação nos capítulos de `docs/conhecimento/` **somente após permissão humana**.
2. **Ponteiro em `sintetizar-conhecimento/SKILL.md`:** Sugere `/revisar-conhecimento` quando detectar corpus raso, leigo ou com muitas contradições.
3. **Índices, Guia Vivo, CI e Sincronia `v4.14.0` (`D56`):** Atualiza `guia-skills-e-documentos.md`, `template/AGENTS.md`, `AGENTS.md`, `template/README.md.jinja`, `.github/workflows/ci.yml`, `00_INDICE_E_DECISOES.md`, `README.md`, `CHANGELOG.md` e adiciona `tests/revisar-conhecimento-skill.test.mjs`.

## Fica de Fora
- Edição automática de código de produção ou `openspec/roadmap.md` sem aprovação humana.
- Novos sensores em `template/scripts/verificar-governanca.mjs`.
- Instalação de MCPs externos no `copier.yml`.
