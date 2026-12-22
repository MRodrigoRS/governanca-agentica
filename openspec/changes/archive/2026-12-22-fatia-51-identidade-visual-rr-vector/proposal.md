# Proposta — Fatia 51: Documento Canônico de Identidade Visual (`RR Vector`)

## Por que
Nos projetos criados a partir do template da Governança Agêntica, a identidade visual tende a derivar entre sessões e entre repositórios porque `docs/catalogo-reuso.md` cobre apenas o inventário técnico de componentes/hooks daquele código e `.agents/rules/web-ui-pwa.md` trava tokens de movimento sem amarrar uma paleta, tipografia, coreografia de animações e assinatura de marca unificadas.

O mantenedor deseja uniformizar todos os seus projetos — do menor utilitário local ao maior SaaS — sob uma identidade visual robusta, sofisticada, animada e imediatamente reconhecível (**RR Vector**), baseada em **Preto Obsidiana + Amarelo Soberano** (com paridade Light Mode), logo vetorial **Minimalista Futurista** imutável e menção ultra-discreta no rodapé (desligável em projetos *white-label*), propagada automaticamente via `copier update` (`/atualizar-governanca`).

## O que muda
1. **Novo documento canônico `template/docs/identidade-visual.md` (fora de `_skip_if_exists` no `copier.yml`):** define a assinatura oficial **RR Vector**, a logo SVG Minimalista Futurista imutável (Bicolor Dark/Light, Selo Monocromático de Rodapé e Favicon/PWA), a paleta semântica Preto Obsidiana (`#08080A`/`#101014`/`#17171D`) + Amarelo Soberano (`#FACC15`/`#FDE047`/`#CA8A04`) com paridade Light Mode, tipografia (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono` `tabular-nums`), densidade/raios, coreografia de animações (CSS Custom Properties + Motion/Framer Motion, spotlight, pill deslizante, stagger, `prefers-reduced-motion`), bloco delimitado de **Variação Local do Produto** (incluindo flag `assinatura_visivel: rodape-discreto | oculta-white-label`) e lista explícita de anti-padrões proibidos.
2. **Integração em regras, skills e índices do template:**
   - `template/.agents/rules/web-ui-pwa.md.jinja` (§7) passa a exigir aderência a `docs/identidade-visual.md`, proibir cores/estilos arbitrários fora da paleta canônica e vedar redesenho da logo SVG.
   - `template/docs/catalogo-reuso.md` explicita a separação entre DNA de Marca (`docs/identidade-visual.md`) e inventário técnico de componentes/hooks do projeto.
   - `inicializar-stack/SKILL.md`, `ciclo-especificacao/references/moldes-openspec-e-runtime.md`, `reuso-e-modularizacao/SKILL.md`, `vistoria-ui/SKILL.md` e `preparar-prompt-ui/SKILL.md` passam a consumir `docs/identidade-visual.md` no Gate 0, Gate 1 (Intenção Visual), auditoria de reúso, vistoria visual e geração de prompts UI.
   - `template/AGENTS.md` (preservando bloco `<= 85` linhas), `template/README.md.jinja`, `template/docs/guia-skills-e-documentos.md` e `.github/workflows/ci.yml` (job Copier) indexam e validam `docs/identidade-visual.md`.
3. **Suíte Test-First (`tests/identidade-visual-rr-vector.test.mjs`) e SemVer `v4.37.0` (`D79`):** valida todas as seções, o SVG imutável, a propagação fora de `_skip_if_exists`, a integridade referencial bidirecional e a sincronia de versão.

## Fica de Fora
- Criação da tríade genérica `docs/sistema.md`, `docs/seguranca.md` e `docs/frontend.md` (rejeitada como duplicação de `docs/arquitetura.md` e `.agents/rules/`).
- Novos sensores regex bloqueantes de cores hex em `template/scripts/verificar-governanca.mjs` (evitando falsos positivos em SVGs, gráficos e mocks).
- Redesign do Painel Vivo local (`painel-estilos.mjs`) nesta fatia.
