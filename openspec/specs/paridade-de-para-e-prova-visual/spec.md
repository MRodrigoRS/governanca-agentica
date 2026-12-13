# paridade-de-para-e-prova-visual Specification

## Purpose

TBD - created by archiving change fatia-36-paridade-de-para-e-prova-visual-modais. Update Purpose after archive.

## Requirements

### Requirement: Checklist de Paridade De-Para em Refatorações de UI
Em fatias que substituam ou refatorem tela ou modal existente, o `design.md` deve conter tabela `Legado → Novo` dentro de `## Interface e Estados Assíncronos` mapeando blocos, campos, cálculos auxiliares, escalas de cores e posição de controles, com justificativa explícita para qualquer item adiado.

#### Scenario: Fatia refatora tela ou modal existente
- GIVEN uma fatia de UI que substitui ou refatora componente/tela existente
- WHEN o agente elabora `design.md` para o Gate 1 conforme `ciclo-especificacao/SKILL.md`
- THEN `design.md` inclui tabela `Legado → Novo` com mapeamento explícito e justificativa para itens adiados.

### Requirement: Cláusula Anti-Downgrade no Artigo 6 e Regra Web-UI
A Constituição (Artigo 6.9) e a regra modular `web-ui-pwa.md.jinja` devem proibir redução silenciosa de densidade informacional ou separação de dados e controles lidos em conjunto na mesma linha em relação ao legado ou aos dados já retornados pela API.

#### Scenario: Agente planeja ou implementa refatoração de formulário ou modal de detalhes
- GIVEN uma tela ou modal com dados e controles inline no legado ou disponíveis na resposta da API
- WHEN o agente aplica o Artigo 6.9 e `web-ui-pwa.md.jinja`
- THEN é proibido omitir campos disponíveis ou quebrar leitura inline conjunta sem justificativa aprovada no Gate 1.

### Requirement: Prova Visual com Captura Local de Todos os Modais Pré-Gate 2
Antes de apresentar qualquer fatia `web-ui` no Gate 2, o agente deve abrir a tela e cada modal/drawer alterado em `1280px+` e `320px`, conferir visualmente contra a tabela De-Para (quando aplicável), salvar os screenshots localmente em `docs/relatorios/entregas/<fatia>/prints/` (ignorado no Git via `.gitignore`) e listar os caminhos gerados no relatório de Gate 2, sem isenção por suíte E2E.

#### Scenario: Entrega de fatia web-ui com modais alterados no Gate 2
- GIVEN uma fatia `web-ui` com suíte E2E verde e modais/telas alterados
- WHEN o agente executa a Prova de Runtime Pré-Gate 2 (`ciclo-especificacao/SKILL.md` §6.4)
- THEN a existência de E2E não dispensa a inspeção visual, e o agente salva os prints da tela e de cada modal alterado em `docs/relatorios/entregas/<fatia>/prints/` em `1280px+` e `320px`, listando os caminhos no relatório de entrega.
