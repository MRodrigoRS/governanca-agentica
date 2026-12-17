# Desenho Técnico — Fatia 46: Métricas Git Trade, Filtro por Autor e Paginação (`Refatoração de UI`)

## Contratos, Dados e Schemas

### 1. Extensão de `template/scripts/lib/metricas-git.mjs` (≤ 340 linhas úteis)
- `coletarMetricasProjeto(cwd = process.cwd(), { limiteCommits = 0, autor = '' } = {})`:
  - Quando `limiteCommits > 0`, inclui `-n <limiteCommits>` no `git log`; quando `0` (novo padrão), lê **todo o histórico desde o 1º commit** (`--no-merges --numstat`).
  - Antes de filtrar por `autor`, contabiliza `autoresMap` para devolver `autores: [{ nome, commits }]` (sempre completo para popular o combobox).
  - Quando `autor` é informado (não vazio), filtra commits, `adicoesTotais`, `remocoesTotais`, `serieTemporal`, `hotspots` e `evolucaoTrade` exclusivamente para aquele autor.
  - Constrói `evolucaoTrade` percorrendo os commits em ordem cronológica (do 1º commit ao mais recente):
    ```js
    {
      indice: number, // 1..N
      hash: string,
      data: ISOString,
      autor: string,
      mensagem: string,
      adicoes: number,
      remocoes: number,
      delta: number,    // adicoes - remocoes
      aberto: number,   // saldo acumulado antes do commit
      fechado: number,  // saldo acumulado após o commit
    }
    ```
  - `commitsRecentes`: retorna **todos** os commits do filtro (ordem mais recente → mais antigo, sem `.slice(0, 20)`), mantendo retrocompatibilidade do nome da chave.

### 2. Endpoint `GET /api/metricas?autor=...` (`template/scripts/painel-projeto.mjs`)
- Lê `const autor = urlObj.searchParams.get('autor') || '';` e chama `coletarMetricasProjeto(cwd, { autor })`.

### 3. Extração Modular `template/scripts/lib/painel-script-git.mjs` (≤ 240 linhas)
- Extrai toda a aba **Métricas Git & Código** de `painel-script.mjs` (reduzindo `painel-script.mjs` para ~230 linhas e mantendo todos os scripts confortavelmente abaixo de 350 linhas).
- Mantém estado `estadoGit = { autor: '', paginaTrade: null, paginaCommits: 1 }`:
  - **Combobox `<select id="filtro-autor-git">`:** no topo da aba **Métricas Git & Código** (`Todos os autores (N commits)` + cada autor). Ao trocar, consulta `GET /api/metricas?autor=...`, reseta `paginaCommits = 1` e `paginaTrade = null` (última página do gráfico) e re-renderiza.
  - **Gráfico SVG estilo ações/trade (`TRADE_POR_PAGINA = 30`):**
    - Desenha grade horizontal com valores de referência (mínimo, médio e máximo da janela), área sutil e segmentos/barras verticais de cada commit:
      - Segmento/candle **verde (`#45dfa4`)** quando `delta >= 0` (commit somou linhas líquidas);
      - Segmento/candle **vermelho (`#ff7d8a`)** quando `delta < 0` (commit removeu mais linhas do que adicionou);
      - Ponto circular interativo com `<title>` exibindo `#indice • data • autor • mensagem • +add / -del (saldo: fechado)`;
    - Paginador no rodapé do card (`Commits X–Y de N • Página P de T`, botões `Anterior` e `Próxima`).
  - **Tabela de Commits (`COMMITS_POR_PAGINA = 20`):**
    - Exibe todos os commits desde o início paginados de 20 em 20 (`Mostrando X–Y de N • Página P de T`, botões `Anterior` e `Próxima`).

---

## Interface e Estados Assíncronos

- **Estados:** `loading` (enquanto consulta `/api/metricas?autor=...`), `empty` (repositório sem commits ou autor sem commits), `error` (banner inline) e `success`.
- **Intenção Visual:** barra de filtro limpa no topo da aba **Métricas Git & Código** com `<select>` estilizado no mesmo padrão da aba Documentos; badge indicando quando filtro por autor está ativo; gráfico trade de alta leitura com eixos sutis e alto contraste verde/vermelho.

### Tabela de Paridade `Legado → Novo` (`Refatoração de UI`)

| Legado (`painel-script.mjs` v4.31.0) | Novo (`painel-script-git.mjs` v4.32.0) | Observação / Paridade |
|---|---|---|
| 5 cards KPI Git (Commits, Arquivos, Linhas úteis, Tokens, Movimentação histórica) | Preservados no topo da aba; Commits e Movimentação histórica refletem o autor filtrado | Snapshot atual (Arquivos/Linhas/Tokens) permanece global e claro |
| Gráfico de barras `+ / -` limitado aos últimos 30 dias | Gráfico estilo **ações/trade** (sobe em verde, desce em vermelho) com histórico desde o 1º commit e paginação (`30` commits/página) | Evolução direta pedida pelo mantenedor |
| `Distribuição por Categoria (Tokens)`, `Top Arquivos (Artigo 14)` e `Hotspots` | Preservados integralmente; `Hotspots` passa a filtrar pelo autor selecionado | Zero regressão |
| Tabela `Commits Recentes` truncada em 20 itens | Tabela **Commits Recentes (Histórico Completo)** exibindo **todos** os commits desde o início com paginação de **20 em 20** | Preserva título/colunas + paginação completa |
| *(Inexistente no legado)* | Combobox `<select id="filtro-autor-git">` filtrando métricas de histórico por autor | Nova capacidade da Fatia 46 |

---

## Regras de Negócio e Segurança

- **Sem injeção de shell:** `autor` é filtrado em memória no JavaScript após `execFileSync('git', ['log', ...])` — nunca interpolado como flag de comando Git.
- **Anti-XSS:** nomes de autores, mensagens de commit e tooltips SVG passam por `escaparHtml`.
- **Fontes consultadas:** arquitetura verificada fisicamente em `template/scripts/lib/metricas-git.mjs`, `template/scripts/painel-projeto.mjs`, `template/scripts/lib/painel-script.mjs` e `template/scripts/lib/painel-html.mjs`.
