# aba-skills-painel-vivo Specification

## Purpose

TBD - created by archiving change fatia-49-aba-skills-painel-vivo. Update Purpose after archive.

## Requirements

### Requirement: Descoberta e Classificação de Skills do Projeto
O módulo `template/scripts/lib/skills-projeto.mjs` DEVE descobrir automaticamente todas as skills válidas (`<dir>/SKILL.md`) em `.agents/skills/` e, quando existir (caso da matriz `governanca-agentica`), em `template/.agents/skills/`, classificando cada uma em `nativa`, `openspec` ou `externa` reutilizando `SKILLS_NATIVAS_GOVERNANCA` de `template/scripts/lib/sensores-maturidade.mjs`.

#### Scenario: Classifica skills nativas, OpenSpec e externas sem duplicar slugs
- GIVEN um repositório contendo skills em `.agents/skills/` (ex.: `openspec-propose`, `minha-skill-externa`, `ciclo-especificacao`) e eventualmente `template/.agents/skills/ciclo-especificacao`
- WHEN `listarSkillsProjeto(cwd)` for executado
- THEN `ciclo-especificacao` aparece apenas uma vez (priorizando `.agents/skills/`) com `grupo: 'nativa'`, `openspec-propose` com `grupo: 'openspec'` e `minha-skill-externa` com `grupo: 'externa'`, e o `resumo` reflete exatamente os totais por grupo.

#### Scenario: Parseia frontmatter YAML de forma leve e resiliente
- GIVEN uma skill com frontmatter contendo `name`, `description` (com ou sem aspas / bloco dobrado) e `disable-model-invocation: true`
- WHEN `listarSkillsProjeto(cwd)` for executado
- THEN os campos `nome`, `descricao` e `manual: true` são extraídos corretamente sem dependências externas npm.

### Requirement: Cruzamento com `skills-lock.json` e Alerta de Lockfile Ausente
Quando `skills-lock.json` existir na raiz do projeto, o coletor DEVE anexar `source`, `commit` e `computedHash` (quando presentes) às skills externas correspondentes e sinalizar `semLockfile: true` para qualquer skill externa sem registro no lockfile ou quando o lockfile não existir.

#### Scenario: Skill externa registrada em `skills-lock.json` exibe metadados e `semLockfile: false`
- GIVEN uma skill externa `supabase-postgres-best-practices` presente em `.agents/skills/` e listada em `skills-lock.json` com `source`, `commit` e `computedHash`
- WHEN `listarSkillsProjeto(cwd)` for executado
- THEN a skill retorna `lockfile` preenchido com esses campos, `semLockfile: false`, e `resumo.semLockfile` não a contabiliza.

#### Scenario: Skill externa sem entrada em `skills-lock.json` recebe alerta
- GIVEN uma skill externa `custom-skill` presente em `.agents/skills/` sem entrada em `skills-lock.json` (ou sem `skills-lock.json` na raiz)
- WHEN `listarSkillsProjeto(cwd)` for executado
- THEN a skill retorna `lockfile: null`, `semLockfile: true`, e `resumo.semLockfile` contabiliza essa skill.

### Requirement: Leitura Segura e Rotas Somente-Leitura no Painel Vivo
O servidor `painel-projeto.mjs` DEVE expor `GET /api/skills` e `GET /api/skill?nome=<slug>` em modo estritamente somente-leitura, rejeitando com HTTP 400 qualquer tentativa de path traversal, acesso a `.env*` ou slug fora da whitelist real.

#### Scenario: Rota `GET /api/skill` lê conteúdo válido e bloqueia path traversal
- GIVEN o servidor do Painel Vivo em execução sobre um repositório com a skill `ciclo-especificacao`
- WHEN um cliente requisitar `GET /api/skill?nome=ciclo-especificacao`
- THEN recebe HTTP 200 contendo `conteudo` do `SKILL.md` correspondente
- AND WHEN requisitar `GET /api/skill?nome=../../.env` ou `GET /api/skill?nome=inexistente`
- THEN recebe HTTP 400 com mensagem de erro sem expor conteúdo de disco.

### Requirement: 4ª Aba `Skills` na Interface do Painel Vivo
O HTML/JS do Painel Vivo DEVE exibir a 4ª aba `Skills` (`data-aba="skills"`) com KPIs rápidos, alerta visual de externas sem lockfile, filtro por grupo, busca por nome/descrição e abertura do `SKILL.md` na modal compartilhada `#modal-etapa` com botão *Copiar texto*.

#### Scenario: HTML renderizado contém aba `Skills` e carrega módulo cliente
- GIVEN a função `renderizarHtmlPainel()` executada
- THEN o HTML contém botão `data-aba="skills"`, referência ao carregamento de `/api/skills` e `/api/skill`, e integração com `#modal-etapa` / `definirTextoModal` sem exceder o teto de 350 linhas úteis em nenhum módulo.
