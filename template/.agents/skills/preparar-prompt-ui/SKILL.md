---
name: preparar-prompt-ui
description: Use quando o humano invocar /preparar-prompt-ui ou /prompt-stitch para localizar arquivos reais de uma tela e gerar .agents/prompts-ui/<slug>.txt via scripts/gerar-prompt-ui.mjs sem gastar tokens no chat. Não use para auditar páginas ao vivo (/vistoria-ui) nem para editar código da tela diretamente.
---
# Skill: Preparar Prompt de Redesign UI (`preparar-prompt-ui`)

Esta skill (`/preparar-prompt-ui` ou `/prompt-stitch`) prepara prompts fiéis e econômicos para ferramentas de design como o Google Stitch — **obrigando o agente a localizar os arquivos reais da tela, redigir as instruções certas daquela tela e empacotar o código sem reescrevê-lo no chat**.

---

## Passo 1 — Localizar os Arquivos Reais da Tela (Sem Editar Código)
1. Identifique todos os arquivos envolvidos na tela solicitada: arquivo da rota/página, componentes filhos específicos, `docs/identidade-visual.md` e arquivo de tokens/estilos (consultando `docs/catalogo-reuso.md`).
2. Leia apenas o suficiente para mapear: objetivo da página, textos visíveis, campos de formulário, botões/ações, modais e estados (`loading`, `empty`, `error`).

---

## Passo 2 — Redigir as Instruções Orientativas da Tela
Escreva uma instrução curta e objetiva sob medida para aquela tela contendo:
- **Objetivo e público da tela** em linguagem humana;
- **Elementos obrigatórios que NÃO podem sumir** (lista exata de botões, filtros, colunas, modais e estados);
- **Diretrizes visuais:** aderência fiel a `docs/identidade-visual.md` (paleta, tipografia, logo SVG imutável e regra de selo discreto/`white-label`), responsivo (`320px` mobile e `1280px+` desktop), hierarquia clara e *anti-AI-slop* (sem cards aninhados gratuitos nem gradientes/glows exagerados).

---

## Passo 3 — Empacotar com Zero Tokens de Saída (`gerar-prompt-ui.mjs`)
1. Execute o utilitário nativo salvando sempre em `.agents/prompts-ui/<slug>.txt` (ignorado no `.gitignore`):
   ```bash
   node scripts/gerar-prompt-ui.mjs --instrucao "<orientacao>" --saida .agents/prompts-ui/<slug>.txt <arquivo1> <arquivo2> ...
   ```
2. **Proibido** despejar o código-fonte completo no chat. Apenas informe o caminho gerado (`.agents/prompts-ui/<slug>.txt`) para o humano abrir e copiar (`Ctrl+A` → `Ctrl+C`).

---

## Passo 4 — Retorno Seguro (ZIP / Design System) e Propagação Uniforme (Em Branch Isolada)
Quando o humano trouxer o `.zip` (ou pasta/arquivos) gerado pelo Stitch em **`.agents/prompts-ui/retorno/`** (ou pelo chat):
1. **Descompactação & Leitura em 2 Camadas (Economia de Tokens):**
   - Se vier `.zip`, descompacte dentro de `.agents/prompts-ui/retorno/` (ignorado no `.gitignore`).
   - **Leia primeiro apenas o `*_design_system.md`** (quando presente) para extrair paleta, tipografia, superfícies e tokens sem carregar todos os HTMLs de uma vez.
   - Liste as subpastas geradas (desktop, mobile, estados como carregando/vazio/erro) e abra o `code.html` (e `screen.png`, se houver) **um por vez** conforme for migrando cada tela/estado.
2. **Branch Isolada de Segurança:** antes de alterar qualquer tela, recomende/crie uma branch dedicada (ex.: `git checkout -b ui/redesign-<escopo>`) para testar sem risco à `main`.
3. **De Baixo para Cima (`Via 1.5` na base):** traduza o `*_design_system.md` para os **tokens globais e componentes compartilhados em `docs/catalogo-reuso.md`** (`Button`, `Card`, `Input`, `Table`, `LayoutShell`).
4. **Alinhamento Uniforme das Telas Irmãs:** adapte o layout da tela-alvo e seus estados usando os `code.html` como referência visual (preservando *hooks*, schemas, handlers e testes) e proponha um lote ordenado `Via 1.5` para alinhar as demais telas do sistema, validando ao final com `npm test` e inspeção visual/interativa (`320px` e `1280px`).
