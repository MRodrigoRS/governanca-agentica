# Proposta: Skill Universal de Vistoria Visual, Interativa e Anti-AI-Slop (`vistoria-ui`)

## Por que

Os projetos web gerados e mantidos sob a Governança v4 já contam com auditoria de código de segurança (`/auditar-seguranca`), auditoria de analytics comportamental (`/auditar-ux`) e Smoke Test automatizado de Playwright/Axe. Contudo, ainda falta um protocolo estruturado para vistoria visual e interativa *ao vivo* de cada tela, aba, botão e modal do sistema rodando, capaz de erradicar estética genérica de IA (*AI slop*), detectar controles mortos ou redundantes, revisar linguagem humana em todos os textos e apontar inconsistências transversais sem causar *context rot* nem editar código prematuramente.

## O que muda

- Criação da skill universal `template/.agents/skills/vistoria-ui/SKILL.md` (comandos `/vistoria-ui` e `/auditar-ui`), estruturada com **congelamento estrito de código**, driver de navegador agnóstico (subagente/ferramenta nativa → Playwright MCP → Playwright/CLI), fluxo em 3 Fases com checkpoint incremental em disco (`docs/relatorios/vistoria-ui/AAAA-MM-DD/`) e arquitetura **Coleta Única + Painel de 3 Papéis Especialistas *read-only* em paralelo** (com fallback sequencial para CLIs).
- Proteção contra inchaço binário do repositório em `template/.gitignore` ignorando `docs/relatorios/vistoria-ui/**/prints/`.
- Registro bidirecional da nova skill e comando em `template/AGENTS.md` (mantendo o bloco gerenciado dentro do limite de `<= 130` linhas), `AGENTS.md` (raiz), `template/README.md.jinja` e verificação no job Copier de `.github/workflows/ci.yml`.
- Sincronia SemVer para `v4.10.0` (`D52`), ajuste pontual de regex de versão em testes anteriores para suportar minor de dois dígitos (`4.10.0+`), exceção para caminhos dinâmicos `docs/relatorios/` em `tests/template-docs.test.mjs` e nova suíte Test-First `tests/vistoria-ui-skill.test.mjs`.

## Fica de Fora

- Criação de novos scripts determinísticos em `template/scripts/` ou alterações no motor `verificar-governanca.mjs`.
- Instalação automática de Playwright ou binários de navegador pelo Copier.
- Commit de capturas de tela binárias no histórico Git.
- Correção automática de código-fonte durante a execução da vistoria (toda alteração posterior deve ser roteada via `Via 1a /fix`, `Via 1b style`, `Via 1.5` ou `Via 2`).
