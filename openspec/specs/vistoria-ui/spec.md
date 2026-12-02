# vistoria-ui Specification

## Purpose

TBD - created by archiving change fatia-24-vistoria-ui-visual-e-anti-slop. Update Purpose after archive.

## Requirements

### Requirement: Coleta Única no Navegador e Painel Paralelo de 3 Papéis Especialistas
A skill universal `template/.agents/skills/vistoria-ui/SKILL.md` (`/vistoria-ui` e `/auditar-ui`) SHALL manter congelamento estrito de código durante a vistoria, operar de forma agnóstica quanto ao driver de navegador (subagente/ferramenta nativa → Playwright MCP → Playwright/CLI local) e executar uma coleta única sequencial por página seguida pela análise em paralelo de 3 papéis especialistas *read-only* (ou modo sequencial/enxuto equivalente em CLIs sem subagentes).

#### Scenario: Coleta única sequencial e análise paralela por papéis especializados
- **GIVEN** uma aplicação web em execução local ou em ambiente de homologação com rotas e modais ativos
- **WHEN** o agente executa `/vistoria-ui` ou `/auditar-ui` sobre uma página do inventário
- **THEN** o agente coleta uma única vez os prints seletivos, árvore/estado interativo, textos visíveis, eventos de console/rede e arquivos de origem sem alterar código de produção, e submete o mesmo dossiê em paralelo aos 3 papéis *read-only*: `Diretor de Design & Anti-AI-Slop (Distill)`, `Auditor de QA Funcional & Copy/UX` e `Auditor de Segurança de UI & Acessibilidade`.

### Requirement: Fluxo em 3 Fases com Checkpoint Incremental e Prints Ignorados no Git
O protocolo de `vistoria-ui` SHALL organizar os relatórios sob `docs/relatorios/vistoria-ui/AAAA-MM-DD/` em 3 fases com persistência imediata por página para prevenir *context rot*, mantendo capturas visuais fora do histórico Git via `template/.gitignore`.

#### Scenario: Registro incremental por página e blindagem de binários no Git
- **GIVEN** um sistema com múltiplas páginas, abas e modais mapeados em `01-mapa-de-rotas.md`
- **WHEN** a vistoria de uma página é concluída
- **THEN** o agente grava imediatamente `paginas/NN-slug.md` antes de avançar, marca `[x]` no mapa de rotas, armazena prints seletivos (desktop, mobile e apenas estados com defeito) em `prints/`, e `template/.gitignore` ignora `docs/relatorios/vistoria-ui/**/prints/`.

### Requirement: Segurança de Dados na Interação, Autenticação e Síntese Roteada
A skill `vistoria-ui` SHALL proteger dados reais durante os cliques interativos, suportar perfis autenticados de forma segura e consolidar uma síntese transversal priorizada com roteamento proporcional de correções.

#### Scenario: Regra anti-destrutivo e emissão da síntese executiva
- **GIVEN** botões destrutivos (excluir, cancelar assinatura, publicar cobrança) e múltiplos relatórios individuais em `paginas/*.md`
- **WHEN** o agente testa interações e conclui a Fase 3
- **THEN** o agente abre modais/drawers para inspecionar texto, contraste e fechamento por `Escape` sem confirmar ações destrutivas irreversíveis, suporta login prévio manual ou credenciais locais via `.env.local` nunca gravadas nos relatórios, e consolida `00-resumo-executivo.md` com nota de Design vs. AI Slop, lista de elementos para cortar (`Distill`), inconsistências entre telas e roteamento via `Via 1a /fix`, `Via 1b style`, `Via 1.5` ou `Via 2`.

### Requirement: Integridade Referencial Universal, CI Copier e Sincronia v4.10.0
A inclusão de `vistoria-ui` SHALL preservar a integridade referencial bidirecional do template Copier, o teto de legibilidade de `template/AGENTS.md` (`<= 130` linhas no bloco gerenciado), a verificação no CI e a sincronia SemVer `v4.10.0` (`D52`).

#### Scenario: Validação completa da matriz e do template gerado pelo Copier
- **GIVEN** a skill `vistoria-ui` registrada em `template/AGENTS.md`, `AGENTS.md`, `template/README.md.jinja` e `.github/workflows/ci.yml`
- **WHEN** são executados `npm test`, `node template/scripts/verificar-governanca.mjs` e `uvx copier copy`
- **THEN** toda a suíte passa sem órfãos nem ponteiros quebrados, os testes anteriores aceitam versões `4.10.0+` e o projeto gerado pelo Copier contém `.agents/skills/vistoria-ui/SKILL.md` e a regra correspondente em `.gitignore`.
