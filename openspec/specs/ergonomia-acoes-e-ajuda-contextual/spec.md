# ergonomia-acoes-e-ajuda-contextual Specification

## Purpose

TBD - created by archiving change fatia-37-ergonomia-acoes-iconografia-e-ajuda-contextual. Update Purpose after archive.

## Requirements

### Requirement: Hierarquia Compacta de Ações e Menus Recolhíveis
A regra modular `web-ui-pwa.md.jinja` (§12) deve limitar ações visíveis diretas a 1–2 ações primárias por linha, card ou cabeçalho, agrupando ações relacionadas ou movendo ações secundárias para menu recolhível (`...` / dropdown).

#### Scenario: Tela ou card com múltiplas ações
- GIVEN uma tela, tabela ou card com mais de duas ações disponíveis
- WHEN o agente projeta ou revisa a interface seguindo `web-ui-pwa.md.jinja`
- THEN mantém no máximo 1–2 ações primárias visíveis e agrupa ou recolhe as secundárias em grupo compacto ou menu `...`.

### Requirement: Iconografia Vetorial Acessível em Ações Clássicas
Para ações clássicas, `web-ui-pwa.md.jinja` (§12) deve orientar o uso de ícones vetoriais consistentes (SVG do sistema de design, evitando emojis soltos) com `aria-label`, tooltip e área clicável mínima de 44×44px.

#### Scenario: Botão de ação clássica apenas com ícone
- GIVEN um botão de ação clássica (editar, excluir, fechar, copiar, filtrar, buscar, baixar)
- WHEN o agente substitui rótulo literal longo por ícone vetorial
- THEN garante `aria-label` descritivo, tooltip no hover e área clicável mínima de 44×44px.

### Requirement: Tooltips Sob Medida e Ajuda Contextual Discreta
A regra `web-ui-pwa.md.jinja` (§12), `vistoria-ui/SKILL.md` (§4) e `ciclo-especificacao/SKILL.md` (§2) devem orientar tooltips sob medida em botões icônicos/métricas não óbvias e botão discreto `?` com guia rápido em páginas com fluxos ou regras não triviais.

#### Scenario: Vistoria e planejamento de tela com fluxo não trivial
- GIVEN uma página web com botões icônicos, métricas calculadas ou fluxo não trivial
- WHEN o agente planeja o `design.md` ou executa `/vistoria-ui`
- THEN verifica presença de tooltips sob medida, botão discreto `?` com guia rápido da página e ausência de botões empilhados.
