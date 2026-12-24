---
name: vistoria-ui
description: Use quando o humano invocar /vistoria-ui ou /auditar-ui para vistoria visual, interativa, de copy, uniformidade, segurança de UI e anti-AI-slop página a página ao vivo no navegador (read-only). Não use para editar código diretamente, auditar backend AppSec (/auditar-seguranca) ou fazer prova pontual de 1 fatia no Gate 2.
disable-model-invocation: true
---

# Skill: Vistoria Visual, Interativa e Anti-AI-Slop (`vistoria-ui`)

Esta skill conduz auditorias completas de interface ao vivo em sistemas web/SaaS via `/vistoria-ui` ou `/auditar-ui`, percorrendo cada rota, aba, botão e modal para melhorar **design, segurança visível, uniformidade e clareza**, eliminando estética genérica (*AI slop*) e controles redundantes.

---

## 1. Quando Acionar e Regras Inegociáveis

- **Gatilhos:** comando manual `/vistoria-ui` ou `/auditar-ui`, ou solicitação humana de revisão visual/funcional completa antes de release ou após grandes mudanças de UI.
- **Congelamento Estrito de Código:** é **proibido** editar arquivos de código-fonte durante a vistoria. Primeiro audite, documente e entregue o plano; correções só ocorrem depois mediante aprovação humana pela via proporcional.
- **Ambiente Seguro & Regra Anti-Destrutivo:** execute exclusivamente em ambiente local ou de homologação com dados de teste. Aplique a regra **"Abrir sim, confirmar destrutivo não"**: abra todo modal, drawer ou menu de ação crítica (excluir, cancelar assinatura, cobrar, publicar) para inspecionar visual, texto e fechamento por `Escape`, teste validações com campos vazios/inválidos, mas **nunca confirme** mutações destrutivas irreversíveis.
- **Autenticação por Perfil:** utilize sessão logada manualmente pelo humano no navegador ou credenciais de teste locais lidas de `.env.local` (jamais grave senhas, tokens ou cookies nos relatórios).

---

## 2. Driver de Navegação Agnóstico (Padrão Universal)

Use o primeiro driver disponível no ambiente sem acoplar a skill a um único fornecedor (priorizando economia de tokens):
1. **Browser CLI token-efficient (`@playwright/cli` ou `agent-browser`)** em Chrome/Chromium local (~70–75% menos tokens);
2. **Subagente ou ferramenta nativa de navegador do harness** (quando disponível);
3. **Playwright MCP** (servidor MCP configurado sob demanda) ou, caso o ambiente impeça execução de navegador, declare o bloqueio com Honestidade Radical e emita roteiro guiado passo a passo para coleta assistida.

---

## 3. Estrutura da Pasta de Relatórios (Anti-Context-Rot)

Grave os achados incrementalmente no disco para que sessões longas possam ser pausadas, compactadas (`/compact`) e retomadas (`/retomar`) sem perda:

```text
docs/relatorios/vistoria-ui/AAAA-MM-DD/
├── 00-resumo-executivo.md      # Síntese transversal, placar e plano roteado (Fase 3)
├── 01-mapa-de-rotas.md         # Inventário com checklist [ ] / [x] por rota e perfil (Fase 1)
├── paginas/
│   └── NN-slug.md              # Parecer consolidado imediatamente após cada página (Fase 2)
└── prints/                     # Ignorado no Git via .gitignore (evidência visual local)
```

> **Critério de Captura de Prints:** salve em `prints/` **1 print desktop (`1280px+`)** e **1 print mobile (`320px`/`375px`)** por rota, além de **1 print por modal/drawer inspecionado** (não apenas os com defeito) e prints de estados com falha.

---

## 4. Fluxo em 3 Fases (Coleta Única + Painel de 3 Papéis)

### Fase 1 — Inventário de Rotas (`01-mapa-de-rotas.md`)
- Um subagente `research` (*read-only*, ou leitura direta em CLIs) mapeia rotas no código-fonte, abas internas, modais globais, perfis de acesso e consulta `docs/relatorios/decisoes-triagem.md` (se existir, para não repetir falsos positivos já julgados), cruzando com os menus visíveis no navegador.
- Gera `01-mapa-de-rotas.md` com checklist `[ ]` numerado (`01-login`, `02-dashboard`, etc.) e aguarda confirmação rápida de URL base e perfil inicial caso não tenham sido informados.

### Fase 2 — Vistoria Página a Página (Coleta Única → Painel Paralelo → Checkpoint)

Execute **sequencialmente uma página por vez** (para não corromper sessão autenticada nem estado compartilhado):

1. **Etapa 2.1 — Coleta Única no Navegador (1 passagem por rota):**
   - Inspecione a tela em desktop (`1280x800`+) e mobile (`320x640` / `375x812`).
   - Clique em cada botão não destrutivo, aba, menu, dropdown, drawer e modal (validando fechamento por `Escape`); teste envio vazio/inválido em formulários.
   - Capture todos os textos visíveis (labels, empty states, toasts, erros), eventos de console (`pageerror`/warnings), falhas de rede (`4xx`/`5xx`), arquivos de origem da rota e os prints da rota e de cada modal/drawer em `prints/`.
2. **Etapa 2.2 — Painel Paralelo de 3 Papéis Especialistas (`read-only`):**
   Submeta exatamente o **mesmo dossiê coletado** (prints + log de interações + código da rota + `docs/identidade-visual.md` + `docs/catalogo-reuso.md`) em paralelo aos 3 papéis abaixo (ou **modo enxuto / fallback sequencial** em telas estáticas triviais ou CLIs sem subagentes, aplicando as 3 lentes em sequência):
   - **Papel 1 — Diretor de Design & Anti-AI-Slop (`Distill`):** avalia fidelidade a `docs/identidade-visual.md` (paleta, tipografia, selo/logo imutável), hierarquia visual, densidade e poluição, clichês genéricos de IA (cards aninhados sem função, gradientes/glows gratuitos, badges decorativos, tipografia sem contraste de peso, **botões empilhados consumindo área útil** e **rótulos literais excessivos onde cabem ícones clássicos ou menu recolhível `...`**), uniformidade de espaçamento/primitivos e emite obrigatoriamente a lista **"O que cortar / simplificar (`Distill`)"**.
   - **Papel 2 — Auditor de QA Funcional, Paridade & Copy/UX:** verifica botões mortos ou sem função real, modais/abas quebrados, estados vazios/loading/erro ausentes, controles redundantes, falhas de console/rede, **violações de Anti-Downgrade/paridade** (dados já retornados pela API omitidos na tela/modal, leituras inline separadas ou *clipping*), **ausência de tooltips em botões icônicos/métricas não óbvias ou falta de botão discreto `?` em telas complexas**, textos vagos de IA e violações de linguagem humana (jargão técnico, `null`, `undefined`, `SNAKE_CASE`, `registro`, `payload`).
   - **Papel 3 — Auditor de Segurança de UI & Acessibilidade:** verifica dados sensíveis ou stack traces expostos na tela, ações destrutivas sem modal de confirmação, botões/rotas visíveis indevidamente para o perfil atual, validação client-side vs. borda, overflow horizontal (`320px+`), foco visível, `Escape` em modais e contraste.
3. **Etapa 2.3 — Fusão & Checkpoint Imediato:**
   - O Orquestrador deduplica achados repetidos, resolve tensões entre papéis (ex.: *Design quer simplificar aviso vs. Segurança exige confirmação explícita*), grava imediatamente `paginas/NN-slug.md`, gera **condicionalmente** o pacote de redesign via `node scripts/gerar-prompt-ui.mjs --saida .agents/prompts-ui/NN-slug.txt ...` (**apenas** para páginas com problemas relevantes ou nota baixa; páginas já excelentes não precisam gerar prompt) e marca `[x]` em `01-mapa-de-rotas.md` antes de avançar para a próxima rota.

### Fase 3 — Síntese Transversal (`00-resumo-executivo.md`)

Após fechar todas as páginas, dispare um subagente *read-only* (ou execute em modo síntese) lendo **apenas** `01-mapa-de-rotas.md` e `paginas/*.md` (sem recarregar prints):
1. **Inconsistências Entre Páginas:** divergências de nomenclatura, botões, tabelas, modais, espaçamento e padrões de erro/vazio entre rotas.
2. **Padrões Sistêmicos de AI Slop & Lista Mestra de Corte (`Distill`):** componentes-raiz que, corrigidos uma vez, limpam várias telas, mais lista consolidada de elementos sem função para remover.
3. **Placar Comparável (Antes × Depois):** tabela por página e média geral com **Qualidade & Clareza (`0–10`, maior é melhor)** e **Índice de AI Slop (`0–10`, menor é melhor)**, além da contagem por severidade (`Crítico`, `Alto`, `Médio`, `Baixo`).
4. **Plano de Correção Roteado (aguardando aprovação humana):** roteie cada achado conforme as 4 Vias de `.agents/skills/ciclo-especificacao/SKILL.md §1` (`Via 1b style`, `Via 1a /fix`, `Via 1.5 refactor` ou `Via 2` em `openspec/roadmap.md`).
5. **Próximo Passo Opcional na Esteira de Produto:** para diagnosticar lacunas de mercado, navegação, relatórios e dados ociosos reaproveitando este dossiê (rotas e prints), acione `/auditar-produto` (`auditoria-produto`); ou, para transformar os relatórios já gerados em lote de correções e próximas fatias, acione `/planejar-auditoria` (`planejar-auditoria`).

---

## 5. Formato Padrão de `paginas/NN-slug.md`

```markdown
# NN — Nome da Página (`/rota`)
- **Perfil testado:** ... | **Arquivos:** `src/...`
- **Placar:** Qualidade & Clareza `X/10` | Índice de AI Slop `Y/10`
- **Prints:** `../prints/NN-desktop.png`, `../prints/NN-mobile.png`

## Achados por Severidade
| Sev | Papel | Elemento / Local | Evidência | Proposta Objetiva |
|---|---|---|---|---|

## O que Cortar / Simplificar (Distill)
- ...

## Botões, Abas e Modais Testados
- [x] ...
```
