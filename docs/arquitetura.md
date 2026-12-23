# Arquitetura do Sistema — Repositório Matriz (`governanca-agentica`)

> **Papel:** Documentação viva da arquitetura do protocolo **Governança v4.36.1**, seus fluxos de distribuição via Copier, módulos determinísticos em Node.js ESM e mapa físico real do repositório matriz.
> **Nota sobre Banco de Dados:** Este repositório (`cli-biblioteca`) não possui banco de dados nem tabelas persistentes; o estado vivo reside em arquivos versionados (`openspec/`, `CHANGELOG.md`, `00_INDICE_E_DECISOES.md`).

---

## 1. Visão Geral e Contexto de Negócio (C4 Nível 1 — Contexto)

```mermaid
flowchart TD
    subgraph Atores["Atores"]
        Humano["Engenheiro / Mantenedor"]
        Agente["Agente de IA (Antigravity, Claude Code, Codex, Cursor)"]
    end

    subgraph Sistema["Repositório Matriz (governanca-agentica)"]
        Matriz["Protocolo Universal + Template Copier + Motor Determinístico"]
    end

    subgraph Externos["Alvos e Integrações"]
        Copier["Copier CLI (uvx copier copy/update)"]
        Consumidor["Repositórios Consumidores"]
        Linear["Linear MCP (rr-diario-agents / P-RR-2)"]
        Actions["GitHub Actions CI"]
    end

    Humano -->|Define decisões e aprova Gates| Matriz
    Agente -->|Lê AGENTS.md e executa specs| Matriz
    Matriz -->|Distribui template/| Copier
    Copier -->|Injeta e atualiza v4.36.1| Consumidor
    Matriz -->|Sincroniza issues e Project Updates| Linear
    Matriz -->|Valida testes, --ci e Copier| Actions
```

---

## 2. Contêineres e Módulos Internos (C4 Nível 2 — Contêineres)

```mermaid
flowchart TD
    Raiz["Camada Auto-Governada na Raiz\n(AGENTS.md, .agents/, docs/, openspec/, lefthook.yml)"]
    Template["Template Distribuído\n(copier.yml + template/)"]
    Motor["Motor Determinístico ESM Zero-Deps\n(template/scripts/*.mjs + lib/)"]
    Suites["Suíte de Testes Nativos\n(tests/*.test.mjs via node --test)"]
    CI["Pipeline CI\n(.github/workflows/ci.yml)"]

    Raiz -->|Aplica hooks e specs na matriz| Motor
    Raiz -->|Copier lê _subdirectory| Template
    Template -->|Embute scripts nos consumidores| Motor
    Suites -->|Testa regras, hooks e classificação| Motor
    Suites -->|Audita integridade referencial| Template
    CI -->|Executa syntax-check, npm test, --ci e uvx copier| Suites
```

---

## 3. Modelo de Dados e Armazenamento de Decisões

Este repositório matriz é *stateless* e não opera banco relacional ou `erDiagram`. A persistência do estado arquitetural segue três estruturas em disco:
- **Especificações e Roadmap Vivo (`openspec/`):** Fonte de planejamento macro (`openspec/roadmap.md`), deltas ativos (`openspec/changes/`) e especificações consolidadas (`openspec/specs/`).
- **Registro Oficial de Decisões (`00_INDICE_E_DECISOES.md`):** Mantém as decisões `D1`–`D67` em formato consolidado, substituindo diretórios `docs/adr/` nesta matriz.
- **Estado Efêmero Local (`.agents/handoff.md`):** Arquivo gitignored utilizado opcionalmente entre sessões sem delta OpenSpec ativo.

---

## 4. Glossário de Domínio

| Termo | Significado Oficial na Matriz |
|---|---|
| **Matriz** | Este repositório (`governanca-agentica`), origem do template Copier e do motor determinístico. |
| **Consumidor** | Projeto alvo que recebe a governança via `uvx copier copy` a partir de `template/`. |
| **Padrão Universal Puro (D40)** | Estrutura agnóstica (`AGENTS.md` + `.agents/`) sem wrappers proprietários redundantes. |
| **Fatia / Rolling Wave** | Unidade incremental de entrega registrada em `openspec/roadmap.md` com especificação Just-in-Time em `openspec/changes/`. |
| **Via 1a / 1b / 1.5 / 2** | Graus proporcionais de cerimônia validados por `classificar-cerimonia.mjs` no estágio `commit-msg` e `--ci`. |
| **Catraca Anti-Monólito** | Bloqueio que impede scripts de produção de excederem 350 linhas úteis sem modularização em `lib/`. |
| **Tríade de Âncora** | Isolamento obrigatório no Linear MCP: Workspace (`rr-diario-agents`), Equipe (`RR`) e Projeto (`P-RR-2`). |

---

## 5. Mapa Físico de Módulos (Onde Cada Coisa Mora)

> **Objetivo:** Localizar módulos da matriz e suas suítes sem varreduras repetidas. Todo caminho entre crases nesta tabela é verificado pelo sensor anti-apodrecimento em `verificar-governanca.mjs`.

| Camada / Domínio | Caminho Real na Matriz | Responsabilidade Principal | Suíte / Validador Correspondente |
|---|---|---|---|
| **Auto-Governança na Raiz** | `AGENTS.md` | Entrada universal do agente na matriz (perfil biblioteca + comandos + ponteiros em fonte única) | `tests/autogovernanca-dogfooding.test.mjs` |
| **Lifecycle Hooks da Matriz** | `.agents/hooks.json` | Aciona proteções pré-ferramenta e injeção de sessão apontando para o script único do template | `tests/autogovernanca-dogfooding.test.mjs` |
| **Regras Modulares da Matriz** | `.agents/rules/` | Regras glob para evolução do template e protocolo Linear MCP com Tríade da matriz | `tests/autogovernanca-dogfooding.test.mjs` |
| **Pipeline Git e CI da Matriz** | `lefthook.yml` | Hooks locais (`pre-commit`, `commit-msg`, `pre-push`) executando testes e auditoria | `.github/workflows/ci.yml` |
| **Manifesto Copier** | `copier.yml` | Questionário, filtros Jinja, isolamento de template e proteção `_skip_if_exists` | `tests/template-docs.test.mjs` |
| **Constituição e Entrada do Template** | `template/constitution.md` | Lei Suprema e cláusulas pétreas compartilhadas pela matriz e pelos consumidores | `tests/desburocratizacao-sdd-v4.test.mjs` |
| **Instruções e Guias Distribuídos** | `template/AGENTS.md` | Ponto de entrada e índice universal injetado nos projetos consumidores | `tests/template-docs.test.mjs` |
| **Skills e Rules Distribuídas** | `template/.agents/skills/` | Fluxos operacionais agênticos (ciclo de fatias, revisão forense, onboarding, segurança, UX) | `tests/template-docs.test.mjs` |
| **Skill Exclusiva da Matriz** | `.agents/skills/auditar-governanca/` | Auto-desenvolvimento e auditoria do próprio protocolo (não copiada para `template/`) | `tests/auditar-governanca-matriz.test.mjs` |
| **Regras Condicionais do Template** | `template/.agents/rules/` | Módulos carregados por perfil/glob (`web-ui`, backend, jogos e Linear) | `tests/regras-modulares-e-docs-mercado.test.mjs` |
| **Auditor Determinístico** | `template/scripts/verificar-governanca.mjs` | Orquestração modular ≤ 350 linhas e agregador de violações/válvulas (`--staged` e `--ci`) | `tests/blindagem-motor-e-agregador.test.mjs` |
| **Helper Git Diff/CI** | `template/scripts/lib/git-diff-helper.mjs` | Abstração de diff/conteúdo local (`--staged`) e CI (`--ci` sobre HEAD~1 e HEAD) | `tests/blindagem-motor-e-agregador.test.mjs` |
| **Auditoria OpenSpec/Roadmap** | `template/scripts/lib/auditar-openspec.mjs` | Validação pura de roadmap v3/v4, deltas OpenSpec e trava de archive | `tests/verificar-governanca.test.mjs` |
| **Sensores de Código e Testes** | `template/scripts/lib/sensores-codigo.mjs` | Reatividade limpa, integridade de testes, variáveis de ambiente, anti-monólito e válvulas | `tests/blindagem-motor-e-agregador.test.mjs` |
| **Sensor SAST Leve** | `template/scripts/lib/sensor-sast-leve.mjs` | Bloqueio local zero-deps de `eval(`, `new Function(`, `dangerouslySetInnerHTML` e `v-html=` com válvula formal | `tests/pwa-sast-e-audit-log-lgpd.test.mjs` |
| **Sensores de Índices e Avisos** | `template/scripts/lib/sensores-indices.mjs` | Anti-apodrecimento de catálogo (tabelas/listas) e mapa físico (com filtro de ponteiro de disco), além de avisos operacionais | `tests/calibracao-empirica.test.mjs` |
| **Sensores de Maturidade** | `template/scripts/lib/sensores-maturidade.mjs` | Avisos determinísticos não-bloqueantes por escala (reúso, matriz e runbook) | `tests/hierarquia-e-maturidade.test.mjs` |
| **Classificador de Arquivos** | `template/scripts/lib/classificar-arquivos.mjs` | Classificação determinística de produção, testes, banco, manifestos e templates | `tests/desburocratizacao-sdd-v4.test.mjs` |
| **Classificador de Cerimônia** | `template/scripts/lib/classificar-cerimonia.mjs` | Enforcement das Vias 1a, 1b, 1.5 e 2 no estágio `commit-msg` e CI | `tests/validar-commit-msg.test.mjs` |
| **Executor Auxiliar Lefthook** | `template/scripts/lib/lefthook-runner.mjs` | Comandos e condições `skip` portáteis do `lefthook.yml` (Windows/POSIX) | `tests/piramide-testes-e-ci-poliglota.test.mjs` |
| **Auditor Matriz de Requisitos** | `template/scripts/lib/auditar-matriz-requisitos.mjs` | Auditoria *opt-in* de `template/openspec/matriz-requisitos.md.jinja` e resumo para `SessionStart` | `tests/auditar-matriz-requisitos.test.mjs` |
| **Auditor de Entregas Persistentes** | `template/scripts/lib/auditar-entregas.mjs` | Trava determinística que exige `docs/entregas/fatia-XX-*.md` ao arquivar fatias `Via 2` | `tests/documento-entregas.test.mjs` |
| **Validador de Commits** | `template/scripts/validar-commit-msg.mjs` | Hook `commit-msg` (Conventional Commits PT-BR + vínculo OpenSpec/CHANGELOG) | `tests/validar-commit-msg.test.mjs` |
| **Runtime de Hooks de Agente** | `template/scripts/hook-agente.mjs` | Orquestração `PreToolUse`, `PostToolUse` e `SessionStart` apoiada pelos guardas puros em `template/scripts/lib/hook-guards.mjs` | `tests/hook-agente.test.mjs` |
| **Docs Modelo do Template** | `template/docs/` | Modelos vivos copiados aos consumidores (arquitetura, reúso, particularidades, runbook, aprendizados, entregas) | `tests/template-docs.test.mjs` |
| **Auto-Specs e Roadmap da Matriz** | `openspec/` | Rolling Wave em `openspec/roadmap.md`, specs consolidadas e deltas da própria governança | `openspec/roadmap.md` |
| **Decisões Históricas da Matriz** | `00_INDICE_E_DECISOES.md` | Registro canônico de decisões (`D1`–`D78`), sem pasta separada de ADRs na matriz | `tests/` |
| **Leitor de Preferências do Mantenedor** | `template/scripts/lib/preferencias-mantenedor.mjs` | Analisa `docs/preferencias.md` (teto ≤ 50 linhas úteis) para `SessionStart` e Painel Vivo | `tests/preferencias-mantenedor.test.mjs` |
| **Leitor Seguro de Documentos & Prints** | `template/scripts/lib/documentos-projeto.mjs` | Whitelist fechada de arquivos Markdown e prints de relatórios + aba `template/scripts/lib/painel-script-docs.mjs` | `tests/painel-documentos-e-paginacao.test.mjs` |
| **Painel Web Local (Governança & Git)** | `template/scripts/painel-projeto.mjs` | Servidor HTTP/HTTPS efêmero local (com `template/scripts/lib/certificado-local.mjs` para Wi-Fi/LAN), CLI `--json` e atalho Windows `abrir-painel.bat` | `tests/painel-projeto.test.mjs` |
| **Coletores & UI Modular do Painel** | `template/scripts/lib/metricas-git.mjs` | Métricas Git/trade/autor, coletor vivo `template/scripts/lib/metricas-governanca.mjs`, coletor de skills `template/scripts/lib/skills-projeto.mjs`, extrator de grafo `template/scripts/lib/grafo-sistema.mjs` e UI modular (`template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-estilos.mjs`, `template/scripts/lib/painel-estilos-grafo.mjs`, `template/scripts/lib/painel-script.mjs`, `template/scripts/lib/painel-script-git.mjs`, `template/scripts/lib/painel-script-segredos.mjs`, `template/scripts/lib/painel-script-skills.mjs`, `template/scripts/lib/painel-script-grafo.mjs`, `template/scripts/lib/painel-script-diagramas.mjs`) | `tests/painel-metricas-git-trade.test.mjs`, `tests/painel-aba-skills.test.mjs`, `tests/painel-grafo-e-diagramas.test.mjs` |
| **Scanner Cruzado de Segredos (.env)** | `template/scripts/lib/varrer-segredos-env.mjs` | Cruza valores sensíveis de `.env*` locais contra arquivos rastreados/staged via `template/scripts/varrer-segredos.mjs`, `template/scripts/verificar-governanca.mjs` e Painel Vivo | `tests/varrer-segredos-env.test.mjs` |
| **Gerador de Prompt UI Zero-Tokens** | `template/scripts/gerar-prompt-ui.mjs` | Empacota instruções + código literal de arquivos em `.agents/prompts-ui/<slug>.txt` | `tests/gerar-prompt-ui.test.mjs` |
| **Verificador de Atualização da Governança** | `template/scripts/lib/verificar-atualizacao.mjs` | Checa novas tags da matriz via `git ls-remote` com cache de 24h em `.git/` para `post-commit` e `SessionStart` | `tests/notificacao-atualizacao.test.mjs` |
| **Executor Compacto (Testes & OpenSpec)** | `template/scripts/executar-compacto.mjs` | Suprime ruído e warnings no verde preservando 100% dos logs quando houver falha | `tests/executar-compacto.test.mjs` |
| **Sincronizador SemVer da Matriz** | `scripts/sincronizar-versao.mjs` | Script exclusivo da matriz (fora de `template/`) que sincroniza atomicamente os 9 ponteiros SemVer (`--dry-run` / `--check`) | `tests/sincronizar-versao.test.mjs` |
