# Proposta — Fatia 27: Validação Visual e Interativa Preventiva na Fatia (`v4.13.0`)

## Por que
Atualmente, a Prova de Runtime Pré-Gate 2 para `web-ui` (Artigo 2 §7 da `constitution.md` e `ciclo-especificacao/SKILL.md` §6) considera suficiente uma suíte E2E headless com `pageerror === 0` e HTTP 200, sem exigir que o agente inspecione visualmente a interface renderizada nem exercite todos os controles interativos da rota tocada. A skill `vistoria-ui` atua apenas de forma reativa (`/vistoria-ui` sob demanda), permitindo que entregas passem pelo Gate 2 com estética genérica (*AI slop*), desalinhamentos ou botões/modais mal acabados, acumulando dívida técnica até o teste humano.

## O que muda
1. **Intenção Visual no Gate 1 (`ciclo-especificacao/SKILL.md`):** Exige na seção `## Interface e Estados Assíncronos` de `design.md` (quando a fatia cria ou altera UI) um sub-bloco de **Intenção Visual** (hierarquia visual da tela, componentes/tokens de `docs/catalogo-reuso.md` e diretrizes anti-AI-slop).
2. **Prova de Runtime Visual + Interativa Pré-Gate 2 (`template/constitution.md`, `ciclo-especificacao/SKILL.md`, `template/.agents/rules/web-ui-pwa.md.jinja`):**
   - Passa a exigir, para fatias e correções `Via 1a /fix` que toquem UI, a **inspeção visual real** (desktop `1280px+` e mobile `320px/375px` via subagente `browser` ou screenshot do Playwright) **e** o **exercício interativo real** (botões, formulários com envio vazio/inválido, modais com `Escape`, toasts e estados assíncronos) exclusivamente nas rotas/componentes alterados pela fatia.
   - Mantém `vistoria-ui` completo (painel de 3 especialistas em todo o app) apenas sob demanda (`/vistoria-ui`), e mantém `Via 1b style` isenta do Gate 1.
   - Preserva a cláusula de **Honestidade Radical** caso o ambiente impeça execução de navegador/display.
3. **Paridade no Inspetor Forense e Sincronia do Protocolo:** Atualiza `revisar-fatia/SKILL.md` para auditar a evidência visual/interativa, atualiza `template/docs/guia-skills-e-documentos.md`, eleva a versão para `v4.13.0` (`D55`) e adiciona suíte Test-First em `tests/validacao-visual-na-fatia.test.mjs`.

## Fica de Fora
- Novos sensores regex/AST em `template/scripts/verificar-governanca.mjs`.
- Obrigar `vistoria-ui` completo (app inteiro com 3 subagentes) em cada fatia de desenvolvimento.
- Instalação automática de Playwright ou navegadores no `copier.yml`.
