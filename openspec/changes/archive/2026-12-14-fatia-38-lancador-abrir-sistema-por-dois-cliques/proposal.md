# Proposta — `fatia-38-lancador-abrir-sistema-por-dois-cliques`

## Por que
Em projetos consumidores, toda vez que o humano precisa testar uma entrega manualmente no Gate 2 ou subir o aplicativo localmente, precisa repetir múltiplos comandos manuais em terminais (copiar `.env`, subir Docker/banco, instalar dependências, rodar migrations/seeds, iniciar servidor e abrir o navegador). A governança já adota `abrir-painel.bat` para o painel de métricas, mas não exige um lançador equivalente (`abrir-sistema.bat`) para o próprio sistema/aplicativo do projeto.

## O que muda
- **Fundação e Onboarding Brownfield (`inicializar-stack/SKILL.md` Passo 6 e `mapear-brownfield/SKILL.md` Passo 4):** Exigir a criação de `abrir-sistema.bat` na raiz do projeto (e `abrir-sistema.sh` apenas se o projeto também usar Linux/macOS), idempotente completo: garantir `.env` (copiando de `.env.example` sem sobrescrever), subir Docker/banco, instalar dependências faltantes, rodar migrations + seed idempotente, iniciar o app/serviços e abrir o navegador quando aplicável, com `pause` em caso de erro.
- **Manutenção Contínua e Gate 2 (`ciclo-especificacao/SKILL.md` §6.5):** Atualizar `abrir-sistema.bat` (e `.sh` se existir) sempre que uma fatia adicionar serviço, porta, migração, seed ou nova dependência, e referenciá-lo no *Roteiro de Teste Prático* do Gate 2.
- **Guia Vivo, SemVer `v4.24.0` (`D66`) e Suíte Test-First (`tests/lancador-abrir-sistema.test.mjs`).**

## Fica de Fora
- Arquivo `.bat` genérico fixo dentro de `template/` (cada projeto tem stack, portas e serviços próprios).
- Novos sensores ou bloqueios em `template/scripts/verificar-governanca.mjs`.
