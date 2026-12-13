# Design Técnico — `fatia-36-paridade-de-para-e-prova-visual-modais`

## Contratos, Dados e Schemas
- **Tipo de mudança:** Evolução documental/normativa do protocolo (`template/`) + atualização de `.gitignore` + suíte automatizada de contrato em `tests/paridade-de-para-e-prova-visual.test.mjs` + sincronia SemVer para `4.22.0` (`D64`).
- **Convenção de caminho para prints de entrega:** `docs/relatorios/entregas/<fatia>/prints/` (ex.: `docs/relatorios/entregas/fatia-04-servicos/prints/tela-desktop.png`, `modal-detalhes-mobile.png`), ignorada no Git por `docs/relatorios/entregas/**/prints/` em `template/.gitignore` (e `.gitignore` da raiz, se aplicável).
- **Zero alterações em `template/scripts/`:** Nenhuma trava rígida adicionada a `auditar-openspec.mjs` (decisão alinhada com o usuário para evitar falsos positivos em fatias sem legado).

## Interface e Estados Assíncronos
- **Reutilizar vs. Extrair Novo:** Não se aplica a componentes visuais React/HTML neste repositório matriz (`cli-biblioteca`), pois a mudança atua sobre a Constituição, regras modulares, skills e `.gitignore` distribuídos pelo Copier.
- **Alinhamento entre Constituição, Regra e Skill:**
  1. `template/constitution.md` (Artigo 2.7): explicitar captura e salvamento local de screenshots da tela e de **cada modal/drawer alterado** em `1280px+` e `320px` em `docs/relatorios/entregas/<fatia>/prints/` (ignorado no Git).
  2. `template/constitution.md` (Artigo 6.9): adicionar **Cláusula Anti-Downgrade** proibindo redução silenciosa de densidade informacional e separação de leituras inline conjuntas.
  3. `template/.agents/rules/web-ui-pwa.md.jinja` (§8 e §11): reforçar abertura e conferência visual de **todos os modais/drawers alterados** contra a tabela De-Para (incluindo *clipping*), salvando prints em `docs/relatorios/entregas/<fatia>/prints/`, e incluir a regra **Anti-Downgrade** em refatorações/migrações.
  4. `template/.agents/skills/ciclo-especificacao/SKILL.md` (§2 `design.md` e §6.4 Gate 2): exigir tabela `Legado → Novo` quando a fatia substituir/refatorar tela ou modal existente; remover a isenção implícita por E2E no §6.4, exigindo inspeção visual com prints salvos em `docs/relatorios/entregas/<fatia>/prints/` e listagem dos caminhos em `entrega-fatia-XX.md`.

## Regras de Negócio e Segurança
- **Privacidade e Git:** Prints em `docs/relatorios/entregas/**/prints/` ficam obrigatoriamente no `.gitignore` para evitar versionamento de binários `.png` no repositório e vazamento acidental de dados de sessão local.
- **Honestidade Radical:** Se o ambiente não possuir navegador/headless funcional, o agente declara a limitação explicitamente sem simular screenshots.
- **Fontes consultadas:** Leitura física direta de `template/constitution.md`, `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/skills/ciclo-especificacao/SKILL.md`, `template/.gitignore` e `template/docs/guia-skills-e-documentos.md`.
