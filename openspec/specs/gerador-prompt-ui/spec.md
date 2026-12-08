# gerador-prompt-ui Specification

## Purpose

TBD - created by archiving change fatia-35-gerador-prompt-ui-zero-tokens. Update Purpose after archive.

## Requirements

### Requirement: Skill Dedicada e Empacotamento Literal de Arquivos + Instrução Orientativa
A skill `template/.agents/skills/preparar-prompt-ui/SKILL.md` (`/preparar-prompt-ui` e `/prompt-stitch`) e o script `template/scripts/gerar-prompt-ui.mjs` SHALL obrigar o agente a localizar os arquivos reais da tela, redigir instruções orientativas específicas e empacotar tudo em `.agents/prompt-ui.txt` sem colar código no chat e bloqueando `.env*`.

#### Scenario: Skill dedicada e geração de pacote pronto para Stitch
- GIVEN um repositório com arquivos de UI e a skill `preparar-prompt-ui`
- WHEN `node scripts/gerar-prompt-ui.mjs --instrucao "Redesenhe" src/tela.tsx src/tokens.css` for executado
- THEN `.agents/prompt-ui.txt` SHALL conter a instrução orientativa e o conteúdo literal de ambos os arquivos; tentar incluir `.env` SHALL falhar com `exit 1`; e `preparar-prompt-ui/SKILL.md` SHALL instruir localizar arquivos, redigir orientações da tela e aplicar eventual retorno pelos tokens/componentes.
