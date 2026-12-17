# Runbook Operacional (Deploy, Rollback, Logs e Go-Live)

> **Papel:** Procedimentos reais e acionáveis para publicar, verificar, diagnosticar e reverter este sistema fora do `localhost`, evitando tentativa e erro entre sessões.
> **Orientação para Agentes:** Consulte este documento antes de mexer em infraestrutura, pipelines de deploy, variáveis de ambiente de produção ou migrações críticas. **Regra de Zero Segredos (Artigo 4):** nunca registre senhas, tokens ou chaves reais aqui — cite apenas nomes de variáveis (ex.: `$DATABASE_URL`).
> **Proteção Copier:** Este arquivo está listado em `_skip_if_exists` no `copier.yml` e é preservado integralmente em atualizações (`uvx copier update`).

---

## 1. Deploy e Publicação

- **Provedor / Ambiente de Produção:** *(Ex.: Coolify / Dokploy via SSH na VPS, Vercel, Fly.io, Railway)*
- **Branch e Gatilho de Release:** *(Ex.: push automático na `main` via GitHub Actions ou deploy manual CLI)*
- **Comando / Procedimento Manual de Deploy:**
  ```bash
  # Preencha o comando real do projeto (ex.: fly deploy / docker compose up -d --build)
  ```
- **Ambiente de Homologação (Staging):** *(URL e forma de publicação prévia, se aplicável)*

---

## 2. Verificação Pós-Deploy (*Smoke Check*)

Execute imediatamente após toda publicação em staging ou produção:
1. **Healthcheck e Prontidão da API / Aplicação (`/health` e `/ready`):**
   ```bash
   # Ex.: curl -fsS https://api.seudominio.com/health && curl -fsS https://api.seudominio.com/ready
   ```
2. **Fluxo Crítico Ponta a Ponta:** *(Ex.: login, consulta principal e geração de toast/resposta HTTP `200 OK`)*
3. **Sinais Vitais Iniciais:** *(Sem erros `5xx` nos primeiros 2 minutos de log; filas/workers conectados)*

---

## 3. Migrations e Rollback Seguro

- **Pré-Requisito Antes de Migração Estrutural:** *(Ex.: snapshot/backup obrigatório no provedor ou `pg_dump` antes de alterações destrutivas)*
- **Padrão *Expand-and-Contract* & Seeds Idempotentes:** Separe alterações destrutivas (`DROP`/`RENAME`/`NOT NULL` sem `DEFAULT`) em duas releases para zero-downtime e garanta seeds reexecutáveis (`upsert` / `ON CONFLICT`).
- **Comando Oficial de Migration em Produção:**
  ```bash
  # Ex.: npx prisma migrate deploy / uv run alembic upgrade head
  ```
- **Estratégia de Rollback de Código:** *(Ex.: reverter para a tag/release anterior no painel ou `git revert` + redeploy)*
- **Estratégia de Rollback / Recuperação de Banco:** *(Ex.: restaurar snapshot pré-deploy; não usar `migrate reset` em produção)*

---

## 4. Logs, Filas e Observabilidade

- **Consulta de Logs Estruturados e Correlação (`requestId`):**
  ```bash
  # Ex.: docker logs -f --tail 200 app-api | grep "<requestId>" / fly logs / vercel logs
  ```
- **Higiene de Logs:** Confirme formato JSON estruturado em produção com `requestId`, sem PII (CPF, e-mail sensível, tokens ou cookies) em claro.
- **Filas, Jobs e Webhooks:** *(Onde inspecionar jobs presos, dead-letter queues e falhas de entrega de webhook)*
- **Monitoramento de Erros / Métricas:** *(Painel de telemetria, Sentry/PostHog, alertas configurados)*

---

## 5. Checklist de Pré-Release (Go-Live)

- [ ] Novas variáveis de ambiente cadastradas no painel do provedor (sem segredos em `NEXT_PUBLIC_` / `VITE_` / `EXPO_PUBLIC_` — Artigos 4 e 7)
- [ ] Backup/snapshot validado e migrações revisadas segundo *expand-and-contract* (e seeds idempotentes)
- [ ] Auditoria de CVEs críticas aprovada no CI (zero vulnerabilidades `critical` pendentes)
- [ ] `CHANGELOG.md` atualizado, suíte de testes completa e `node scripts/verificar-governanca.mjs` aprovados
- [ ] *Smoke check* pós-deploy planejado para validar a versão publicada

---

## 6. Continuidade, Anti-Lock-In Operacional e Custos

> **Preenchimento Evolutivo:** Enquanto o projeto estiver apenas em desenvolvimento local/MVP, mantenha esta seção como guia leve. Preencha os dados reais obrigatoriamente na fatia de deploy / Go-Live.

- **Backup e Restauração Testada:** *(Frequência, retenção, comando real de restauração em banco/ambiente isolado — ex.: `pg_restore` — e data do último teste de restauração bem-sucedido)*
- **Plano de Saída de Fornecedores (*Exit Strategy*) e Propriedade dos Dados:** *(Formato aberto de exportação — SQL/`pg_dump`/CSV/JSON — dependências proprietárias conhecidas e passos mínimos para migrar banco, auth ou hospedagem sem perda de dados)*
- **Domínio, DNS e Certificados:** *(Registrador do domínio, provedor de DNS, conta proprietária e renovação automática de SSL/TLS)*
- **Custos, Quotas e Alertas de Limite:** *(Plano atual de cada serviço, teto mensal de gasto e onde estão configurados alertas de faturamento/consumo de API/banco)*

