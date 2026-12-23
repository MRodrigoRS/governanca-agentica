# Design Técnico — Fatia 53: Service Worker Opcional, SAST em Duas Camadas e Audit Log/LGPD

## Contratos, Dados e Schemas
- **Novo Módulo Puro ESM Zero-Deps:** `template/scripts/lib/sensor-sast-leve.mjs` (`<= 120` linhas úteis, respeitando Artigo 14):
  - `PADROES_SAST_LEVE`:
    - `eval(` (`/\beval\s*\(/`)
    - `new Function(` (`/\bnew\s+Function\s*\(/`)
    - `dangerouslySetInnerHTML` (`/\bdangerouslySetInnerHTML\b/`)
    - `v-html=` (`/\bv-html\s*=/`)
  - Válvula formal: `governanca:sast-justificado: <motivo >= 15 chars>` (regex `/governanca:sast-justificado:\s*(.{15,})/i`), seguindo exatamente o mesmo formato e transparência das válvulas `mock-banco-justificado` e `arquivo-extenso-justificado` no `verificar-governanca.mjs`.
  - Função pura exportada: `verificarSastLeve(cwd, listaArquivos, modoCi = false)` retornando `{ erros, valvulas }`.
  - Isenções: arquivos de teste (`ehArquivoDeTeste`), declarações `.d.ts`, `template/scripts/` e `scripts/` (evitando falsos positivos nos próprios scripts/testes da governança), e arquivos não-produção (`!ehArquivoDeProducao`).
- **Integração em `template/scripts/verificar-governanca.mjs`:** importar `verificarSastLeve`, agregar `erros` e `valvulas` no relatório unificado (mantendo `verificar-governanca.mjs <= 350` linhas úteis).
- **Novo Job SAST no `template/.github/workflows/ci.yml`:**
  - Job `sast` (`Análise Estática de Segurança (Semgrep SAST)`) rodando em `ubuntu-latest` em paralelo aos demais jobs:
  - Detecta se há código-fonte (`.ts`, `.tsx`, `.js`, `.jsx`, `.py`, `.go`, `.rs`, `.cs`) fora de `scripts/`/`node_modules`; se houver, instala `uv` e executa `uvx semgrep scan --config p/owasp-top-ten --severity ERROR --error --quiet` (gratuito em repos públicos e privados, sem exigir GHAS).
- **Ajustes Normativos:**
  - `template/.agents/rules/web-ui-pwa.md.jinja` (§2) e `catalogo-stacks.md` (linha 6): *service worker* opcional/sob demanda.
  - `template/constitution.md` (Artigo 7.6), `template/.agents/rules/backend-seguranca-dados.md.jinja` (§10), `template/.agents/skills/inicializar-stack/SKILL.md` (Passo 2) e `template/.agents/skills/auditoria-seguranca/SKILL.md` (controle `#28`): *Audit Log* + LGPD do titular proporcionais.
- **Sincronia SemVer `v4.39.0` (`D81`):** via `npm run versao -- 4.39.0`.

## Interface e Estados Assíncronos
Não se aplica (`cli-biblioteca`): esta fatia altera apenas sensores determinísticos CLI, workflow de CI e diretrizes/regras do template.

## Regras de Negócio e Segurança
- **Zero Dependências Externas nos Scripts:** `sensor-sast-leve.mjs` usa apenas `classificar-arquivos.mjs` e `git-diff-helper.mjs` (Node.js nativo).
- **Zero Falso Positivo na Matriz e em Testes:** testes unitários, `.d.ts` e `scripts/` são isentos; casos legítimos (ex.: HTML sanitizado com DOMPurify) dispõem da válvula formal `governanca:sast-justificado:` auditada no Gate 2.
- **Fontes Consultadas:** leitura física de `template/constitution.md`, `template/.github/workflows/ci.yml`, `template/scripts/lib/sensores-codigo.mjs`, `template/.agents/rules/web-ui-pwa.md.jinja`, `template/.agents/rules/backend-seguranca-dados.md.jinja`, `template/.agents/skills/inicializar-stack/SKILL.md`, `template/.agents/skills/inicializar-stack/references/catalogo-stacks.md` e `template/.agents/skills/auditoria-seguranca/SKILL.md`.
