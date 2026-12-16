# Design Técnico: Fatia 41 — Contratos de Auditorias e Coerência Documental

## Contratos, Dados e Schemas

### 1. Contratos de Relatórios de Auditoria
- **`template/.agents/skills/auditoria-seguranca/SKILL.md`:**
  - Mantém o congelamento durante a varredura e os 27+ controles AppSec.
  - Em `## 2. Emissão do Relatório de Auditoria`, passa a gravar o diagnóstico oficial em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` (além do artefato efêmero de chat `auditoria-seguranca.md` em harnesses compatíveis, preservando retrocompatibilidade com testes existentes).
  - Em `## 3. Roteamento Proporcional`, adiciona a recomendação de usar `/planejar-auditoria` quando houver múltiplos achados a combinar com outras auditorias.
- **`template/.agents/skills/auditoria-ux-analytics/SKILL.md`:**
  - Adiciona banner explícito de `> **CONGELAMENTO DURANTE A AUDITORIA:**` (proibindo editar código de produção antes de emitir o parecer e receber aprovação humana).
  - Em `## 4. Fluxo de Auditoria de UX`, exige persistência do diagnóstico em `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md` e roteamento proporcional (`Via 1b`, `Via 1a /fix`, `Via 1.5`, `Via 2` ou consolidação via `/planejar-auditoria`).
- **`template/.agents/skills/planejar-auditoria/SKILL.md`:**
  - Mantém ingestão unificada em 2 camadas para as 4 pastas reais: `docs/relatorios/vistoria-ui/`, `docs/relatorios/auditoria-produto/`, `docs/relatorios/auditoria-seguranca/` e `docs/relatorios/auditoria-ux/`, lendo `00-resumo-executivo.md` como entrada padrão de todas elas (e `00-parecer-consolidado.md` apenas quando o humano apontar explicitamente `docs/relatorios/revisao-conhecimento/`).
- **`template/AGENTS.md`:**
  - Atualiza descrição de `/planejar-auditoria` para citar as 4 pastas (`vistoria-ui/`, `auditoria-produto/`, `auditoria-seguranca/`, `auditoria-ux/`).
  - Adiciona `/auditar-conhecimento` junto a `/revisar-conhecimento` na tabela de comandos.

### 2. Completude do Guia Vivo (`template/docs/guia-skills-e-documentos.md`)
- §1 Cola Rápida: incluir `/auditar-conhecimento` junto a `/revisar-conhecimento` e `/grill-me` (protocolo de alinhamento pré-plano).
- §3 Catálogo: atualizar `auditoria-seguranca`, `auditoria-ux-analytics` e `planejar-auditoria` com os caminhos persistentes `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` e `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md`.
- §4.1 (Núcleo, Infraestrutura e Regras): adicionar `README.md`, `lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`.
- §4.4 (Relatórios, Scripts e Artefatos): adicionar `docs/relatorios/auditoria-seguranca/`, `docs/relatorios/auditoria-ux/`, `scripts/verificar-governanca.mjs`, `scripts/validar-commit-msg.mjs`, `scripts/hook-agente.mjs` e `scripts/gerar-prompt-ui.mjs`.

### 3. Travas Automatizadas (`tests/template-docs.test.mjs` e `tests/contratos-auditorias-e-coerencia.test.mjs`)
- Em `tests/template-docs.test.mjs`: coletar também `template/.agents/skills/*/references/*.md` na lista `arquivosFonte` da checagem de ponteiros mortos.
- Em `tests/contratos-auditorias-e-coerencia.test.mjs`:
  - Validar persistência e congelamento em `auditoria-seguranca` e `auditoria-ux-analytics` + ingestão coerente em `planejar-auditoria`.
  - Extrair todos os comandos `/...` da tabela de `template/AGENTS.md` e provar que 100% constam em `template/docs/guia-skills-e-documentos.md`.
  - Provar presença de todos os arquivos de infraestrutura e scripts centrais na §4 do Guia.
  - Provar sincronia de contagens vivas: contagem real de pastas em `template/.agents/skills/` igual ao número declarado em `guia-skills-e-documentos.md` e `README.md`; última decisão `DXX` em `00_INDICE_E_DECISOES.md` sincronizada com `README.md` e seção §3 de `00_INDICE_E_DECISOES.md`.

## Interface e Estados Assíncronos

Não se aplica: fatia estritamente documental, contratual (skills/guia) e de suíte de testes automatizados (`node:test`), sem interface gráfica ou rotas web.

## Regras de Negócio e Segurança

- **Zero Dependências Externas:** testes escritos em Node.js ESM puro (`node:test`, `node:assert/strict`, `node:fs`, `node:path`).
- **Teto Anti-Diluição de `template/AGENTS.md`:** manter o bloco gerenciado estritamente `<= 130` linhas (auditado por `tests/guia-skills-e-documentos.test.mjs`).
- **Trava Bidirecional do Guia:** garantir que nenhum caminho adicionado em `guia-skills-e-documentos.md` dispare falso ponteiro morto em `tests/guia-skills-e-documentos.test.mjs`.
- **Fontes Consultadas:** parecer interno `docs/relatorios/auditoria-governanca/2026-12-16/00-parecer-evolucao.md` e `02-coerencia-e-skills.md`.
