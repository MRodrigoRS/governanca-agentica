# validacao-visual-na-fatia Specification

## Purpose

TBD - created by archiving change fatia-27-validacao-visual-e-interativa-na-fatia. Update Purpose after archive.

## Requirements

### Requirement: Intenção Visual Obrigatória no Gate 1 para UI
Toda especificação técnica (`design.md`) de uma fatia que crie ou altere interface de usuário deve declarar a intenção visual antes da implementação, prevenindo estética genérica (*AI slop*) desde o planejamento.

#### Scenario: Fatia web-ui declara Intenção Visual no Gate 1
- **GIVEN** uma fatia `Via 2` que cria ou modifica rotas ou componentes de UI
- **WHEN** o agente preenche a seção `## Interface e Estados Assíncronos` de `design.md`
- **THEN** o documento deve conter explicitamente a **Intenção Visual** (hierarquia da tela, tokens/componentes de `docs/catalogo-reuso.md` e anti-AI-slop) antes de solicitar aprovação no Gate 1

### Requirement: Prova de Runtime Visual e Interativa Pré-Gate 2
Para entregas que alterem interface (`web-ui` em `Via 2` ou `Via 1a /fix` com UI), a Prova de Runtime Pré-Gate 2 deve combinar verificação funcional interativa e inspeção visual real apenas no escopo alterado, sem substituir a auditoria completa sob demanda (`/vistoria-ui`).

#### Scenario: Validação visual e interativa antes do Gate 2
- **GIVEN** uma entrega `web-ui` pronta para apresentação no Gate 2
- **WHEN** o agente executa a Prova de Runtime Pré-Gate 2
- **THEN** deve inspecionar visualmente a rota/componente alterado em desktop (`1280px+`) e mobile (`320px`/`375px`) via driver de navegador ou screenshot Playwright (validando hierarquia, contraste, alinhamento, zero overflow e ausência de *AI slop*) e exercitar botões, formulários (vazio/inválido), modais (`Escape`), toasts e estados assíncronos, corrigindo desvios antes de acionar o humano

#### Scenario: Honestidade Radical sem navegador ou display
- **GIVEN** um ambiente de execução que impeça abrir navegador ou capturar renderização visual
- **WHEN** o agente prepara o relatório de entrega (`entrega-fatia-XX.md`)
- **THEN** é proibido simular inspeção visual e o agente deve declarar explicitamente a limitação técnica e o que foi validado

#### Scenario: Preservação de escopo cirúrgico e Via 1b
- **GIVEN** um ajuste cosmético mínimo em `Via 1b` (`style`)
- **WHEN** o agente executa a mudança
- **THEN** a `Via 1b` permanece isenta da cerimônia do Gate 1, realizando apenas conferência visual rápida quando houver navegador disponível
