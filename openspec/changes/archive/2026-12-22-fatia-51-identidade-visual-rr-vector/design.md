# Design Técnico — Fatia 51: Identidade Visual Canônica (`RR Vector`)

## Contratos, Dados e Schemas
- **Novo Artefato Canônico:** `template/docs/identidade-visual.md` (UTF-8, LF via `.gitattributes`, **fora** de `_skip_if_exists` no `copier.yml` para propagação automática via `copier update` com merge 3-way).
- **Estrutura de 8 Seções em `template/docs/identidade-visual.md`:**
  1. `## 1. Assinatura & Personalidade Visual (RR Vector)` — estética *Minimalista Futurista / Precision Craft* (Preto Obsidiana + Amarelo Soberano), unidade entre utilitários locais e SaaS.
  2. `## 2. Logo Vetorial Oficial Imutável (SVG)` — SVGs literais (`viewBox="0 0 118 64"`): versão Bicolor (`#F8FAFC`/`#09090B` + `#FACC15`), versão Monocromática (`currentColor`), regras de uso (selo ultra-discreto `42%` → `95%` no rodapé da sidebar/footer, nunca competindo com o nome do app; favicon/PWA `16px/32px/64px`; proibição de redesenhar ou alterar proporções).
  3. `## 3. Paleta Semântica Canônica (Dark & Light)` — tabela completa com tokens CSS (`--bg-canvas: #08080A`, `--bg-surface: #101014`, `--bg-elevated: #17171D`, `--brand: #FACC15`, `--brand-hover: #FDE047`, `--brand-deep: #CA8A04`, `--brand-ink: #08080A`, textos `#F8FAFC`/`#A1A1AA`/`#71717A`, semânticos `#22C55E`/`#EF4444`/`#38BDF8`) e paridade Light Mode (`#F4F4F0`, `#FFFFFF`, `#09090B`, `#EAB308`/`#CA8A04`), mais bloco CSS Custom Properties pronto para copiar/mapear em Tailwind v4 (`@theme`).
  4. `## 4. Tipografia, Escala & Densidade` — `Plus Jakarta Sans` (Display, `600–800`, `-0.02em`), `Inter` (UI/Corpo, `13px–14px`), `JetBrains Mono` (`tabular-nums` obrigatório para KPIs/valores/horários), raios (`6px`/`10px`/`14px`/`999px`) e escala compacta de botões (`28px`/`32px` desktop, `32px`/`36px` mobile).
  5. `## 5. Coreografia de Animações & Microinterações` — tokens (`150ms`, `260ms`, `480ms`, `--ease-vector: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-spring: cubic-bezier(0.22, 1.18, 0.36, 1)`), padrões obrigatórios por stack (CSS puro e React/Motion/Framer Motion: spotlight radial dourado, pill deslizante com `layoutId`/thumb, entrada escalonada *stagger*, *rolling numbers*, toasts empilháveis com barra dourada e respeito obrigatório a `prefers-reduced-motion`).
  6. `## 6. Anti-Padrões Proibidos (Zero AI Slop)` — proibição explícita de gradientes roxo/rosa genéricos de IA, cores hex soltas fora da paleta, sombras pesadas borradas, cards gigantes vazios, emojis soltos como ícones e banners da marca no cabeçalho.
  7. `## 7. Separação de Responsabilidades` — `docs/identidade-visual.md` (DNA imutável da marca propagado pelo Copier) vs. `docs/catalogo-reuso.md` (componentes, layouts e hooks específicos deste código).
  8. `## 8. Variação Local Deste Produto (Preservada no Merge)` — bloco curto delimitado onde cada projeto declara `assinatura_visivel: rodape-discreto | oculta-white-label`, `tema_padrao: dark | light`, `acento_secundario_opcional` e observações locais.
- **Sincronia SemVer:** bump `4.36.1` → `4.37.0` (`package.json`, cabeçalhos `governanca:inicio`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `AGENTS.md`, `README.md`, `00_INDICE_E_DECISOES.md` `D79`, `CHANGELOG.md`).

## Interface e Estados Assíncronos
Não se aplica à matriz (`cli-biblioteca`): esta fatia não altera rotas nem telas do Painel Vivo; ela institui o contrato documental canônico de UI (`template/docs/identidade-visual.md`) e a fiação nas regras/skills de projetos consumidores. A validação visual do molde de referência (`molde-rr-vector.html`) já foi aprovada pelo mantenedor antes do Gate 1.

## Regras de Negócio e Segurança
- **Zero Dependências Externas:** nenhuma dependência adicionada; apenas Markdown, SVG vetorial puro e testes `node:test` ESM nativo.
- **Padrão Universal Puro (D40):** nenhum wrapper proprietário criado.
- **Teto Anti-Diluição:** manter o bloco gerenciado de `template/AGENTS.md <= 85` linhas (verificado por `tests/guia-skills-e-documentos.test.mjs` e `tests/anti-diluicao-e-progressive-disclosure.test.mjs`).
- **Fontes Consultadas:** leitura física de `copier.yml`, `template/AGENTS.md`, `template/README.md.jinja`, `template/docs/catalogo-reuso.md`, `template/docs/guia-skills-e-documentos.md`, `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/skills/{inicializar-stack,reuso-e-modularizacao,vistoria-ui,preparar-prompt-ui}/SKILL.md`, `moldes-openspec-e-runtime.md`, `tests/template-docs.test.mjs`, `tests/guia-skills-e-documentos.test.mjs` e `.github/workflows/ci.yml`; pesquisa web prévia validando ausência de colisão de software para `RR Vector`.
