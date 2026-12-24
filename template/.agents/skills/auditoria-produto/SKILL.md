---
name: auditoria-produto
description: Use quando o humano invocar /auditar-produto para diagnóstico exaustivo do produto com viés de mercado, navegação, fluxos/relatórios ausentes e dados/ações ociosos (read-only). Não use para editar código diretamente, vistoria estética de UI (/vistoria-ui) nem auditoria AppSec (/auditar-seguranca).
disable-model-invocation: true
---

# Skill: Auditoria de Produto com Viés de Mercado (`auditoria-produto`)

Esta skill conduz um diagnóstico estruturado e baseado em evidências via `/auditar-produto`, cruzando **interface, modelo de dados e mercado concorrente** para responder: o que falta no produto, onde cada aba/menu estaria melhor posicionado, quais fluxos e relatórios estão ausentes, quais ações não deixam rastro e quais dados já salvos não geram contagens ou métricas.

> **REGRAS INEGOCIÁVEIS:**
> 1. **Congelamento Estrito de Código:** é **proibido** editar código-fonte, schemas ou abrir delta em `openspec/changes/` durante a auditoria.
> 2. **Evidência Obrigatória:** todo achado exige `[fonte: rota | print | arquivo | URL]`. É **proibido copiar concorrente** sem justificar o diferencial para o usuário-alvo.
> 3. **Privacidade, Banco e LGPD:** análise de dados usa schemas/código por padrão; consultar banco real exige **autorização humana explícita**. Aplique checagem **LGPD** em todo dado/evento novo e mantenha **zero PII** nos relatórios.

---

## Fluxo em 4 Fases (`docs/relatorios/auditoria-produto/AAAA-MM-DD/`)

### Fase 0 — Alinhamento Rápido de Negócio
Leia `openspec/project.md` e `docs/conhecimento/` (se existir) e pergunte ao humano **apenas o que faltar**:
- **Persona / público-alvo** e **modelo de negócio** (B2B, B2C, interno, marketplace, freemium);
- **Métrica-norte** (ativação, retenção, receita/ticket, eficiência operacional);
- **Maturidade atual:** **MVP inicial** (enxuto, foco em tração) vs. **produto em escala** (governança, granularidade), para calibrar recomendações;
- **2–5 concorrentes** ou referências de mercado (completados com **pesquisa web viva** obrigatória).

### Fase 1 — Coleta Única de Dossiê
1. **Telas e Menus:** reaproveite o dossiê mais recente em `docs/relatorios/vistoria-ui/` (mapa de rotas e prints). Se não houver vistoria prévia, execute apenas uma **navegação leve** para mapear rotas, menus e fluxos, salvando eventuais capturas em `prints/` (ignorado no `.gitignore`).
2. **Modelo de Dados e Contexto:** leia schemas/models físicos (`prisma/schema.prisma`, migrações, `schemas/`, models ORM, rotas/queries principais), `openspec/radar-oportunidades.md` e `docs/relatorios/decisoes-triagem.md` (se existir, para não repetir falsos positivos ou descartes já julgados).

### Fase 2 — Painel Paralelo de 4 Papéis Especialistas (`read-only`)
Submeta o mesmo dossiê em paralelo aos 4 papéis abaixo (em CLIs sem subagentes, execute em **fallback sequencial** com as 4 lentes):

| Papel (`read-only`) | Foco Exclusivo & Regras | Saída em Disco |
|---|---|---|
| **1. Estrategista de Mercado & Benchmark** | Pesquisa web viva dos 2–5 concorrentes separados em **Tier 1 (diretos)** vs. **Tier 2 (adjacentes)** (se o subagente read-only rodar sem acesso à rede, o agente principal realiza as buscas na Fase 1 e injeta as URLs no dossiê); matriz de lacunas, **espaços vazios de mercado (*white space*)**, diferenciais defensáveis e monetização/retenção calibrados à maturidade da Fase 0 (URLs obrigatórias). | `02-benchmark-mercado.md` |
| **2. Arquiteto de Informação & Navegação** | Árvore atual vs. proposta em **Mermaid**; tabela obrigatória **`De → Para → Por quê`**; separação **Operacional vs. Configuracional vs. Analítico**; cliques redundantes; **clareza de Dia 1** (*Aha! Moment*) e adequação **mobile**. | `01-mapa-de-navegacao.md` |
| **3. Analista de Fluxos & Relatórios** | Jornadas incompletas (criar sem acompanhar/histórico/exportar), telas sem próximo passo claro, relatórios operacionais/gerenciais ausentes e automações de fechamento de ciclo. | `03-fluxos-e-relatorios.md` |
| **4. Analista de Dados & Instrumentação** | **Inventário de Dados em 3 Eixos** (abaixo) + **Plano de Eventos** sob a regra **"Medir para Decidir, não por Vaidade"** (cada evento declara qual decisão de negócio destrava, cortando métricas de vaidade), respeitando LGPD e pronto para `/auditar-ux`. | `04-inventario-de-dados.md` e `05-plano-de-eventos.md` |

#### Formato Obrigatório do Inventário de Dados em 3 Eixos (`04-inventario-de-dados.md`)
- **Eixo A — Dados Gravados e Ociosos:** campos/valores já persistidos que nunca aparecem em telas, filtros, contagens ou KPIs, no formato `entidade → campo → onde aparece → métrica possível`.
- **Eixo B — Ações Sem Rastro Histórico:** mutações que sobrescrevem estado sem `createdAt`/`updatedAt`, status anterior, motivo, autor ou log auditável.
- **Eixo C — Cruzamentos Derivados:** combinações de 2+ entidades existentes para gerar taxas, rankings, tendências, alertas proativos e comparativos temporais.

### Fase 3 — Síntese Transversal & Roteamento (`00-resumo-executivo.md`)
Consolide todos os relatórios gerados contendo:
1. **Placar de Maturidade do Produto (`0–10`):** notas comparáveis entre rodadas para **Mercado**, **Navegação**, **Fluxos & Relatórios** e **Aproveitamento de Dados**.
2. **Resolução de Tensões entre Papéis:** explicite conflitos (ex.: Mercado pede novo módulo vs. Navegação pede enxugamento vs. maturidade MVP) e a decisão tomada.
3. **Backlog Priorizado (Teto de 10 Propostas):** no máximo **10 propostas** agrupadas em **3 faixas**:
   - **Ouro Barato:** alto valor reaproveitando dados/código já existentes;
   - **Lacunas Críticas:** falhas estruturais de fluxo, retenção ou benchmark;
   - **Apostas V2:** diferenciais ou expansões de médio prazo.
4. **Destino Obrigatório por Proposta (Impacto/Esforço + Evidência):**
   - `openspec/radar-oportunidades.md` (ideias V2 ou diferenciais futuros);
   - `/refinar` (precisa podar escopo antes de entrar na fila);
   - `/fatiar` (pronto para virar a próxima fatia no roadmap).

> **Esteira recomendada:** `/vistoria-ui` (como a UI está) → `/auditar-produto` (o que falta e dados ociosos) → `/planejar-auditoria` (converter relatórios em lote de correções e fatias) → `/auditar-ux` (medir eventos reais) → `/explorar` (ideação divergente) → `/fatiar`.
