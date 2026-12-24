---
name: auditoria-ux-analytics
description: Use quando o humano invocar /auditar-ux para configurar sob demanda PostHog/Clarity com LGPD/CSP e conduzir auditoria UX cruzando dados reais de interação com o código (read-only, relatório em docs/relatorios/auditoria-ux/). Não use para vistoria visual sem telemetria (/vistoria-ui) nem para editar código durante a auditoria.
disable-model-invocation: true
---

# Skill: Auditoria de UX e Behavioral Analytics (Sob Demanda)

Esta skill orienta a integração opcional e leve de **heatmaps, gravações de sessão e auditoria de UX/CRO** em projetos Web/SaaS, sem adicionar peso, scripts ou servidores MCP por padrão quando o projeto não precisa.

> **CONGELAMENTO DURANTE A AUDITORIA:** Durante a coleta de sinais e análise de fricção, não edite código de produção. Primeiro persista o parecer estruturado com evidências em disco e aguarde aprovação humana antes de rotear correções.

---

## 1. Quando Acionar (e Quando Evitar)

- **Acione apenas quando:** o projeto possui interface Web/SaaS e o humano solicita medir uso real, investigar gargalos de conversão/usabilidade ou integrar PostHog/Microsoft Clarity (`/auditar-ux`).
- **Não adicione por padrão:** nunca injete scripts de analytics ou entradas no `.mcp.json` durante o scaffolding inicial (`Gate 0`) sem pedido explícito do humano.
- **Evite "predictive heatmaps" por visão computacional:** não simule mapas de calor via screenshots + LLM em pré-deploy (alto custo de tokens e baixa precisão). Prefira revisão heurística direta (contraste, CTA visível, estados vazios/erro) combinada com a regra `web-ui-pwa.md`.

---

## 2. Escolha da Ferramenta Gratuita

| Ferramenta | Melhor uso | Automação por Agente | Custo |
| :--- | :--- | :--- | :--- |
| **PostHog** *(Recomendado para agentes)* | Funis, eventos, feature flags, heatmaps e session replay | **Alta:** API REST madura e MCP Server configurável sob demanda | Free tier generoso (open-source / cloud) |
| **Microsoft Clarity** *(Recomendado para análise visual humana)* | Heatmaps de clique/rolagem e gravações de sessão com script leve | **Limitada:** foco em painel visual; cruzar via exportação/resumo | 100% gratuito, sem limite de tráfego |
| **Hotjar** | — | — | **Evitar por padrão** (free tier restrito frente aos dois acima) |

---

## 3. Checklist Obrigatório de Segurança, Privacidade e Performance

Antes de ativar qualquer script em `<head>` ou SDK no front-end:

1. **Mascaramento de PII (LGPD):** habilite `maskAllInputs` (e classes de ocultação em campos sensíveis, tokens, CPFs, e-mails e dados financeiros) antes de ligar gravações de sessão.
2. **Consentimento:** respeite o banner/preferência de cookies e só inicialize a captura após consentimento quando exigido pela política do produto.
3. **CSP (`Content-Security-Policy`):** libere estritamente os domínios da ferramenta escolhida; nunca afrouxe a política global com `unsafe-inline` ou wildcards amplos.
4. **Performance:** carregue de forma assíncrona (`async`/`defer` ou inicialização pós-hidratação) sem bloquear o First Contentful Paint.
5. **Orçamento de MCPs (Teto de 3 a 5):** só adicione o MCP do PostHog ao `.mcp.json` se o projeto permanecer dentro do teto de MCPs ativos. Caso contrário, consulte a API REST pontualmente via script/CLI com chave de leitura em `.env` (nunca commitada).

---

## 4. Fluxo de Auditoria de UX (Dados Reais × Código-Fonte)

1. **Coletar sinais de fricção:** consulte `docs/relatorios/decisoes-triagem.md` (se existir, para não repetir descartes já julgados) e colete via MCP/API do PostHog ou exportações do Clarity focando em:
   - *Rage clicks* (cliques repetidos sem resposta);
   - *Dead clicks* (cliques em elementos não interativos que parecem clicáveis);
   - Queda acentuada (*drop-off*) em etapas de formulário ou checkout;
   - CTAs principais ignorados ou abaixo da dobra (*below the fold*).
2. **Mapear para o código-fonte:** localize os componentes exatos (`src/`, `app/`, `components/`) ligados às rotas/seletores com maior fricção.
3. **Persistir relatório em disco:** grave o diagnóstico consolidado em `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md` (contendo sinais observados, rotas/componentes afetados, severidade e proposta de ajustes), habilitando ingestão direta por `/planejar-auditoria`.
4. **Propor melhorias proporcionalmente:** encaminhe os ajustes aprovados pela via adequada (`Via 1b` para copy/estilo puro, `Via 1a /fix` para correção pontual com teste, `Via 1.5` para refatoração estrutural em > 3 arquivos, `Via 2` para nova capacidade/fluxo ou consolidação em lote via `/planejar-auditoria`).
