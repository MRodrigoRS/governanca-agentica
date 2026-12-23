# Identidade Visual Canônica — RR Vector

> **Papel:** Fonte única do DNA visual, da logo vetorial imutável, da paleta, da tipografia e da coreografia de animações da assinatura **RR Vector**, garantindo unidade reconhecível do menor utilitário local ao maior SaaS.
> **Propagação Copier:** Mantido **fora** de `_skip_if_exists` no `copier.yml` para propagar evoluções da assinatura via `copier update` (`/atualizar-governanca`). Alterações específicas do produto devem ficar exclusivamente na **Seção 8** (preservada no merge 3-way).

---

## 1. Assinatura & Personalidade Visual (RR Vector)

- **Marca de Estúdio / Autor:** **RR Vector**
- **Direção Estética:** *Minimalista Futurista & Precision Craft* — superfícies escuras em camadas sutis (Preto Obsidiana), bordas *hairline* translúcidas, alta precisão tipográfica e **Amarelo Soberano** como cor dominante de ação, foco e telemetria ao vivo.
- **Identidade Reconhecível sem Poluição:** Qualquer sistema da família **RR Vector** deve ser imediatamente reconhecível pelo contraste cirúrgico **Preto + Amarelo Soberano**, pela densidade compacta ergonômica e pela fluidez das microinterações — **nunca** por banners promocionais da marca.

---

## 2. Logo Vetorial Oficial Imutável (SVG)

> **REGRA DE IMUTABILIDADE:** É terminantemente **PROIBIDO** redesenhar, reinventar, arredondar, alterar a inclinação/proporção ou substituir o monograma `RR` abaixo por outra versão gerada por IA. Reutilize exatamente estes caminhos vetoriais (`viewBox="0 0 118 64"`).

### 2.1. Versão Bicolor Oficial (Dark Mode, Light Mode, Login e Favicon/PWA)
- Em Dark Mode: `--logo-main: #F8FAFC` + filete diagonal `#FACC15`.
- Em Light Mode: `--logo-main: #09090B` + filete diagonal `#FACC15` (ou `#CA8A04` no wordmark `Vector` para contraste AAA).

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 64" fill="none" role="img" aria-label="RR Vector">
  <path d="M12 10H48L57 22L49 36H42L55 54H43L25 29H41L45 22L42 18H18L12 10Z" fill="var(--logo-main, #F8FAFC)"/>
  <path d="M8 54L17.3 34.8L23.5 43.4L18.5 54H8Z" fill="var(--logo-main, #F8FAFC)"/>
  <path d="M19.5 30.5L36.4 54H31.1L17.3 34.8L19.5 30.5Z" fill="#FACC15"/>
  <path d="M64 10H100L109 22L101 36H94L107 54H95L77 29H93L97 22L94 18H70L64 10Z" fill="var(--logo-main, #F8FAFC)"/>
  <path d="M60 54L71.5 31L88.4 54H73.5L68.5 46.5L65 54H60Z" fill="var(--logo-main, #F8FAFC)"/>
</svg>
```

### 2.2. Versão Monocromática (`currentColor`) — Selo Ultra-Discreto de Rodapé
```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 64" width="22" height="12" fill="currentColor" aria-hidden="true">
  <path d="M12 10H48L57 22L49 36H42L55 54H43L25 29H41L45 22L42 18H18L12 10ZM8 54L17.3 34.8L23.5 43.4L18.5 54H8ZM19.5 30.5L36.4 54H31.1L17.3 34.8L19.5 30.5ZM64 10H100L109 22L101 36H94L107 54H95L77 29H93L97 22L94 18H70L64 10ZM60 54L71.5 31L88.4 54H73.5L68.5 46.5L65 54H60Z"/>
</svg>
```

### 2.3. Separação Absoluta: Selo do Estúdio (`RR Vector`) ≠ Ícone Próprio do Programa
- **Logo da Marca / Estúdio (`RR Vector`):** é exclusivamente o **selo de autoria** (o monograma `RR` acima). **Nunca** assume o papel de cabeçalho, nome, favicon ou ícone PWA do aplicativo.
- **Selo Quase Escondido (Padrão `rodape-discreto`):** exibir apenas no rodapé extremo da sidebar ou do footer — símbolo monocromático (`22×12px`) + texto `RR Vector` (`11px`, `Plus Jakarta Sans`), **opacidade `0.42` em repouso** subindo para **`0.95` em `#FACC15` no hover**.
- **Ícone e Nome Próprio do Programa/Sistema (Obrigatório em Cada App):** todo sistema nasce com seu **próprio nome** e seu **próprio ícone/símbolo vetorial** no cabeçalho, tela de login, favicon (`16px`/`32px`) e ícone PWA (`64px`/`192px`/`512px`), representando o propósito daquele programa específico — **porém desenhado na mesma linguagem visual RR Vector** (geometria minimalista futurista, base `#08080A`, traços/acentos em `#F8FAFC` e Amarelo Soberano `#FACC15`, quadrado arredondado com borda `1px rgba(250, 204, 21, 0.35)`). Assim, cada app tem identidade própria e ao mesmo tempo é reconhecível como parte da família RR Vector.
- **Projetos para Terceiros (`oculta-white-label`):** quando a Seção 8 declarar `assinatura_visivel: oculta-white-label`, omitir integralmente o selo da RR Vector na interface.

---

## 3. Paleta Semântica Canônica (Dark & Light)

### 3.1. Tabela Oficial de Cores
| Papel Semântico | Token CSS | Dark Mode (Padrão) | Light Mode (Paridade) | Regra de Uso |
|---|---|---|---|---|
| **Canvas / Fundo Base** | `--bg-canvas` | `#08080A` | `#F4F4F0` | Fundo principal da janela (Preto Obsidiana / Papel Frio). |
| **Superfície Principal** | `--bg-surface` | `#101014` | `#FFFFFF` | Sidebar, cards, topbar e painéis. |
| **Superfície Elevada** | `--bg-elevated` | `#17171D` | `#FAF9F5` | Inputs, segmented controls, popovers e dropdowns. |
| **Hover de Superfície** | `--bg-hover` | `#1E1E26` | `#EFECE3` | Estado hover de linhas de tabela e itens de menu. |
| **Borda Hairline** | `--border-hairline` | `rgba(255,255,255,0.08)` | `rgba(9,9,11,0.10)` | Separadores e contornos padrão (`1px`). |
| **Borda Ativa / Marca** | `--border-brand` | `rgba(250,204,21,0.38)` | `rgba(202,138,4,0.45)` | Foco, card em hover, modal e toast. |
| **Amarelo Soberano (Dominante)** | `--brand` | `#FACC15` | `#EAB308` | CTA primário, indicador ativo, foco, progresso, gráficos e pulso ao vivo. |
| **Ouro Hover** | `--brand-hover` | `#FDE047` | `#CA8A04` | Estado hover do CTA primário. |
| **Ouro Profundo** | `--brand-deep` | `#CA8A04` | `#A16207` | Gradientes sutis e texto/ícone de alto contraste no Light Mode. |
| **Tinta sobre Marca** | `--brand-ink` | `#08080A` | `#09090B` | Texto/ícone sobre fundo `--brand` (contraste AAA > 13:1). |
| **Texto Primário** | `--text-primary` | `#F8FAFC` | `#09090B` | Títulos, valores e rótulos principais. |
| **Texto Secundário** | `--text-secondary` | `#A1A1AA` | `#52525B` | Subtítulos, descrições e colunas auxiliares. |
| **Texto Suave / Muted** | `--text-muted` | `#71717A` | `#71717A` | Metadados, timestamps e placeholders. |
| **Sucesso / Online** | `--ok` | `#22C55E` | `#15803D` | Estados concluídos, deltas positivos e saúde OK. |
| **Atenção / Aviso** | `--warn` | `#FACC15` | `#A16207` | Alertas não destrutivos e revisões pendentes. |
| **Crítico / Destrutivo** | `--danger` | `#EF4444` | `#DC2626` | Erros bloqueantes e ações destrutivas. |
| **Informativo** | `--info` | `#38BDF8` | `#0284C7` | Badges neutros/informativos secundários. |

### 3.2. Bloco Base CSS Custom Properties / Tailwind v4 (`@theme`)
```css
:root {
  --font-display: 'Plus Jakarta Sans', system-ui, sans-serif;
  --font-ui: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  --ease-vector: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring: cubic-bezier(0.22, 1.18, 0.36, 1);
  --dur-micro: 150ms;
  --dur-panel: 260ms;
  --dur-slow: 480ms;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
}
```

---

## 4. Tipografia, Escala & Densidade

- **Display / Títulos:** `Plus Jakarta Sans` (`600`–`800`, `letter-spacing: -0.02em` a `-0.03em`).
- **Interface / Corpo:** `Inter` (`400`–`600`, `13px`–`14px` base, `line-height: 1.45`).
- **Métricas, Valores, IDs e Horários:** `JetBrains Mono` com `font-variant-numeric: tabular-nums` obrigatório (zero tremor horizontal em contagens e tabelas).
- **Densidade Compacta & Raios:** escala `4px`/`8px`; raios `6px` (botões/inputs), `10px` (cards), `14px` (modais/drawers), `999px` (badges/pills). Alvos de clique seguindo `.agents/rules/web-ui-pwa.md` (§1 e §12: `28px`/`32px` desktop, `32px`/`36px` mobile).

---

## 5. Coreografia de Animações, Microinterações e Tradução Anti-Brinquedo

### 5.1. Coreografia Canônica
- **Spotlight Dourado Sutil:** cards interativos destacam a borda superior e um brilho radial suave (`rgba(250, 204, 21, 0.13)`) acompanhando o cursor.
- **Indicadores Deslizantes com Física:** filtros segmentados e item ativo da sidebar usam *pill*/indicador deslizante com física *spring* (`layoutId` em Motion/Framer Motion ou thumb medido em CSS/JS).
- **Entrada Escalonada (*Stagger*) & *Rolling Numbers*:** cards de KPI entram com atraso de `45ms`–`55ms` e métricas animam suavemente com `tabular-nums`.
- **Feedback em Tempo Real:** indicador "Ao vivo" com pulso dourado discreto e toasts empilháveis com barra de progresso fina em `--brand`.
- **Acessibilidade Obrigatória:** respeitar sempre `@media (prefers-reduced-motion: reduce)` desligando movimentos longos e preservando apenas feedback instantâneo de estado.

### 5.2. Tradução Anti-Brinquedo por Camada (Artigo 1)
> Nunca implemente componentes complexos de produção em HTML/JS artesanal quando a stack do projeto já oferece bibliotecas robustas. Traduza os tokens acima para a stack escolhida no Gate 0:

| Camada | Stack React / Next.js (Referência) | Alternativas Equivalentes (Vue / Svelte / Tauri / Local) |
|---|---|---|
| **Tokens & Estilo** | Tailwind CSS v4 (`@theme`) consumindo `--bg-*` e `--brand` | CSS Custom Properties nativas (`data-theme="dark|light"`) |
| **Primitivos & A11y** | Radix UI / Base UI / shadcn/ui (modais, dropdowns, tooltips) | Bits UI / Melt UI / Reka UI |
| **Animações com Física** | `motion` / Framer Motion (`layoutId`, `AnimatePresence`, `spring`) | Svelte Transitions / Motion One / CSS Transitions |
| **Iconografia** | `lucide-react` (`strokeWidth={1.5}`, sem emojis soltos) | Lucide / Phosphor SVG vetorial |
| **Gráficos & Tabelas** | Recharts / ECharts + TanStack Table (paleta Preto + Amarelo) | ECharts / Chart.js / SVG determinístico (ferramentas zero-deps) |
| **Command Palette & Toasts** | `cmdk` (`Ctrl+K`) + `sonner` (toasts empilháveis) | KBar / Toast nativo com barra `--brand` |

---

## 6. Anti-Padrões Proibidos (Zero AI Slop)

- **Proibido** usar gradientes roxo/rosa/neon genéricos de IA como identidade do produto.
- **Proibido** inserir cores hexadecimais ou classes Tailwind de cor soltas fora dos tokens semânticos da Seção 3.
- **Proibido** redesenhar a logo **RR Vector** ou colocá-la em destaque no cabeçalho competindo com o nome do app.
- **Proibido** usar sombras pesadas borradas, cards aninhados sem função, espaçamento inflado desperdiçando viewport ou emojis soltos como ícones de ação.
- **Proibido** inventar durações/curvas arbitrárias fora dos tokens (`150ms` / `260ms` / `480ms`).

---

## 7. Separação de Responsabilidades

- **`docs/identidade-visual.md` (este arquivo):** DNA imutável da marca **RR Vector** (logo SVG, paleta, tipografia, densidade, coreografia e regras anti-AI-slop), propagado automaticamente via `copier update`.
- **`docs/catalogo-reuso.md`:** inventário técnico específico **deste repositório** (arquivos de tokens mapeados, componentes primitivos `Button`/`Card`/`Modal`, layouts, prefabs e hooks/utilitários em disco).

---

## 8. Variação Local Deste Produto (Preservada no Merge)

- **Nome Próprio do Programa/Sistema:** *(Preencher no Gate 0 — exibido no cabeçalho, título da aba e PWA; nunca usar "RR Vector" no lugar do nome do app)*
- **Ícone Próprio do Programa/Sistema:** *(Preencher na Fatia 01 com o caminho do SVG/ícone próprio do app desenhado na linguagem RR Vector — usado no cabeçalho, favicon e PWA, distinto da logo RR)*
- **`assinatura_visivel`:** `rodape-discreto` *(opções: `rodape-discreto` | `oculta-white-label`)*
- **`tema_padrao`:** `dark` *(opções: `dark` | `light`)*
- **`acento_secundario_opcional`:** *(Opcional — ex.: `#22D3EE` para telemetria; manter `#FACC15` como dominante)*
- **Observações Locais:** *(Exceções justificadas deste produto, se houver)*
