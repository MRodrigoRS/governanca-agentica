# Referência — Estrutura do Relatório Factual do Inspetor Forense (`revisar-fatia`)

> Passe este roteiro ao Subagente Inspetor Forense (*read-only*, instrução estritamente cega sem ler `openspec/changes/` nem `openspec/roadmap.md`). Os controles detalhados por camada residem em `.agents/rules/backend-seguranca-dados.md` e `.agents/rules/web-ui-pwa.md`.

```markdown
### 🕵️ Relatório Factual do Código (Inspeção Forense Cega)

1. **Arquivos Tocados:**
   - Lista exata dos arquivos criados e modificados no `git diff` staged.
2. **Entidades, Banco, Migrações e Contratos Tipados:**
   - Tabelas, colunas, enums e schemas de validação criados (nomes literais).
   - Migrações seguem *expand-and-contract* (sem `DROP`/`RENAME`/`NOT NULL` sem `DEFAULT` em passo único) e adotam seeds idempotentes (`upsert`/`ON CONFLICT`)?
   - Contratos tipados compartilham fonte única (sem DTOs duplicados à mão nem `res.json() as ...` cego em APIs externas/mutações críticas)?
3. **Regras de Negócio, Segurança (AppSec) e Classificação (`style`/`refactor`):**
   - Validações reais implementadas no código.
   - Conformidade AppSec (`.agents/rules/backend-seguranca-dados.md`): filtro `usuarioId`/`tenantId` (**IDOR / BOLA**), RBAC server-side, **Anti-Mass Assignment** com *allowlist* (sem repassar `req.body` cru ao ORM), recálculo de preços/assinatura HMAC + idempotência em webhooks, `Argon2id`/`bcrypt`, cookies `HttpOnly`/`Secure`/`SameSite`, *magic bytes* em uploads, zero SQL raw interpolado, XSS (`dangerouslySetInnerHTML`/`v-html`/`innerHTML`), SSRF (`127.0.0.1`/`169.254.169.254`) ou segredo em `NEXT_PUBLIC_`/`VITE_`/`EXPO_PUBLIC_`.
   - **Resiliência & Performance de Borda:** ausência de queries **N+1** em loops, paginação/limite obrigatório em endpoints de listagem, `timeout` explícito em chamadas `fetch`/HTTP externas e índices em FKs/filtros críticos.
   - Se `style`: zero alteração em handlers, branches condicionais ou lógica funcional. Se `refactor`: preserva contratos públicos e comportamento observável.
4. **Tratamento de Erros, Exceções e Observabilidade:**
   - Códigos HTTP/mensagens retornados; ausência de `catch` vazio, stack traces ou erros brutos do ORM (`Unique constraint`) vazando ao cliente.
   - Logs estruturados sem PII/segredos, `requestId` e `/health` (e `/ready` se aplicável).
5. **Interface, Estados Visuais e Linguagem Humana (se aplicável):**
   - Rotas/componentes visuais criados e conformidade com `.agents/rules/web-ui-pwa.md`: **Zero Jargão Técnico na UI** (`payload`, `null`, `undefined`, `timeout`, `endpoint`, `registro`, `tabela`, `constraint`, `SNAKE_CASE`, `{error.message}`), 4 estados (`loading`, `empty`, `error`, `success`), Toasts em mutações, Modais de Confirmação em ações destrutivas, zero `location.reload`, mobile-first e PWA.
6. **Qualidade dos Testes, Anti-Mock de Banco, Mutação Mental e Saúde Estrutural:**
   - **Asserções Reais vs. Teatro:** testes validam comportamento real (sem `toBeDefined()` oco ou mocks testando o próprio mock)?
   - **Testing Trophy & Anti-Mock de Banco Próprio:** integração usa SQLite in-memory/PGlite/banco real (sem `vi.mock`/`vi.spyOn(prisma|db...)`/`@patch('app.db.session')`)? Se houver `governanca:mock-banco-justificado`, o motivo (>= 15 chars) é legítimo?
   - **Prova de Mutação Mental:** ao inverter operador crítico (`>=`, `&&`, `!==`) ou comentar guarda, qual teste exato do diff quebraria?
   - **Saúde Estrutural (CRAP & DRY):** funções com > 5 ramificações aninhadas sem testes proporcionais ou lógica duplicada?
7. **Lacunas, Mocks e Pendências Factualmente Observadas:**
   - Hardcoded mocks, funções vazias, retornos simulados ou `TODO`/`FIXME` deixados no diff.
8. **Reúso, Tokens e Teto Anti-Monólito (Artigo 14):**
   - Primitivos/transições/prefabs recriados inline quando já existem em `docs/catalogo-reuso.md`?
   - Arquivos > 350 linhas úteis ou quebra da catraca legada? Se houver `governanca:arquivo-extenso-justificado`, a justificativa é consistente?
9. **Prova de Runtime Visual + Interativa Pré-Gate 2 e Honestidade Radical (Artigos 2 e 8):**
   - Evidência verificável de execução real em runtime — e em `web-ui`, inspeção visual (desktop + mobile `320px`, anti-AI-slop) e exercício interativo (ou limitação ambiental declarada honestamente).
```
