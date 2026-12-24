---
name: revisar-conhecimento
description: Use quando o humano invocar /revisar-conhecimento ou /auditar-conhecimento para auditar criticamente o livro vivo em docs/conhecimento/ e materiais externos com 3 subagentes read-only (modelo pro/frontier). Não use para conversar abertamente em modo mesa (/descobrir), sintetizar roadmap (/sintetizar) nem editar código de produção.
disable-model-invocation: true
---

# Skill: Revisão Crítica do Livro de Conhecimento e Viabilidade (`revisar-conhecimento`)

Esta skill atua sobre a base de conhecimento do projeto (`docs/conhecimento/` e `docs/conhecimento/materiais/`) para **elevar o nível técnico e estratégico** de documentos rascunhados inicialmente com modelos menos capazes ou visão leiga — **antes** de virarem código ou durante um projeto já iniciado.

> **AVISO DE CAPACIDADE DE MODELO (RECOMENDAÇÃO OBRIGATÓRIA):**
> Esta auditoria exige raciocínio profundo, pensamento crítico e visão de mercado. Recomende explicitamente ao usuário executar esta sessão com o **modelo de maior capacidade / raciocínio profundo disponível** no harness (tier `pro` / frontier) — e, ao invocar os subagentes na Fase 1, passe `Model: "pro"` sempre que o harness suportar.
> **Profundidade Integral (Zero Abreviamento):** O parecer em `00-parecer-consolidado.md` e as edições em `docs/conhecimento/` **não possuem teto de linhas**. É terminantemente proibido abreviar, resumir regras com `"etc."` ou cortar detalhes técnicos para economizar tokens (apenas o resumo no chat respeita `≤ 20` linhas).

> **CONGELAMENTO ESTRITO DURANTE A AUDITORIA:**
> Nas Fases 0, 1 e 2 é **terminantemente proibido** editar capítulos em `docs/conhecimento/`, `openspec/roadmap.md` ou código de produção. Primeiro audite, entregue o parecer consolidado e aguarde aprovação humana explícita na Fase 3.

---

## Quando Acionar

- **Comandos:** `/revisar-conhecimento` ou `/auditar-conhecimento`.
- **Cenários ideais:**
  1. Quando o livro vivo (`docs/conhecimento/`) ou materiais em `docs/conhecimento/materiais/` foram rascunhados por um modelo mais simples ou em fase inicial leiga;
  2. Antes de rodar `/sintetizar` ou iniciar a implementação, para validar se a proposta tem futuro e se a concorrência já resolve diferente;
  3. Em projetos já em andamento, para revisar se os capítulos restantes têm buracos, contradições ou decisões que colidem com o que já foi construído.

---

## Fase 0 — Inventário e Contexto Atual

1. Leia `docs/conhecimento/INDICE.md` e liste todos os arquivos em `docs/conhecimento/` e `docs/conhecimento/materiais/`.
2. **Se o projeto já tiver começado:** leia também `openspec/project.md`, `openspec/roadmap.md`, `docs/arquitetura.md` (C4, `erDiagram` e §5 Mapa Físico), os **schemas/models de banco** e a **estrutura real de rotas/módulos** (`src/`, `app/`, etc.) para conhecer tanto o que foi planejado quanto o estado real já construído.
3. Aplique a régua de volume:
   - **Corpus enxuto (`≤ 8` arquivos):** cada especialista lê os arquivos diretamente.
   - **Corpus grande (`> 8` arquivos):** aplique particionamento **Map** em lotes temáticos de 4–5 arquivos antes da consolidação, evitando estouro de contexto.

---

## Fase 1 — Painel Paralelo de 3 Subagentes Especialistas *Read-Only*

Quando o harness suportar subagentes, lance **3 subagentes *read-only* em paralelo** (preferencialmente `Model: "pro"`). Em CLIs sem suporte a subagentes paralelos, execute os mesmos **3 papéis em modo sequencial**:

1. **Estrategista de Mercado & Concorrência (Honestidade Radical):**
   - Execute **pesquisa web viva** sobre concorrentes diretos e indiretos do produto descrito no livro. *(Se o subagente read-only rodar sem acesso à rede no harness atual, o agente principal executa as buscas web antes e repassa links/trechos no dossiê.)*
   - Responda com honestidade radical: **a proposta tem futuro real?**, onde ela é apenas *commodity* facilmente copiável, qual o diferencial defensável, quais riscos de monetização/adoção existem e o que concorrentes consolidados fazem melhor.
2. **Arquiteto Crítico de Domínio & Engenharia (Anti-Vícios Leigos):**
   - Cace **vícios leigos**, soluções amadoras, regras tecnicamente inviáveis, fluxos sem tratamento de erro/borda, lacunas de modelagem de dados, segurança/LGPD e dependências subestimadas.
   - Se já houver código/roadmap, cruze o livro com o **código e os schemas reais** para apontar exatamente onde a implementação atual colide com o livro revisado ou possui fragilidades estruturais emergentes.
3. **Auditor de Coerência & Contradições do Corpus:**
   - Cruze todos os capítulos e `docs/conhecimento/materiais/` entre si.
   - Liste **contradições literais** (`[fonte: A.md]` vs. `[fonte: B.md]`), termos de domínio usados com sentidos diferentes, regras duplicadas e **buracos** (decisões necessárias para implementar que ninguém respondeu).

---

## Fase 2 — Persistência dos Pareceres Individuais e Consolidação em Disco

Grave **todos** os pareceres de forma persistente (sem teto de linhas e sem perder o conteúdo completo devolvido pelos subagentes) na pasta `docs/relatorios/revisao-conhecimento/AAAA-MM-DD/`:
- `01-parecer-mercado-concorrencia.md` — relatório integral do **Estrategista de Mercado & Concorrência** (pesquisa viva, concorrentes e análise de futuro);
- `02-parecer-arquiteto-critico.md` — relatório integral do **Arquiteto Crítico** (vícios leigos, lacunas técnicas, cruzamento com código/schemas e consertos emergentes);
- `03-parecer-coerencia-contradicoes.md` — relatório integral do **Auditor de Coerência & Contradições** (conflitos literais e buracos entre capítulos/materiais);
- `00-parecer-consolidado.md` — síntese executiva consolidando os 3 pareceres acima com:
  1. **Veredito Honesto de Viabilidade ("Tem Futuro?"):** nota de maturidade, riscos principais e o que precisa mudar na proposta de valor para competir de verdade.
  2. **Matriz de Concorrência Real:** concorrentes encontrados na pesquisa viva, pontos fortes deles e lacunas/oportunidades para o projeto.
  3. **Contradições, Buracos e Vícios Leigos (Priorizados):** separados por severidade (`Crítico`, `Importante`, `Refinamento`), sempre citando `[fonte: <arquivo>.md]`.
  4. **Propostas Cirúrgicas por Capítulo:** tabela clara `Capítulo → O que corrigir/melhorar → Por quê` (sem aplicar nada ainda).
  5. **Impacto no Código Existente & Consertos Emergentes (quando já houver código):** lista priorizada do que precisa ser ajustado no código entregue para respeitar o livro revisado, roteada conforme `.agents/skills/ciclo-especificacao/SKILL.md §1` (`Via 1.5 refactor`, `Via 1a /fix` ou subfatia de saneamento via `/refinar`/`/fatiar` com *expand-and-contract* antes das próximas features).

Apresente ao usuário um resumo executivo (≤ 20 linhas) apontando a pasta com os 4 arquivos gravados e perguntando quais melhorias ele autoriza aplicar no livro.

---

## Fase 3 — Aplicação Somente com Permissão Humana

1. Somente após a **permissão humana explícita**, edite os capítulos aprovados em `docs/conhecimento/` (ou crie capítulos faltantes se autorizado) e atualize `docs/conhecimento/INDICE.md`.
2. **Se o projeto já tiver roadmap/código:** para os consertos emergentes aprovados pelo humano, encaminhe via `/refinar`, `/fatiar`, `Via 1.5` ou `/fix` (e `/sintetizar` para atualizar `openspec/matriz-requisitos.md`) antes de retomar novas entregas.
