# Design: Skill `preparar-prompt-ui` + Gerador Zero-Tokens (`fatia-35-gerador-prompt-ui-zero-tokens`)

## Contratos, Dados e Schemas
- **Skill dedicada:** `template/.agents/skills/preparar-prompt-ui/SKILL.md` (`/preparar-prompt-ui` e `/prompt-stitch`), em 4 passos:
  1. Localizar os arquivos reais da tela (rota, componentes filhos, CSS/tokens de `docs/catalogo-reuso.md`) sem editar código;
  2. Redigir instruções orientativas sob medida para aquela tela (objetivo, botões/campos/modais/estados que não podem sumir, anti-AI-slop, desktop + mobile);
  3. Executar `node scripts/gerar-prompt-ui.mjs --instrucao "..." <arquivos...>` gerando `.agents/prompt-ui.txt` sem despejar código no chat;
  4. Quando o usuário trouxer o redesign de volta, aplicar de baixo para cima (tokens/componentes → layout preservando handlers/schemas/testes).
- **CLI:** `node scripts/gerar-prompt-ui.mjs [--instrucao "..."] [--saida .agents/prompt-ui.txt] [--cwd <dir>] <arquivo1> [arquivo2 ...]`
- **Segurança:** bloqueia `.env*` e path traversal (`..`); falha com `exit 1` se faltar arquivo ou argumento.

## Interface e Estados Assíncronos
- Não se aplica interface web/PWA: skill Markdown + utilitário CLI Node.js ESM zero-dependências (`Reutilizar vs. Extrair Novo`: segue padrão de `template/scripts/painel-projeto.mjs`).

## Regras de Negócio e Segurança
- **Intocabilidade de fluxos existentes:** `vistoria-ui` e demais skills não são alteradas.
- **Fontes Consultadas:** Leitura física de `template/scripts/lib/classificar-arquivos.mjs`, `template/.gitignore`, `template/docs/guia-skills-e-documentos.md` e `template/AGENTS.md`.
