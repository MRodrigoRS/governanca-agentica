# Design Técnico — Fatia 25 (`auditoria-produto`, `v4.11.0`)

## Contratos, Dados e Schemas

### 1. Contrato da Skill (`template/.agents/skills/auditoria-produto/SKILL.md`)
- **Frontmatter YAML:** `name: auditoria-produto` e `description` cobrindo `/auditar-produto`.
- **Fase 0 — Alinhamento Rápido de Negócio (perguntar apenas o que faltar em `openspec/project.md` / `docs/conhecimento/`):**
  - Persona/público-alvo e modelo de negócio (B2B, B2C, interno, marketplace, freemium);
  - Métrica-norte (ativação, retenção, ticket, eficiência operacional);
  - Maturidade atual (**MVP inicial** vs. **produto em escala**) para calibrar recomendações e evitar complexidade enterprise precoce;
  - 2–5 concorrentes ou referências informados pelo humano (completados por pesquisa web viva).
- **Fase 1 — Coleta de Dossiê Único:**
  - Reaproveita o dossiê mais recente de `docs/relatorios/vistoria-ui/`; se ausente, faz navegação leve só para mapear telas/menus e salva eventuais capturas em `prints/` (ignorado por `template/.gitignore`).
  - Lê schemas/models físicos (`prisma/schema.prisma`, migrações, `schemas/`, models ORM, endpoints/queries principais), `openspec/project.md` e `openspec/radar-oportunidades.md`.
- **Fase 2 — Painel Paralelo de 4 Papéis *Read-Only* (com fallback sequencial em CLIs):**

| Papel | Foco Exclusivo | Arquivo |
|---|---|---|
| `Estrategista de Mercado & Benchmark` | Lacunas vs. concorrentes (com URL), diferenciais reais, monetização/retenção calibradas à maturidade da Fase 0 | `02-benchmark-mercado.md` |
| `Arquiteto de Informação & Navegação` | Árvore atual vs. proposta (Mermaid), tabela `De → Para → Por quê`, separação Operacional vs. Configuracional vs. Analítico, clareza de Dia 1 (*Aha! Moment*) e mobile | `01-mapa-de-navegacao.md` |
| `Analista de Fluxos & Relatórios` | Jornadas incompletas (criar sem acompanhar/histórico/exportar), telas sem próximo passo, relatórios gerenciais ausentes | `03-fluxos-e-relatorios.md` |
| `Analista de Dados & Instrumentação` | **Inventário em 3 Eixos:** (A) Dados gravados e ociosos (`entidade → campo → onde aparece → métrica possível`), (B) Ações sem rastro histórico (`createdAt`/`updatedAt`, status anterior, motivo, autor), (C) Cruzamentos derivados entre 2+ entidades + Plano de eventos encadeado com `/auditar-ux` | `04-inventario-de-dados.md`, `05-plano-de-eventos.md` |

- **Fase 3 — Síntese Transversal (`00-resumo-executivo.md`):**
  - **Placar de Maturidade do Produto (`0–10`):** Mercado, Navegação, Fluxos & Relatórios, Aproveitamento de Dados (comparável entre rodadas).
  - **Resolução de Tensões entre Papéis** (ex.: Mercado pede módulo novo vs. Navegação pede enxugamento vs. maturidade MVP).
  - **Teto de 10 Propostas em 3 Faixas:** **Ouro Barato** (já existe dado/código), **Lacunas Críticas** e **Apostas V2**, com Impacto/Esforço, evidência e destino (`openspec/radar-oportunidades.md`, `/refinar` ou `/fatiar`).

- **Saída no projeto consumidor:**
  ```text
  docs/relatorios/auditoria-produto/AAAA-MM-DD/
  ├── 00-resumo-executivo.md        # Placar 0–10, tensões, ≤ 10 propostas em 3 faixas
  ├── 01-mapa-de-navegacao.md       # Árvore Mermaid + De → Para → Por quê + Dia 1
  ├── 02-benchmark-mercado.md       # Matriz de lacunas vs. concorrentes (com URL)
  ├── 03-fluxos-e-relatorios.md     # Jornadas incompletas e relatórios ausentes
  ├── 04-inventario-de-dados.md     # Inventário de Dados em 3 Eixos
  ├── 05-plano-de-eventos.md        # Eventos a instrumentar (encadeia /auditar-ux)
  └── prints/                       # Ignorado em template/.gitignore (modo standalone)
  ```

### 2. Regras de Proteção e Blindagem no `.gitignore`
- Congelamento estrito de código; nenhum delta aberto durante a auditoria.
- Evidência obrigatória por achado (`[fonte: rota|print|arquivo|URL]`).
- Banco real somente com autorização humana explícita; checagem de LGPD em todo dado/evento novo; zero PII nos relatórios.
- Proibido copiar concorrente sem justificar diferencial; teto de 10 propostas.
- Blindagem em `template/.gitignore`: adicionar `docs/relatorios/auditoria-produto/**/prints/` preservando `docs/relatorios/vistoria-ui/**/prints/`.

### 3. Encadeamento
- `vistoria-ui` (Fase 3) ganha ponteiro de próximo passo para `/auditar-produto`.
- `explorar-produto` ganha nota de diferença: `/auditar-produto` é diagnóstico exaustivo com evidência; `/explorar` é ideação divergente.
