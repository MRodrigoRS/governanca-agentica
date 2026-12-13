# Proposta — `fatia-37-ergonomia-acoes-iconografia-e-ajuda-contextual`

## Por que
Em interfaces web geradas por IA, três vícios recorrentes degradam a ergonomia e consomem espaço útil sem necessidade:
1. Empilhamento de múltiplos botões completos por card, linha ou cabeçalho em vez de priorizar ações primárias e recolher secundárias em grupos compactos ou menus `...` (dropdown).
2. Uso excessivo de rótulos literais longos para ações clássicas (editar, excluir, fechar, copiar, filtrar, buscar, baixar) onde ícones vetoriais acessíveis (SVG do sistema de design, com `aria-label`, tooltip e alvo mínimo de 44×44px) são mais limpos que textos extensos ou emojis soltos.
3. Ausência de tooltips sob medida em botões icônicos/métricas não óbvias e falta de um botão discreto de ajuda (`?`) com guia rápido nas páginas com fluxos ou regras não triviais.

## O que muda
- **Regra Modular Web-UI (`template/.agents/rules/web-ui-pwa.md.jinja` §12):** Instituir a seção **Ergonomia de Ações, Iconografia e Ajuda Contextual**, definindo hierarquia de botões (1–2 primárias + menu recolhível `...` / grupo compacto), preferência por ícones SVG clássicos (evitando emojis soltos, com `aria-label` + tooltip + 44×44px) e uso de tooltips + botão discreto `?` com guia rápido da página.
- **Vistoria UI (`template/.agents/skills/vistoria-ui/SKILL.md` §4):** Adicionar no Papel 1 (`Distill`) a detecção de botões empilhados e rótulos literais excessivos, e no Papel 2 (QA/UX) a verificação de tooltips em botões icônicos/métricas e botão `?` em telas complexas.
- **Intenção Visual no Gate 1 (`template/.agents/skills/ciclo-especificacao/SKILL.md` §2):** Orientar no `design.md` a explicitação de ações primárias vs. menu recolhível `...`, ícones clássicos e ajuda `?` quando a fatia tocar UI.
- **Sincronia SemVer `v4.23.0` (`D65`) e Suíte Test-First (`tests/ergonomia-acoes-e-ajuda-contextual.test.mjs`).**

## Fica de Fora
- Novos sensores ou bloqueios em `template/scripts/verificar-governanca.mjs`.
- Alteração de cláusulas pétreas em `template/constitution.md` (apenas sincronia do cabeçalho para `v4.23.0`).
