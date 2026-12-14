# lancador-abrir-sistema Specification

## Purpose

TBD - created by archiving change fatia-38-lancador-abrir-sistema-por-dois-cliques. Update Purpose after archive.

## Requirements

### Requirement: Lançador Idempotente na Fundação e Brownfield
As skills `inicializar-stack/SKILL.md` (Passo 6) e `mapear-brownfield/SKILL.md` (Passo 4) devem exigir a criação de `abrir-sistema.bat` na raiz do projeto (e `abrir-sistema.sh` apenas se o projeto também usar Linux/macOS) preparando o ambiente de forma idempotente antes de abrir o sistema.

#### Scenario: Projeto novo ou Brownfield inicializado com a Governança
- GIVEN um projeto na etapa de sedimentação inicial (`inicializar-stack`) ou onboarding (`mapear-brownfield`)
- WHEN o agente conclui a configuração da stack
- THEN cria `abrir-sistema.bat` na raiz garantindo `.env` (a partir de `.env.example`), serviços/Docker, dependências, migrations + seed idempotente, inicialização do app/navegador e `pause` em caso de erro.

### Requirement: Manutenção Contínua e Referência no Gate 2
A skill `ciclo-especificacao/SKILL.md` (§6.5) deve exigir atualização de `abrir-sistema.bat` (e `abrir-sistema.sh` se existir) sempre que uma fatia adicionar serviço, porta, migração, seed ou dependência, citando-o no Roteiro de Teste Prático do Gate 2.

#### Scenario: Fatia adiciona novo serviço, migração ou dependência
- GIVEN uma fatia `Via 2` que altera serviços, portas, migrações, seeds ou dependências
- WHEN o agente prepara a entrega no Gate 2
- THEN atualiza `abrir-sistema.bat` (e `.sh` se aplicável) e orienta seu uso no Roteiro de Teste Prático.
