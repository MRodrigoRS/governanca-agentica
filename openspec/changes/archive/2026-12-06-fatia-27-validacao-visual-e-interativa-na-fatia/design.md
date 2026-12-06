# Desenho Técnico — Fatia 27: Validação Visual e Interativa Preventiva na Fatia (`v4.13.0`)

## Contratos, Dados e Schemas
- **Natureza da alteração:** Protocolo documental e normativo em fonte única (`template/`), mantendo compatibilidade total com `copier.yml` e com o teto de `<= 130` linhas do bloco gerenciado em `template/AGENTS.md`.
- **Arquivos de contrato atualizados:**
  1. `template/constitution.md`: Atualização do **Artigo 2 §7** (`web-ui`) e **Artigo 8 §6** (Gate 2) para exigir que a Prova de Runtime `web-ui` inclua inspeção visual real (desktop + mobile 320px/375px, anti-AI-slop) e exercício interativo dos controles alterados (botões, formulários, `Escape`, toasts e estados assíncronos), sem exigir auditoria completa de todo o app.
  2. `template/.agents/skills/ciclo-especificacao/SKILL.md`:
     - §1 (`Via 1a` e `Via 1b`): explicitar checagem visual/interativa pontual em `Via 1a /fix` com UI e manter isenção do Gate 1 em `Via 1b` (conferência visual rápida se houver navegador).
     - §2 (`design.md`): exigir **Intenção Visual** (hierarquia, tokens/componentes e anti-AI-slop) dentro de `## Interface e Estados Assíncronos` quando tocar UI.
     - §6 (Gate 2): detalhar a **Prova de Runtime Visual + Interativa** no escopo cirúrgico da fatia antes de emitir `entrega-fatia-XX.md`, com prioridade explícita de driver (1º Chrome/Chromium local via Playwright MCP ou Playwright CLI → 2º driver/subagente nativo de navegador do harness → 3º Honestidade Radical pedindo ao usuário para configurar o acesso ao navegador/MCP ou validar pelo roteiro guiado).
  3. `template/.agents/rules/web-ui-pwa.md.jinja`: Atualizar §8 para contemplar o contrato visual + interativo pré-Gate 2 e a prioridade de driver além do Smoke Test Playwright + Axe.
  4. `template/.agents/skills/revisar-fatia/SKILL.md`: Atualizar o item 9 do Inspetor Forense e a tabela do Duelo de Conformidade para verificar evidência de inspeção visual e interativa quando houver UI.
  5. `template/docs/guia-skills-e-documentos.md`: Refletir a trava visual/interativa preventiva no catálogo de `ciclo-especificacao` e `vistoria-ui`.

## Interface e Estados Assíncronos
- Não se aplica: esta fatia altera exclusivamente regras, skills e testes do protocolo `governanca-agentica` (perfil `cli-biblioteca`), sem interface gráfica própria.

## Regras de Negócio e Segurança
- **Anti-Diluição:** Manter o bloco gerenciado de `template/AGENTS.md` estritamente `<= 130` linhas, atualizando apenas o cabeçalho `v4.13.0` (a regra operacional detalhada reside em `constitution.md`, `ciclo-especificacao/SKILL.md` e `web-ui-pwa.md.jinja`).
- **Sincronia SemVer `v4.13.0` (`D55`):** Atualizar `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md` e `CHANGELOG.md`.
- **Compatibilidade de testes anteriores:** Flexibilizar as asserções literais `4.12.0` e `D54` em `tests/guia-skills-e-documentos.test.mjs` para aceitar `4.12+` (mantendo o padrão das fatias 24–26) e criar `tests/validacao-visual-na-fatia.test.mjs`.
- **Fontes consultadas:** Leitura física direta dos arquivos canônicos do repositório (`template/constitution.md`, `template/.agents/skills/ciclo-especificacao/SKILL.md`, `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/skills/revisar-fatia/SKILL.md`, `tests/guia-skills-e-documentos.test.mjs`).
