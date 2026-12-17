# Desenho Técnico — Fatia 43: Painel Vivo da Governança (`Refatoração de UI`)

## Contratos, Dados e Schemas

### 1. Arquitetura Modular (Respeitando Catraca Anti-Monólito ≤ 350 linhas úteis)
- `template/scripts/lib/metricas-governanca.mjs` *(novo, puro, ESM zero-deps)*:
  - Exporta `coletarMetricasGovernanca(cwd)` retornando:
    ```js
    {
      geradoEm: ISOString,
      assinatura: string, // hash simples determinístico do estado vivo
      roadmap: {
        existe: boolean,
        total: number,
        concluidas: number,
        emAndamento: number,
        pendentes: number,
        percentual: number,
        fatias: [{ id, titulo, status: 'concluida' | 'em_andamento' | 'pendente', resumo }]
      },
      deltaAtivo: null | {
        slug: string,
        estagioAtual: 'proposal' | 'design' | 'specs' | 'tasks' | 'pronto_gate2',
        artefatos: { proposal: boolean, design: boolean, specs: boolean, tasks: boolean },
        tarefas: { total: number, concluidas: number, pendentes: number, percentual: number, itens: [{ texto, concluida }] }
      },
      handoff: null | { status: string, proximoPasso: string, atualizadoEm: ISOString | null },
      contextoAbertura: {
        totalTokens: number,
        totalLinhas: number,
        nivel: 'enxuto' | 'atencao' | 'alto',
        arquivos: [{ caminho, linhas, tokens }]
      },
      saude: {
        matrizRequisitos: null | { total: number, entregues: number, emAndamento: number, pendentes: number },
        atualizacao: null | { versaoAtual: string, versaoMaisRecente: string, disponivel: boolean }
      }
    }
    ```
  - Reutiliza `estimarTokens` de `./metricas-git.mjs` e `parsearCopierAnswers` / `compararSemVer` de `./verificar-atualizacao.mjs` (DRY, zero duplicação de lógica).
- `template/scripts/painel-projeto.mjs` *(estendido)*:
  - Adiciona rota `GET /api/governanca` chamando `coletarMetricasGovernanca(cwd)` (~5ms, sem `git log`);
  - Mantém `GET /api/metricas` e `--json` retornando `{ ...coletarMetricasProjeto(cwd), governanca: coletarMetricasGovernanca(cwd) }`.
- `template/scripts/lib/painel-estilos.mjs` *(novo)*: CSS modular (design tokens, glass/elevação sutil, pipeline animado, anéis SVG, pulso `Ao vivo`, destaque de atualização e `@media (prefers-reduced-motion: reduce)`).
- `template/scripts/lib/painel-script.mjs` *(novo)*: JavaScript cliente (controle de abas, polling inteligente a cada 2,5s em `/api/governanca`, refresh de `/api/metricas` ao trocar de aba ou quando o commit/assinatura mudar, pausa automática em `document.hidden`, botão Pausar/Retomar, renderização reativa com destaque apenas quando `assinatura` muda).
- `template/scripts/lib/painel-html.mjs` *(refatorado)*: compõe o documento HTML final importando `obterEstilosPainel()` e `obterScriptPainel()`.

---

## Interface e Estados Assíncronos

### Intenção Visual (Compact Console Vivo — Anti-AI-Slop)
- **Hierarquia:** Cabeçalho compacto fixo no topo (`Painel Vivo — <projeto>`, branch, pílula `● Ao vivo` pulsante em verde-menta `#45dfa4`, ações compactas: 1 botão primário `Pausar/Retomar` + botões icônicos com tooltip/aria-label `Atualizar` e `Encerrar`, sem empilhamento de botões). Logo abaixo, barra de abas clara (`Governança & Fatias` ativa por padrão | `Métricas Git & Código`).
- **Aba 1 (`Governança & Fatias`):**
  1. **Hero do Delta Ativo (Pipeline Animado):** trilha horizontal responsiva em 6 nós (`Roadmap → Proposal → Design → Specs → Tasks → Gate 2`) com conectores preenchidos por progresso, nó ativo com halo pulsante suave e anel SVG animado mostrando `X/Y tarefas`. Quando não há delta ativo, exibe estado calmo *"Nenhuma fatia em andamento — fila pronta para /proxima-fatia"* com resumo do roadmap.
  2. **Grid 2 colunas:** Checklist ao vivo de `tasks.md` (com animação sutil de destaque ao concluir nova tarefa) + card de `.agents/handoff.md` e Saúde Rápida (Orçamento de Contexto na Abertura em barra/anel com faixa `enxuto / atenção / alto`, `matriz-requisitos.md` opt-in, contador `> 350 linhas` e aviso de versão do cache 24h).
  3. **Mapa de Fatias (`openspec/roadmap.md`):** lista compacta com filtros rápidos (`Todas`, `Em andamento`, `Pendentes`, `Concluídas`) e barra de progresso global.
- **Aba 2 (`Métricas Git & Código`):** preserva 100% dos cards, gráfico SVG de barras `+ / -`, distribuição de tokens por categoria, Top Arquivos (Artigo 14), Hotspots e Commits Recentes com o mesmo refinamento visual.
- **Estados Assíncronos:** `loading` (skeleton/estado inicial limpo), `empty` (repo sem commits ou sem pasta `openspec/`), `error` (banner inline com botão `Tentar novamente` sem destruir o último snapshot válido durante polling), `success` (transições suaves e flash discreto ao detectar nova `assinatura`).
- **Reutilizar vs. Extrair Novo:** Não há `docs/catalogo-reuso.md` na matriz (`cli-biblioteca`). Reutilizamos `estimarTokens` (`metricas-git.mjs`) e parsers SemVer (`verificar-atualizacao.mjs`), extraindo 3 módulos coesos (`metricas-governanca.mjs`, `painel-estilos.mjs`, `painel-script.mjs`) para manter todos os arquivos abaixo de 350 linhas.

### Tabela de Paridade `Legado → Novo` (`Refatoração de UI`)

| Legado (`painel-html.mjs` v4.16.0) | Novo (`painel-html.mjs` v4.29.0) | Observação / Paridade |
|---|---|---|
| Cabeçalho com título do projeto, branch e horário da última atualização | Cabeçalho fixo com título, branch, pílula `● Ao vivo` + horário da última atualização | Mantido e enriquecido com status em tempo real |
| Botões `Atualizar agora (F5)` e `Encerrar servidor` | Controles compactos: `Pausar/Retomar Ao vivo` (primário), `Atualizar` (com tooltip) e `Encerrar` (perigo) | 100% preservado com ergonomia compacta (D65) |
| 5 cards KPI Git (Commits, Arquivos, Linhas úteis, Tokens estimados, Movimentação histórica + saldo) | Preservados integralmente no topo da aba `Métricas Git & Código` | Mesmos cálculos e formatação `pt-BR` |
| Gráfico SVG `Evolução de Linhas (+ / -)` (últimos 30 dias com commits) | Preservado na aba `Métricas Git & Código` com barras animadas e tooltip | Mesma escala verde `#45dfa4` / vermelho `#ff8792` |
| `Distribuição por Categoria (Tokens)` (Produção, Testes, Docs & Governança) | Preservado na aba `Métricas Git & Código` com barras animadas | Mesmos percentuais e cores semânticas |
| Tabela `Top Arquivos por Tokens & Saúde (Artigo 14)` com badge `> 350 linhas` | Preservada na aba `Métricas Git & Código` + contador resumo na aba `Governança & Fatias` | Paridade total + visibilidade imediata na aba inicial |
| Tabela `Hotspots (Arquivos Mais Alterados)` e `Commits Recentes` | Preservadas integralmente na aba `Métricas Git & Código` | Zero regressão de campos ou colunas |
| *(Inexistente no legado)* | Nova aba inicial `Governança & Fatias` (Pipeline do Delta Ativo, Checklist `tasks.md`, Handoff, Mapa do Roadmap, Orçamento de Contexto e Saúde/Versão) + polling inteligente 2,5s | Nova capacidade principal da Fatia 43 |

---

## Regras de Negócio e Segurança

- **Somente-leitura e localhost estrito:** o servidor continua vinculado exclusivamente a `127.0.0.1`, sem CORS aberto e sem qualquer endpoint de escrita em disco.
- **Zero rede e zero segredos:** a leitura de atualização consulta apenas o cache local `.git/governanca-update-cache.json` e `.copier-answers.yml`; nenhum arquivo `.env*` é lido ou exposto.
- **Proteção XSS no HTML dinâmico:** toda string vinda de `roadmap.md`, `tasks.md`, `handoff.md` ou Git passa obrigatoriamente por `escaparHtml(...)` antes de interpolação no DOM.
- **Prevenção de lock no Windows:** polling inteligente (`2500ms` com pausa em `document.hidden`) substitui `fs.watch`, evitando `EBUSY`/`EPERM` em operações `openspec archive` e `rmSync`.
- **Fontes consultadas:** arquitetura local verificada fisicamente em `template/scripts/painel-projeto.mjs`, `template/scripts/lib/metricas-git.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/verificar-atualizacao.mjs` e `tests/painel-projeto.test.mjs` (Node.js ESM nativo, zero bibliotecas externas).
