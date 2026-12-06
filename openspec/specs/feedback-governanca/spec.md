# feedback-governanca Specification

## Purpose

TBD - created by archiving change fatia-29-feedback-empirico-governanca. Update Purpose after archive.

## Requirements

### Requirement: Registro de Atrito da Governança no Gate 2 Sem Interrupção
Sempre que um erro, falso positivo ou ambiguidade causada pela própria governança ocorrer durante uma tarefa, o agente deve resolver localmente sem interromper a entrega e gerar um artefato estruturado no Gate 2 para retroalimentar o repositório matriz `governanca-agentica`.

#### Scenario: Atrito causado pela governança gera relatório ao final da tarefa
- **GIVEN** uma tarefa em execução em projeto consumidor da governança
- **WHEN** o agente enfrenta um erro, falso positivo ou ambiguidade originada nas regras, skills, templates ou scripts da governança e a contorna localmente
- **THEN** o agente conclui a tarefa normalmente e, no Gate 2, gera `docs/relatorios/feedback-governanca/AAAA-MM-DD-<slug>.md` contendo versão/perfil, problema literal, contorno local e sugestão de correção para a matriz, citando-o no relatório de entrega

#### Scenario: Tarefa sem atrito da governança não gera ruído
- **GIVEN** uma fatia ou `/fix` concluído sem erros ou ambiguidades da própria governança
- **WHEN** o agente prepara o Gate 2
- **THEN** nenhum arquivo em `docs/relatorios/feedback-governanca/` é criado
