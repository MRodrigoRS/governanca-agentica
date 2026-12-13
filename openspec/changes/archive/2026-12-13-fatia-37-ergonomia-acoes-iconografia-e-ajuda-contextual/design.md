# Design Técnico — `fatia-37-ergonomia-acoes-iconografia-e-ajuda-contextual`

## Contratos, Dados e Schemas
- **Tipo de mudança:** Evolução normativa da regra modular `web-ui-pwa.md.jinja`, das skills `vistoria-ui` e `ciclo-especificacao`, mais suíte de testes de contrato `tests/ergonomia-acoes-e-ajuda-contextual.test.mjs` e sincronia SemVer `v4.23.0` (`D65`).
- **Sem alteração em `template/scripts/`:** Nenhum sensor novo em `verificar-governanca.mjs` (foco puramente ergonômico/visual em regra e skill).

## Interface e Estados Assíncronos
- **Reutilizar vs. Extrair Novo:** Não se aplica a componentes visuais neste repositório matriz (`cli-biblioteca`), pois a mudança define diretrizes para projetos consumidores gerados pelo template Copier.
- **Diretrizes consolidadas em `web-ui-pwa.md.jinja` (§12):**
  1. **Hierarquia de Ações:** Máximo de 1–2 ações primárias visíveis por linha/card/cabeçalho; ações relacionadas em grupos compactos (*segmented controls* / *button groups*) e secundárias recolhidas em menu `...` (dropdown).
  2. **Iconografia Acessível:** Preferir ícones vetoriais SVG do sistema de design para ações clássicas (evitar emojis soltos em botões funcionais); todo botão apenas icônico exige `aria-label`, tooltip (`title`/componente) e área de toque mínima de 44×44px.
  3. **Ajuda Contextual (`?` e Tooltips):** Tooltips sob medida em botões icônicos, siglas e métricas com cálculo não óbvio; botão discreto `?` no cabeçalho de páginas com fluxos ou regras não triviais abrindo *popover*/modal curto com guia rápido da página.
- **Propagação nas Skills:**
  - `vistoria-ui/SKILL.md` (§4 Papel 1 `Distill` e Papel 2 QA/UX): auditar botões empilhados, rótulos literais excessivos, tooltips e botão `?`.
  - `ciclo-especificacao/SKILL.md` (§2 `design.md`): incluir na Intenção Visual a definição de ações primárias vs. menu `...`, ícones clássicos e ajuda `?` quando tocar UI.

## Regras de Negócio e Segurança
- **Acessibilidade:** Ícones sem texto visível nunca podem ficar sem `aria-label` (Artigo 6.2) nem abaixo de 44×44px (Artigo 6.3).
- **Fontes consultadas:** Leitura física de `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/skills/vistoria-ui/SKILL.md` e `template/.agents/skills/ciclo-especificacao/SKILL.md`.
