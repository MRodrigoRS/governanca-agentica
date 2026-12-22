# Entrega — Fatia 51: Identidade Visual Canônica (`RR Vector` · `v4.37.0`)

## O que mudou na prática
- Todos os projetos criados ou atualizados com a Governança Agêntica passam a receber o documento canônico `docs/identidade-visual.md` contendo a assinatura visual oficial da marca **RR Vector**: paleta **Preto Obsidiana (`#08080A`) + Amarelo Soberano (`#FACC15`)** com paridade em Light Mode, tipografia (`Plus Jakarta Sans`, `Inter` e `JetBrains Mono` com `tabular-nums`), densidade compacta, coreografia de animações com tabela de tradução anti-brinquedo por camada (Tailwind v4, Radix/shadcn, Motion/Framer Motion, Lucide, Recharts, `cmdk`, Sonner) e a logo vetorial SVG **Minimalista Futurista** imutável.
- A assinatura da marca aparece nos aplicativos apenas como uma menção ultra-discreta no rodapé da barra lateral ou do footer (`42%` de opacidade monocromática, acendendo em Amarelo Soberano no hover), nunca competindo com o nome do app no cabeçalho — e pode ser ocultada em projetos *white-label* pela chave `assinatura_visivel: oculta-white-label` na Seção 8.
- Como `docs/identidade-visual.md` fica **fora** de `_skip_if_exists` no `copier.yml`, qualquer evolução futura da sua assinatura na matriz se propaga automaticamente aos projetos existentes via `/atualizar-governanca` (`copier update`), preservando a Seção 8 de variações locais.
- As regras de UI (`.agents/rules/web-ui-pwa.md`), o catálogo de reúso (`docs/catalogo-reuso.md`), o guia humano (`docs/guia-skills-e-documentos.md`), os índices e as 5 skills/referências de ciclo e UI (`inicializar-stack`, `ciclo-especificacao`, `reuso-e-modularizacao`, `vistoria-ui`, `preparar-prompt-ui`) agora consomem e impõem essa identidade automaticamente.

## Onde encontrar e como usar
- **Documento canônico no template:** [template/docs/identidade-visual.md](../../template/docs/identidade-visual.md)
- **Regra automática de UI:** [template/.agents/rules/web-ui-pwa.md.jinja](../../template/.agents/rules/web-ui-pwa.md.jinja) (§7)
- **Suíte automatizada:** [tests/identidade-visual-rr-vector.test.mjs](../../tests/identidade-visual-rr-vector.test.mjs)
- **Para atualizar projetos existentes:** rode `/atualizar-governanca` (`uvx copier update`) no projeto consumidor e ajuste apenas a **Seção 8** de `docs/identidade-visual.md` (nome do produto no cabeçalho e `assinatura_visivel`).

## Como testar na prática
1. Execute `node --test tests/identidade-visual-rr-vector.test.mjs` para verificar os 5 cenários dedicados ao contrato da RR Vector e sincronia `v4.37.0`.
2. Execute `npm test` para validar toda a suíte da matriz (303 testes), incluindo integridade referencial bidirecional do template e do guia vivo.
3. Gere um projeto descartável com `uvx copier copy --defaults . <pasta-temporaria>` e confirme que `docs/identidade-visual.md` é materializado com os SVGs oficiais e a paleta Preto Obsidiana + Amarelo Soberano.
