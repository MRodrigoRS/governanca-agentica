---
name: planejar-auditoria
description: Use quando o humano invocar /planejar-auditoria ou /absorver-auditoria para ingerir relatórios de vistoria-ui, auditoria-produto, auditoria-seguranca, auditoria-ux e auditoria-reuso e transformá-los em lote ordenado e próximas fatias no roadmap. Não use para executar uma auditoria do zero nem para editar código de produção diretamente.
disable-model-invocation: true
---
# Skill: Planejamento Pós-Auditoria (`planejar-auditoria`)

Esta skill atua como ponte oficial entre os **diagnósticos em `docs/relatorios/vistoria-ui/` (e `auditoria-produto/`, `auditoria-seguranca/`, `auditoria-ux/`, `auditoria-reuso/`)** e a **fila de implementação** (`/planejar-auditoria` ou `/absorver-auditoria`).

> **CONGELAMENTO ESTRITO DE CÓDIGO (REGRA DE OURO):**
> Durante a leitura, triagem e alinhamento, é **proibido** editar arquivos de produção, schemas ou abrir delta em `openspec/changes/`. Nenhuma alteração ou gravação em `openspec/roadmap.md` ocorre antes da aprovação explícita humana.

---

## Passo 1 — Descoberta & Leitura em 2 Camadas (Anti-Context-Rot)

1. Liste as pastas existentes em `docs/relatorios/vistoria-ui/` (e `auditoria-produto/`, `auditoria-seguranca/`, `auditoria-ux/`, `auditoria-reuso/`), selecionando a rodada mais recente de cada tipo (ou a pasta indicada pelo humano).
2. **Camada 1 (Entrada Enxuta):** Leia primeiro apenas os arquivos de síntese (`00-resumo-executivo.md` nas 5 pastas de auditoria, `01-mapa-de-rotas.md` quando houver e `docs/relatorios/decisoes-triagem.md` se existir para filtrar falsos positivos/descartes já julgados; leia `00-parecer-consolidado.md` apenas se o humano apontar explicitamente `docs/relatorios/revisao-conhecimento/`). **Não carregue** todos os arquivos de página ou anexos no contexto principal de uma vez.
3. **Camada 2 (Sob Demanda):** Caso haja dúvidas sobre um achado específico, carregue apenas o arquivo de detalhe correspondente (`paginas/NN-slug.md`, `01-mapa-de-navegacao.md`, `03-fluxos-e-relatorios.md`, `04-inventario-de-dados.md`, etc.).

---

## Passo 2 — Delegação a Subagente *Read-Only* (`Planejador Pós-Auditoria`)

Delegue o cruzamento a um subagente *read-only* especializado (**`Planejador Pós-Auditoria`**; em CLIs sem subagentes, execute em **fallback sequencial** com as mesmas leituras):

1. **Leituras Obrigatórias do Subagente:**
   - Os resumos executivos selecionados de `docs/relatorios/vistoria-ui/` (e `auditoria-produto/`, `auditoria-seguranca/`, `auditoria-ux/`, `auditoria-reuso/`);
   - `openspec/roadmap.md` (§1 Invariantes Globais, §2 Mapa Macro de Capacidades e §3 Fila Executável);
   - `openspec/matriz-requisitos.md` (se existir) e `openspec/radar-oportunidades.md`;
   - Os arquivos reais de código, rotas, schemas e componentes citados nos achados (para confirmar o que ainda está pendente vs. o que já foi corrigido).
2. **Deduplicação e Agrupamento em 2 Trilhos:**
   - **Deduplicação:** una achados sobrepostos entre auditorias (ex.: um problema de botão/fluxo reportado tanto na `vistoria-ui` quanto na `auditoria-produto`).
   - **Trilho Rápido (Lote Ordenado de Correções):** agrupe correções pontuais seguindo os critérios de `.agents/skills/ciclo-especificacao/SKILL.md §1` (`Via 1b style`, `Via 1a /fix`, `Via 1.5 refactor`).
   - **Trilho Evolutivo (`Via 2` / *Rolling Wave*):** agrupe novas capacidades, fluxos completos, relatórios gerenciais ou mudanças de schema:
     - Destino principal: **Mapa Macro de Capacidades** (`openspec/roadmap.md` §2) + novos `REQ-XX` em `openspec/matriz-requisitos.md`;
     - **Anti-Pré-Fabricação:** é **proibido** pré-fabricar múltiplos blocos futuros `fatia-XX` no escuro na Seção 3 de `openspec/roadmap.md`; materialize na Seção 3 **apenas a próxima fatia imediata** (ou subfatia `fatia-XXa` quando for extensão direta de uma fatia pendente);
     - **Apostas `V2`:** ideias de médio/longo prazo vão para `openspec/radar-oportunidades.md`.

---

## Passo 3 — Consolidação & Alinhamento (`grill-me`)

1. Apresente ao humano o plano consolidado contendo:
   - **Resumo dos Relatórios Ingeridos** (datas e fontes);
   - **Trilho Rápido — Lote Ordenado de Correções** (`Via 1b` → `Via 1a /fix` → `Via 1.5`) com arquivos afetados e severidade;
   - **Trilho Evolutivo — Capacidades para o Mapa Macro (`Via 2`)** destacando a próxima fatia imediata (ou subfatia) recomendada;
   - **Itens para `openspec/radar-oportunidades.md` (`V2`)** ou descarte.
2. Quando houver conflito de prioridade, escolha de escopo (entra vs. sai) ou dúvida entre `Via 1.5` vs. `Via 2`, conduza rodadas curtas no formato **`grill-me`** com recomendação técnica fundamentada (`➡️`).

---

## Passo 4 — Gravação Controlada (Somente Pós-Aprovação Humana)

Após confirmação explícita do humano:
1. **Para o Trilho Rápido:** registre o lote aprovado em `.agents/handoff.md` (ou inicie a execução item a item pela via proporcional combinada, respeitando Test-First em `/fix`).
2. **Para o Trilho Evolutivo (`Via 2`):** atualize `openspec/roadmap.md` (§2 Mapa Macro + no máximo 1 bloco imediato em §3 ou subfatia `fatia-XXa`) e `openspec/matriz-requisitos.md` (se existir).
3. **Para Apostas `V2`:** registre em `openspec/radar-oportunidades.md`.
4. **Memória de Triagem (`docs/relatorios/decisoes-triagem.md`):** grave ou atualize o histórico enxuto da rodada marcando cada achado como **Absorvido** (com destino), **Descartado** ou **Falso Positivo** (com motivo técnico), evitando ressuscitar itens já julgados nas próximas auditorias.
5. **Validação:** se alterou `openspec/roadmap.md` ou `openspec/matriz-requisitos.md`, execute `node scripts/verificar-governanca.mjs` antes de seguir para `/proxima-fatia` ou `/fatiar`.
