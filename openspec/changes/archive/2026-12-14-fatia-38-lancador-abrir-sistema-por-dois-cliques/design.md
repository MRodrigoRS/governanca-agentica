# Design Técnico — `fatia-38-lancador-abrir-sistema-por-dois-cliques`

## Contratos, Dados e Schemas
- **Tipo de mudança:** Evolução de skills (`inicializar-stack`, `mapear-brownfield`, `ciclo-especificacao`), Guia Vivo (`template/docs/guia-skills-e-documentos.md`), suíte Test-First `tests/lancador-abrir-sistema.test.mjs` e sincronia SemVer `v4.24.0` (`D66`).
- **Sem `.bat` estático em `template/`:** Como cada projeto consumidor usa stack, gerenciador de pacotes, portas e banco distintos, o lançador `abrir-sistema.bat` é gerado sob medida pelo agente na fundação (`inicializar-stack`) ou onboarding (`mapear-brownfield`) e mantido vivo nas fatias seguintes.

## Interface e Estados Assíncronos
- **Reutilizar vs. Extrair Novo:** Não se aplica a componentes de UI (`cli-biblioteca`), pois a entrega atua nas skills e documentação da matriz.
- **Contrato do `abrir-sistema.bat` gerado nos projetos:**
  1. **Idempotência de `.env`:** Copia `.env.example` para `.env` somente se `.env` ainda não existir.
  2. **Infraestrutura e Dependências:** Sobe containers/serviços necessários (ex.: `docker compose up -d`) e instala dependências apenas se ausentes (`node_modules`, `.venv`, etc.).
  3. **Banco e Dados:** Executa migrations pendentes e seed idempotente (`upsert`/`ON CONFLICT`).
  4. **Execução e UX de Terminal:** Sobe o app/serviços, abre o navegador na URL local (quando web) e usa `pause` em caso de erro para o usuário ler a falha antes de a janela fechar.
  5. **Multi-OS sob demanda:** Gera `abrir-sistema.sh` apenas quando o projeto também tiver uso ativo em Linux/macOS.

## Regras de Negócio e Segurança
- **Zero Segredos:** O `.bat` nunca deve conter credenciais hardcoded; apenas copia `.env.example` quando `.env` não existe.
- **Fontes consultadas:** Leitura física de `template/.agents/skills/inicializar-stack/SKILL.md`, `template/.agents/skills/mapear-brownfield/SKILL.md`, `template/.agents/skills/ciclo-especificacao/SKILL.md` e `template/docs/guia-skills-e-documentos.md`.
