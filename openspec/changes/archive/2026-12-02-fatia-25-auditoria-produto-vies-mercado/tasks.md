# Tarefas — Fatia 25 (`auditoria-produto`, `v4.11.0`)

## 1. Fase Vermelha (Test-First Obrigatório)

- [x] Criar `tests/auditoria-produto-skill.test.mjs` validando: frontmatter (`name: auditoria-produto`), `/auditar-produto`, congelamento, Fase 0 (persona, modelo de negócio, métrica-norte, maturidade MVP inicial vs. produto em escala, 2–5 concorrentes), reúso de `docs/relatorios/vistoria-ui/` (ou navegação leve), 4 papéis *read-only* + fallback, tabela `De → Para → Por quê`, separação Operacional vs. Configuracional vs. Analítico e clareza de Dia 1/mobile, Inventário de Dados em 3 Eixos (dados ociosos, ações sem rastro, cruzamentos derivados), plano de eventos/`/auditar-ux`, LGPD/autorização de banco, evidência obrigatória, Placar de Maturidade (`0–10`), resolução de tensões, teto de 10 propostas em 3 faixas (`Ouro Barato`, `Lacunas Críticas`, `Apostas V2`), 6 arquivos de saída, roteamento (`radar-oportunidades`, `/refinar`, `/fatiar`), regra `docs/relatorios/auditoria-produto/**/prints/` em `template/.gitignore` (preservando `vistoria-ui`), ponteiros em `vistoria-ui` e `explorar-produto`, índices, CI e sincronia `v4.11.0`/`D53`.
- [x] Executar `node --test tests/auditoria-produto-skill.test.mjs` e confirmar falha inicial (Vermelho).

## 2. Fase Verde

- [x] Criar `template/.agents/skills/auditoria-produto/SKILL.md` conforme `design.md`.
- [x] Atualizar `template/.gitignore` adicionando `docs/relatorios/auditoria-produto/**/prints/` (preservando `docs/relatorios/vistoria-ui/**/prints/`).
- [x] Adicionar ponteiros de encadeamento em `vistoria-ui/SKILL.md` e `explorar-produto/SKILL.md`.
- [x] Registrar em `template/AGENTS.md` (`<= 130` linhas no bloco gerenciado), `AGENTS.md` (raiz) e `template/README.md.jinja`.
- [x] Incluir `test -f /tmp/teste-governanca/.agents/skills/auditoria-produto/SKILL.md` no job Copier de `.github/workflows/ci.yml`.
- [x] Sincronizar `4.11.0` (`package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `README.md`, `CHANGELOG.md`, `00_INDICE_E_DECISOES.md` com `D53`).
- [x] Flexibilizar asserções literais `4.10.0`/`D52` em `tests/vistoria-ui-skill.test.mjs` (e demais regressões detectadas).

## 3. Verificação Final (Gate 2)

- [x] Executar `npm test`, `node template/scripts/verificar-governanca.mjs` e `npx --yes @fission-ai/openspec validate --all --no-interactive`.

## Roteiro de Validação Prática

1. `node --test tests/auditoria-produto-skill.test.mjs` 100% verde (4/4 pass).
2. `npm test` sem regressões (168/168 pass em 16 suítes).
3. Governança e OpenSpec com saída `0`; bloco gerenciado de `template/AGENTS.md` `<= 130` linhas; `template/.gitignore` protegendo prints de `auditoria-produto` e `vistoria-ui`.

## Notas de Sessão

- **Estado Atual:** Implementação e suíte de 168 testes 100% verdes; aguardando aprovação humana do Gate 2 em `entrega-fatia-25.md`.
- **Próximo Passo:** Após aprovação no Gate 2, executar fechamento atômico (`openspec archive fatia-25-auditoria-produto-vies-mercado -y` + `[x]` em `openspec/roadmap.md` + `git commit`), e abrir a `fatia-26` (Guia de Skills e Documentos + trava bidirecional por código).
