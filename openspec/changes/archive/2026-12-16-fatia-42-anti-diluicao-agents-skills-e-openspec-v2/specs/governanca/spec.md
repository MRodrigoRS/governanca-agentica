# Spec — Governança: Anti-Diluição, Progressive Disclosure, Frontmatter `agentskills.io` e OpenSpec v2

## ADDED Requirements

### Requirement: Meio-Termo Blindado na abertura (`template/AGENTS.md` + `template/constitution.md`)
O protocolo SHALL manter `@[constitution.md](constitution.md)` sempre carregado em `template/AGENTS.md` e os 14 Artigos ativos em `template/constitution.md`, reduzindo a diluição de contexto por corte de duplicação interna e micro-procedimentos redundantes.

#### Scenario: Abertura preserva vínculo constitucional com orçamento enxuto
- GIVEN os arquivos `template/AGENTS.md` e `template/constitution.md`
- WHEN a suíte automatizada audita a abertura da governança
- THEN `template/AGENTS.md` contém a referência `@[constitution.md](constitution.md)`, mantém o bloco gerenciado enxuto (`<= 85` linhas) e `template/constitution.md` preserva todos os 14 Artigos (`Artigo 1` a `Artigo 14`) com redução real de tamanho (`<= 24000` caracteres e `<= 145` linhas)

### Requirement: Progressive Disclosure (`references/`) e anti-duplicação nas skills longas
As 4 skills mais densas (`ciclo-especificacao`, `revisar-fatia`, `mesa-de-descoberta` e `atualizar-governanca`) SHALL isolar moldes e checklists longos em `references/*.md`, mantendo seus `SKILL.md` enxutos (`<= 95` linhas) e referenciando os arquivos de apoio via link relativo válido.

#### Scenario: Skills longas delegam moldes para `references/*.md` sem quebrar links
- GIVEN as pastas `template/.agents/skills/{ciclo-especificacao,revisar-fatia,mesa-de-descoberta,atualizar-governanca}`
- WHEN a suíte automatizada valida tamanho e integridade referencial
- THEN cada uma das 4 skills possui `SKILL.md` com no máximo `95` linhas, referencia ao menos 1 arquivo existente em `references/*.md`, e `tests/template-docs.test.mjs` valida todos os links internos sem ponteiros quebrados

### Requirement: Frontmatter `agentskills.io` nas 20 skills
Todas as 20 skills da matriz (19 em `template/.agents/skills/` e `.agents/skills/auditar-governanca/`) SHALL declarar `description` em modo imperativo com fronteira negativa explícita (`Use quando...` e `Não use...`), e as skills estritamente manuais SHALL declarar `disable-model-invocation: true`.

#### Scenario: Frontmatter das 20 skills segue o padrão `agentskills.io`
- GIVEN todos os 20 arquivos `SKILL.md` (19 em `template/.agents/skills/` e 1 em `.agents/skills/auditar-governanca/`)
- WHEN a suíte automatizada analisa o bloco YAML frontmatter de cada skill
- THEN todas possuem `description` iniciando com gatilho imperativo (`Use quando`) e cláusula de exclusão (`Não use`), e as skills estritamente manuais (`atualizar-governanca`, `auditoria-produto`, `auditoria-seguranca`, `auditoria-ux-analytics`, `explorar-produto`, `planejar-auditoria`, `revisar-conhecimento`, `revisar-fatia`, `vistoria-ui`, `auditar-governanca`) declaram `disable-model-invocation: true`

### Requirement: Alinhamento a OpenSpec v2 e Browser CLI token-efficient
O template SHALL referenciar comandos do OpenSpec v2 (`/openspec-*` e `openspec-verify-change`) em vez do legado `/opsx-*`, e priorizar Browser CLI (`@playwright/cli` / `agent-browser`) antes do Playwright MCP na Prova de Runtime e vistoria web.

#### Scenario: Zero referências legadas `/opsx-` e prioridade Browser CLI
- GIVEN os arquivos sob `template/`
- WHEN a suíte automatizada inspeciona `inicializar-stack/SKILL.md`, `ciclo-especificacao`, `vistoria-ui/SKILL.md` e `web-ui-pwa.md.jinja`
- THEN não existe nenhuma ocorrência de `/opsx-` no template, `inicializar-stack/SKILL.md` referencia `/openspec-*` e `openspec-verify-change`, e as diretrizes web priorizam `@playwright/cli` ou `agent-browser` antes de Playwright MCP
