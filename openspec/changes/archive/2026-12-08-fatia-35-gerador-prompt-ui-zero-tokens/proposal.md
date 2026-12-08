# Proposta: Skill Dedicada `preparar-prompt-ui` + Gerador Zero-Tokens (`fatia-35-gerador-prompt-ui-zero-tokens`)

## Por que
Quando o usuário quer redesenhar uma tela existente em ferramentas externas como Google Stitch, pedir para a IA "copiar" o código da tela no chat gasta muitos tokens e pode gerar omissões. Uma skill dedicada (`preparar-prompt-ui`) aliada a um utilitário CLI nativo (`gerar-prompt-ui.mjs`) obriga o agente a localizar os arquivos certos da tela, redigir instruções precisas preservando botões/estados e empacotar o código literal em `.agents/prompt-ui.txt` com **0 tokens de saída copiando código**, sem alterar o fluxo das demais skills.

## O que muda
- Criação da skill universal dedicada `template/.agents/skills/preparar-prompt-ui/SKILL.md` (`/preparar-prompt-ui` e `/prompt-stitch`).
- Criação de `template/scripts/gerar-prompt-ui.mjs` (≤ 150 linhas úteis, ESM zero-deps) e isenção em `classificar-arquivos.mjs`, com `.agents/prompt-ui.txt` ignorado em `template/.gitignore` e `.gitignore`.
- Atualização de `template/docs/guia-skills-e-documentos.md` (19 skills), `template/AGENTS.md`, `AGENTS.md` (raiz), `template/README.md.jinja`, `docs/arquitetura.md` (§5), `.github/workflows/ci.yml`, `lefthook.yml`, SemVer `v4.21.0` (`D63`) e suíte Test-First `tests/gerar-prompt-ui.test.mjs`.

## Fica de Fora
- Alterar o fluxo de `vistoria-ui` ou outras skills existentes.
- Dependências externas npm ou chamadas de rede/API do Google Stitch.
