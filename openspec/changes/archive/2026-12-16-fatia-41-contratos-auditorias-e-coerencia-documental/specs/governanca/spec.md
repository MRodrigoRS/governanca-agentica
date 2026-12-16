# Delta Spec: Contratos de Auditorias e Coerência Documental

## ADDED Requirements

### Requirement: Persistência padronizada de relatórios em `auditoria-seguranca` e `auditoria-ux-analytics`
As skills `template/.agents/skills/auditoria-seguranca/SKILL.md` e `template/.agents/skills/auditoria-ux-analytics/SKILL.md` SHALL exigir congelamento de código durante a varredura e persistir seus diagnósticos em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` e `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md`, fechando a ingestão ponta a ponta por `planejar-auditoria/SKILL.md`.

#### Scenario: `planejar-auditoria` encontra os 4 contratos produtores reais
- **GIVEN** as skills `vistoria-ui`, `auditoria-produto`, `auditoria-seguranca`, `auditoria-ux-analytics` e `planejar-auditoria`
- **WHEN** a suíte automatizada verifica os caminhos de relatório produzidos e consumidos
- **THEN** `auditoria-seguranca` e `auditoria-ux-analytics` declaram persistência em `docs/relatorios/auditoria-seguranca/` e `docs/relatorios/auditoria-ux/` com arquivo `00-resumo-executivo.md`
- **AND** `planejar-auditoria` referencia exatamente essas 4 fontes sem ponteiros órfãos.

### Requirement: Mapa completo (§4) e paridade de aliases `/` no Guia Vivo
O documento `template/docs/guia-skills-e-documentos.md` SHALL catalogar todos os arquivos centrais de infraestrutura e scripts distribuídos pelo Copier (`lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`, `README.md`, `scripts/verificar-governanca.mjs`, `scripts/validar-commit-msg.mjs`, `scripts/hook-agente.mjs`, `scripts/gerar-prompt-ui.mjs`), além das pastas de relatórios de segurança e UX, mantendo paridade integral de comandos `/` com `template/AGENTS.md`.

#### Scenario: Zero deriva de aliases `/` entre `template/AGENTS.md` e `guia-skills-e-documentos.md`
- **GIVEN** a tabela de comandos em `template/AGENTS.md` e o Guia Vivo `template/docs/guia-skills-e-documentos.md`
- **WHEN** o teste automatizado extrai todos os comandos `/...` da tabela de `template/AGENTS.md`
- **THEN** 100% dos comandos existem em `template/docs/guia-skills-e-documentos.md` (incluindo `/auditar-conhecimento` e `/grill-me`).

### Requirement: Varredura de referências em `skills/*/references/*.md` e trava de contagens vivas
A suíte de testes (`tests/template-docs.test.mjs` e `tests/contratos-auditorias-e-coerencia.test.mjs`) SHALL validar que nenhum caminho de governança dentro de `template/.agents/skills/*/references/*.md` aponte para arquivo inexistente em `template/`, e SHALL garantir que as contagens vivas de skills (19) e decisões (`D1`–`DXX`) em `guia-skills-e-documentos.md`, `README.md` e `00_INDICE_E_DECISOES.md` reflitam a realidade do repositório.

#### Scenario: Link quebrado em `references/*.md` ou contagem desatualizada falha `npm test`
- **GIVEN** os diretórios `template/.agents/skills/*/references/` e os índices da matriz
- **WHEN** `npm test` executa a verificação de integridade referencial e contagens vivas
- **THEN** todos os caminhos citados em `references/*.md` existem em `template/` e a quantidade de skills e última decisão `DXX` batem com o disco.
