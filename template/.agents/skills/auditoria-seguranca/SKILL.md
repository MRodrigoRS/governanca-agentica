---
name: auditoria-seguranca
description: Use quando o humano invocar /auditar-seguranca para auditoria AppSec (29 controles, incluindo resiliência de borda) e linguagem humana na UI com 3 subagentes read-only e relatório persistente em docs/relatorios/auditoria-seguranca/. Não use para editar código diretamente durante a auditoria, vistoria visual no navegador (/vistoria-ui) nem depuração de bug específico (/debug).
disable-model-invocation: true
---

# Skill: Auditoria de Segurança de Aplicações (`auditoria-seguranca`)

Esta skill conduz auditorias **completas** (projetos maduros, legados/Brownfield ou pré-deploy) ou **sob medida** (módulo ou rota específica) acionáveis via `/auditar-seguranca`, somando os 29 controles de AppSec & Resiliência e a regra de **Linguagem Humana na UI** ao fluxo oficial da Governança v4. Antes de abrir a varredura, consulte `docs/relatorios/decisoes-triagem.md` (se existir) para não repetir falsos positivos já julgados.

> **CONGELAMENTO DURANTE A VARREDURA:** Nunca edite código de produção durante a auditoria. Primeiro produza o parecer estruturado com evidências e depois roteie as correções pela via de cerimônia proporcional.

---

## 1. Modos de Orquestração (Prevenção de Context Rot)

### Modo A — Auditoria Completa de Repositório ou Projeto Legado (3 Subagentes Paralelos)
Quando o alvo for o projeto inteiro ou mais de 5 arquivos, o Agente Principal atua como **Orquestrador** e dispara **3 subagentes `research` (somente leitura) em paralelo**, cada um retornando exclusivamente achados concretos com `arquivo:linha` e evidência do trecho:

1. **Subagente 1 — Frente Backend, Autorização e Fluxos Sensíveis:**
   - Autenticação sólida (OAuth2, JWT, sessões sem bypass) (#01) e proteção de banco/RLS (#03).
   - Hash de senhas com `Argon2id`/`bcrypt` + salt (#05) e validação estrita na borda com schemas declarativos Zod/Pydantic/Serde (#06).
   - **RBAC no servidor** em rotas administrativas (#09) e consultas parametrizadas contra SQL/NoSQL Injection (#10).
   - **IDOR / BOLA:** verificar se todas as leituras e mutações filtram pelo `usuarioId`/`tenantId` da sessão autenticada no servidor (nunca confiar apenas no `id` vindo da URL/body) (#26).
   - **Anti-Mass Assignment:** verificar se `req.body` ou `payload` é repassado cru para `.create()`/`.update()` do ORM sem *allowlist*.
   - **CSRF** em mutações via cookie (#16), expiração curta/uso único de tokens de recuperação de senha (15–60 min) (#17) e **Upload Seguro** (MIME real via *magic bytes*, tamanho máximo, fora da raiz executável) (#18).
   - **Pagamentos e Webhooks:** confirmar que preços/descontos são sempre recalculados no servidor e webhooks validam assinatura criptográfica (HMAC) + chave de idempotência (#19).
   - **Anti-SSRF:** confirmar bloqueio de IPs privados/loopback/metadata (`127.0.0.1`, `169.254.169.254`) em `fetch` para URLs externas.
   - **Trilha de Auditoria (*Audit Log*) e LGPD (#28):** em sistemas com dados pessoais, financeiros ou multi-tenant, confirmar registro de auditoria em ações críticas/administrativas (sem PII sensível em claro) e existência/previsão de fluxo LGPD de exclusão ou anonimização do titular.
   - **Resiliência & Performance de Borda (#29):** caçar endpoints de listagem sem paginação/limite máximo (vetor de DoS), chamadas `fetch`/HTTP externas sem `timeout` explícito, queries **N+1** dentro de loops e colunas de filtro/FK pesadas sem índice no schema.

2. **Subagente 2 — Frente Frontend, Sessão, Tráfego e Linguagem Humana:**
   - Ocultação de chaves no frontend e proibição estrita de credenciais privadas em prefixos públicos (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `REACT_APP_`, `PUBLIC_`) (#02, #10).
   - HTTPS obrigatório / HSTS (#04), **Rate Limiting** em login/recuperação/endpoints caros (#12), **CORS** restritivo (#13) e cabeçalhos HTTP (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) (#14).
   - **Defesa contra XSS** (`dangerouslySetInnerHTML`, `v-html`, `innerHTML` sem sanitização) (#07) e **Cookies de Sessão** com flags `HttpOnly`, `Secure` e `SameSite` (#15).
   - Desativação de `DEBUG` e stack traces em produção (#20).
   - **Zero Jargão Técnico na UI (Artigo 6.8):** verificar se textos visíveis ao usuário final (toasts, erros, estados vazios, modais, badges) expõem `payload`, `null`, `undefined`, `timeout`, `endpoint`, termos de banco (`registro`, `tabela`, `constraint`, `foreign key`), enums crus em `SNAKE_CASE` (`AGUARDANDO_PAGAMENTO`) ou `{error.message}` técnico cru.

3. **Subagente 3 — Frente Infraestrutura, Segredos, Git e Dependências:**
   - Logs estruturados (JSON) com `requestId` e monitoramento de eventos suspeitos sem vazar tokens/senhas/PII (#08).
   - Revisão de `.env*` vs `.gitignore` e consistência com `.env.example` (#11).
   - Auditoria rigorosa de CVEs em dependências sem `|| true` cego no CI (bloqueando `critical` e alertando `high`: `npm`/`pnpm`/`yarn`, `pip-audit`, `cargo audit`) (#21) e identificação de pacotes órfãos/não utilizados (#22).
   - Verificação de exposição pública (`.git`, `.bak`, `.sql`, logs) (#23), varredura de credenciais no histórico Git (#24) e indicação imediata de rotação/revogação para qualquer segredo comprometido (#25).

### Modo B — Auditoria Sob Medida / Escopo Focado (≤ 5 arquivos ou 1 módulo/rota)
Quando o humano pedir auditoria de um fluxo pontual (ex.: *"audite só o checkout"* ou um único módulo ≤ 5 arquivos), execute **1 único subagente *read-only*** aplicando os checklists aplicáveis acima com profundidade máxima naquele recorte. Em harnesses CLI sem subagentes, execute as 3 frentes em **fallback sequencial** com rigor equivalente.

---

## 2. Emissão e Persistência do Relatório de Auditoria

Consolide os achados dos subagentes sem alterar código de produção ainda:
- **Persistência obrigatória em disco:** grave o parecer consolidado em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` (permitindo ingestão direta posterior por `/planejar-auditoria`).
- **Em harnesses com artefatos nativos (ex.: Antigravity):** emita também o relatório no artefato `auditoria-seguranca.md` e limite a resposta no chat a ≤ 20 linhas com o link do artefato, o caminho salvo em disco e a proposta de roteamento.
- **Em harnesses CLI:** apresente resumo conciso com os achados críticos, o caminho salvo em disco e o roteamento sugerido.

Estrutura do Relatório:
1. **Resumo Executivo:** Nível de risco (`Crítico` / `Alto` / `Médio` / `Baixo`), controles verificados (`29/29`) e contagem de vulnerabilidades por severidade.
2. **Vulnerabilidades Encontradas:** `[Controle #XX - Nome] | Severidade | Arquivo:Linha | Risco | Mitigação Recomendada`.
3. **Controles Conformes (Já Seguros).**
4. **Ações Manuais de Infraestrutura e Chaves:** rotação/revogação de segredos, limpeza de histórico Git, regras no provedor/DNS.
5. **Plano de Correção Proporcional (Via 1a / Via 1.5 / Via 2).**

---

## 3. Roteamento Proporcional das Correções (Sem Burocracia Desnecessária)

Após aprovação humana do diagnóstico, roteie cada correção pela via mínima definida em `.agents/skills/ciclo-especificacao/SKILL.md §1`: **Via 1a (`/fix`)** para correções pontuais (≤ 3 arquivos com teste), **Via 1.5 (`chore`/`refactor`)** para bump de CVE ou refatoração estrutural (> 3 arquivos sem pacote inédito/schema), ou **Via 2 (Subfatia `fatia-XXa-blindagem-seguranca`)** quando exigir pacote inédito ou schema/migração.

> **Consolidação com outras auditorias:** Quando houver múltiplos achados ou interesse em cruzar segurança com achados de UI/produto/UX, acione `/planejar-auditoria` para absorver `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` em lote ordenado.
