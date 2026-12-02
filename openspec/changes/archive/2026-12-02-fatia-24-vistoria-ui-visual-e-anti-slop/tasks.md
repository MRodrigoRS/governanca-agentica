# Tarefas — Fatia 24 (`vistoria-ui`, `v4.10.0`)

## 1. Fase Vermelha (Test-First Obrigatório)

- [x] Criar a suíte `tests/vistoria-ui-skill.test.mjs` validando: existência e estrutura de `template/.agents/skills/vistoria-ui/SKILL.md` (3 Fases, Coleta Única + Painel de 3 Papéis Especialistas *read-only* + fallback CLI, anti-AI-slop/`Distill`, regra anti-destrutivo, driver agnóstico, roteamento proporcional e pontuação), regra em `template/.gitignore` ignorando `docs/relatorios/vistoria-ui/**/prints/`, registro em `template/AGENTS.md`, `AGENTS.md`, `template/README.md.jinja`, verificação no `.github/workflows/ci.yml`, `D52` em `00_INDICE_E_DECISOES.md` e sincronia `v4.10.0`.
- [x] Executar `node --test tests/vistoria-ui-skill.test.mjs` e confirmar falha inicial no terminal (Vermelho).

## 2. Fase Verde (Implementação na Matriz e no Template)

- [x] Criar `template/.agents/skills/vistoria-ui/SKILL.md` seguindo estritamente o contrato de `design.md` e mantendo concisão para evitar *context rot*.
- [x] Atualizar `template/.gitignore` adicionando a regra `docs/relatorios/vistoria-ui/**/prints/`.
- [x] Registrar `vistoria-ui` e `/vistoria-ui` / `/auditar-ui` em `template/AGENTS.md` (mantendo o bloco gerenciado com `<= 130` linhas), `AGENTS.md` (raiz) e `template/README.md.jinja`.
- [x] Atualizar `.github/workflows/ci.yml` incluindo `test -f /tmp/teste-governanca/.agents/skills/vistoria-ui/SKILL.md` no job Copier.
- [x] Atualizar cabeçalhos e referências SemVer para `4.10.0` (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `README.md`, `CHANGELOG.md` e `00_INDICE_E_DECISOES.md` com `D52`).
- [x] Ajustar `tests/template-docs.test.mjs` (aceitar prefixo dinâmico `docs/relatorios/`) e flexibilizar regex de versão para suportar `4.10.0+` em `tests/hierarquia-e-maturidade.test.mjs`, `tests/hardening-producao.test.mjs` e `tests/calibracao-empirica.test.mjs` (e demais testes legados com minor de 1 dígito `4.[2-6]`).

## 3. Verificação Final e Fechamento (Gate 2)

- [x] Executar `npm test`, `node template/scripts/verificar-governanca.mjs`, `npx --yes @fission-ai/openspec validate --all --no-interactive` e validar scaffolding local com Copier (quando disponível) antes da entrega no Gate 2.

## Roteiro de Validação Prática

1. Executar `node --test tests/vistoria-ui-skill.test.mjs` e confirmar 100% de aprovação após a implementação.
2. Executar `npm test` e confirmar que toda a suíte da matriz passa sem regressões.
3. Executar `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive` com código de saída `0`.
4. Verificar que o bloco gerenciado de `template/AGENTS.md` permanece com `<= 130` linhas e que `template/.gitignore` ignora `docs/relatorios/vistoria-ui/**/prints/`.

## Notas de Sessão

- **Estado Atual:** Implementação e suíte de 164 testes 100% verdes; aguardando aprovação humana do Gate 2 em `entrega-fatia-24.md`.
- **Próximo Passo:** Após aprovação no Gate 2, executar fechamento atômico (`openspec archive fatia-24-vistoria-ui-visual-e-anti-slop -y` + `[x]` em `openspec/roadmap.md` + `git commit`).
