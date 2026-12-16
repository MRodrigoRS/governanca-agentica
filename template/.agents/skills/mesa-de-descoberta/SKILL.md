---
name: mesa-de-descoberta
description: Use quando o humano invocar /descobrir ou /mesa (ou automaticamente em Greenfield sem produto definido) para reflexão multi-especialista contínua e cristalização de capítulos em docs/conhecimento/ com permissão humana. Não use para implementar código, abrir deltas OpenSpec nem podar ideia rápida de meio de caminho (/refinar).
---

# Skill: Mesa de Descoberta Contínua e Livro de Conhecimento (`mesa-de-descoberta`)

Coloca o agente em **Modo de Descoberta Contínua e Cristalização Incremental** para amadurecer o sistema sem pressa e construir um **livro vivo** em `docs/conhecimento/` (pronto para NotebookLM, Obsidian e Mermaid).

> **CONGELAMENTO ESTRITO DE CÓDIGO:** Proibido criar ou editar código de produção, alterar schemas ou abrir pastas em `openspec/changes/` enquanto esta skill estiver ativa.
> **SEPARAÇÃO DE FONTE ÚNICA:** `docs/conhecimento/` é camada *upstream* de descoberta e memória estratégica; não concorre com `openspec/specs/` nem obriga implementação até ser promovido ao roadmap pelo humano.

## Quando Acionar
1. **Gatilho Automático (Greenfield / Ausência de Produto):** ativada em conjunto com `.agents/skills/inicializar-stack/SKILL.md`, cristalizando cada consenso em `docs/conhecimento/<NN>-<slug>.md` (com permissão humana) para leitura física no Gate 0.
2. **Gatilho Manual (`/descobrir` ou `/mesa`):** sob demanda em projetos em andamento para explorar novos domínios ou simular mesas multi-especialista sem tocar código.

## Passo 0 — Abertura e Continuidade Multi-Sessão (Anti-*Context Rot*)
1. Leia `docs/conhecimento/INDICE.md` (mapa de capítulos e **Fios em Aberto e Próximas Perguntas**).
2. Se existirem, leia `openspec/project.md` e `openspec/roadmap.md`.
3. **Leitura Seletiva Sob Demanda:** abra apenas os capítulos `docs/conhecimento/<NN>-<slug>.md` ligados ao tema do turno.
4. Resuma onde o livro está e proponha retomar um Fio em Aberto ou abrir novo eixo.

## Passo 1 — Loop Infinito de Reflexão Multi-Especialista (Modelo Híbrido)
Conduza um **loop contínuo** sem apressar fechamento nem propor codar por conta própria:
- **Participação Ativa (Dever de Crítica):** faça perguntas investigativas profundas, triagens ativas (tese vs. regra vs. hipótese vs. corte), aponte contradições com capítulos anteriores e use **Pesquisa Viva** (web, `context7`, `/llms.txt`) para benchmarks e viabilidade.
- **Lentes Especialistas por Turno:** `[Produto]`, `[Arquitetura]`, `[Dados & Escala]`, `[Segurança]`, `[UX]`, `[Negócio]`.
- **Painel de Subagentes Especialistas (Sob Demanda):** em impasses densos ou conflitos entre especialidades, proponha rodada de subagentes *read-only* em paralelo (cada um com uma lente) sobre o repositório e os capítulos relevantes.
- **Ritmo do Turno:** termine **todo turno** com (1) tensões/implicações descobertas e (2) **2 a 4 perguntas abertas/provocativas** (ou opções com recomendação `➡️`).

## Passo 2 — Cristalização Incremental com Permissão Explícita (Sem Teto de Arquivos)
É **proibido gravar ou sobrescrever capítulos silenciosamente**:
1. **Proposta Curta (1–2 linhas):** *"Chegamos a uma síntese sólida sobre **<tema>**. Posso extrair este bloco para `docs/conhecimento/<NN>-<slug>.md` e atualizar `docs/conhecimento/INDICE.md`?"*
2. **Gravação Autorizada:** somente após permissão explícita, crie/atualize `docs/conhecimento/<NN>-<slug>.md` seguindo o molde YAML/Markdown em [references/molde-capitulo.md](references/molde-capitulo.md).
3. **Sincronia Obrigatória de `docs/conhecimento/INDICE.md`:** na mesma ação, atualize a tabela **Sumário de Capítulos**, o **Grafo de Relações** em Mermaid e a seção **Fios em Aberto e Próximas Perguntas**.

## Passo 3 — Ponte Opcional para Execução (Promoção para o Mapa Macro)
Quando o humano pedir para promover capítulos para execução:
1. **Gatilho Automático de Síntese em Escala:** se `docs/conhecimento/` somar **> 8 arquivos** ou houver arquivos em `docs/conhecimento/materiais/`, acione automaticamente `.agents/skills/sintetizar-conhecimento/SKILL.md` (`/sintetizar`, *Map-Reduce*).
2. Em corpus enxuto (`≤ 8` capítulos), confirme quais capítulos serão promovidos.
3. Registre as capacidades em `## 2. Mapa Macro de Capacidades` de `openspec/roadmap.md` (sem pré-fabricar `fatia-02`..`fatia-N`) e delegue a próxima fatia executável a `.agents/skills/planejar-proxima-fatia/SKILL.md` (`/fatiar`, com as 4 âncoras obrigatórias na Seção 3: `Depende de:`, `Objetivo de Valor:`, `O que ENTRA:` e `O que FICA DE FORA:`).
4. Atualize `status: promovido` nos capítulos e em `docs/conhecimento/INDICE.md`, feche os checkboxes resolvidos em `Fios em Aberto` e atualize `openspec/matriz-requisitos.md` (`REQ-XX`) quando existir.
