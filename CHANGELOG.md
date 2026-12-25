# Changelog — Governança Agêntica (v4.39.6)

Todas as alterações notáveis neste protocolo de governança são documentadas neste arquivo.
O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/) e adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [4.39.6] - 2026-12-25

### Alterado
- **Fortalecimento de `/auditar-reuso` para consolidação e enxugamento de código (`Via 1.5`):** ampliada [reuso-e-modularizacao/SKILL.md](template/.agents/skills/reuso-e-modularizacao/SKILL.md) com 5 frentes de varredura (estilos desalinhados fora dos tokens, convergência de telas artesanais para o componente mais robusto, duplicação de lógica/hooks/serviços/helpers, código morto/órfão com redução líquida de linhas e monólitos `> 350` linhas), delegação a subagente *read-only*, leitura de `docs/relatorios/decisoes-triagem.md` e persistência em `docs/relatorios/auditoria-reuso/<AAAA-MM-DD>/00-resumo-executivo.md`; integrada na esteira de [planejar-auditoria/SKILL.md](template/.agents/skills/planejar-auditoria/SKILL.md), [template/AGENTS.md](template/AGENTS.md) e [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md), coberto em [contratos-auditorias-e-coerencia.test.mjs](tests/contratos-auditorias-e-coerencia.test.mjs).

---

## [4.39.5] - 2026-12-24

### Alterado
- **Telemetria leve de uso e custos por tenant no Painel Super ADM (`Via 1.5`):** adicionada orientação opcional na §11 de [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) padronizando contagem por `organizacao_id`, soma de `tamanhoBytes` no upload/exclusão e tabela agregada por período (`UPSERT`) para recursos pagos (proibindo gravar 1 linha por requisição HTTP no banco relacional), coberto em [pwa-sast-e-audit-log-lgpd.test.mjs](tests/pwa-sast-e-audit-log-lgpd.test.mjs).
- **Auditoria de escopo, `globs` e coerência documental (`Via 1.5`):** adicionada ponte de UI na §9 de [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) para a tabela administrativa `Campo | Antes | Depois` (§10) e o banner fixo de sessão assistida (*impersonation*, §11); ampliados os `globs` de [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) (`services/`, `repositories/`, `actions/`, `middlewares/`, `workers/`, `jobs/`); alinhados [constitution.md](template/constitution.md) (Gate 2 sem `/fatiar` automático), [AGENTS.md](template/AGENTS.md) e [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (`29 controles`, `/preferencia`, `decisoes-triagem.md`, `varrer-segredos.mjs`), [identidade-visual.md](template/docs/identidade-visual.md) (`Ouro Imperial`) e [catalogo-reuso.md](template/docs/catalogo-reuso.md) (`150ms, 260ms, 480ms`); adicionada §4 (Checklist Anti-Contradição) em [matriz-governanca.md](.agents/rules/matriz-governanca.md) e trava automatizada de paridade (comandos `/`, scripts nativos e contagem de controles) em [guia-skills-e-documentos.test.mjs](tests/guia-skills-e-documentos.test.mjs).

---

## [4.39.4] - 2026-12-24

### Alterado
- **Trilha Genérica Consultável de Alterações Persistentes (Anti-*Audit-Rot*, `Via 1.5`):** refinada a §10 de [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) e o Passo 2 de [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) para padronizar captura centralizada na mesma transação ACID com diff estruturado `antes`/`depois`, **denylist** central de chaves sensíveis, índice `(entidade, entidadeId, criadoEm)` e exibição universal com cabeçalhos gerais (`Campo | Antes | Depois`) sem frases *hardcoded* por entidade, coberto em [pwa-sast-e-audit-log-lgpd.test.mjs](tests/pwa-sast-e-audit-log-lgpd.test.mjs).
- **Painel Geral Super ADM (Plataforma vs. Tenant, `Via 1.5`):** adicionada a §11 em [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) e o invariante condicional no Gate 0 em [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) separando `SUPER_ADMIN` de `ADMIN` de tenant, exigindo bootstrap seguro via seed/CLI/env, consulta à trilha global e *impersonation* auditada com banner visível, coberto em [pwa-sast-e-audit-log-lgpd.test.mjs](tests/pwa-sast-e-audit-log-lgpd.test.mjs).

---

## [4.39.3] - 2026-12-24

### Alterado
- **Fechamento de brechas nas skills de auditoria e evolução (`Via 1.5`):**
  - Adicionado fallback explícito de pesquisa web pelo agente principal (quando o subagente *read-only* rodar sem rede) em [auditar-governanca](.agents/skills/auditar-governanca/SKILL.md), [explorar-produto](template/.agents/skills/explorar-produto/SKILL.md), [auditoria-produto](template/.agents/skills/auditoria-produto/SKILL.md) e [revisar-conhecimento](template/.agents/skills/revisar-conhecimento/SKILL.md).
  - Adicionada memória de triagem (`docs/relatorios/decisoes-triagem.md`) gravada em [planejar-auditoria](template/.agents/skills/planejar-auditoria/SKILL.md) e consultada em [auditoria-produto](template/.agents/skills/auditoria-produto/SKILL.md), [auditoria-seguranca](template/.agents/skills/auditoria-seguranca/SKILL.md), [auditoria-ux-analytics](template/.agents/skills/auditoria-ux-analytics/SKILL.md) e [vistoria-ui](template/.agents/skills/vistoria-ui/SKILL.md) para não ressuscitar falsos positivos já julgados.
  - Adicionado controle `#29` de **Resiliência & Performance de Borda** (N+1, paginação/limite, `timeout` em `fetch` externo e índices) em [auditoria-seguranca](template/.agents/skills/auditoria-seguranca/SKILL.md) (atualizando `27+` → `29` controles) e em [roteiro-inspetor-forense.md](template/.agents/skills/revisar-fatia/references/roteiro-inspetor-forense.md).
  - Incluída telemetria empírica de atrito (frequência de válvulas `governanca:*-justificado`, arquivos próximos do teto de 350 linhas e tempo de `npm test`) no Subagente 3 de [auditar-governanca](.agents/skills/auditar-governanca/SKILL.md), coberto em [contratos-auditorias-e-coerencia.test.mjs](tests/contratos-auditorias-e-coerencia.test.mjs).
  - Removido o disparo automático de `/fatiar` (`planejar-proxima-fatia`) ao final do Gate 2 em [planejar-proxima-fatia](template/.agents/skills/planejar-proxima-fatia/SKILL.md) e [ciclo-especificacao](template/.agents/skills/ciclo-especificacao/SKILL.md), passando a oferecer em 1 linha sem gastar cota de modelo `pro` no fim da sessão (mantendo disparo automático sob demanda ao rodar `/proxima-fatia` com fila vazia).

---

## [4.39.2] - 2026-12-24

### Alterado
- **Aquecimento do amarelo canônico `RR Vector` para Ouro Imperial (`#FFB300`) (`Via 1.5`):** atualizados os tokens de marca em [identidade-visual.md](template/docs/identidade-visual.md) (Dark `#FFB300`/`#FFC933`/`#C27803`, Light `#D98E00`/`#B87400`/`#8F5700`), [painel-estilos.mjs](template/scripts/lib/painel-estilos.mjs) e [identidade-visual/spec.md](openspec/specs/identidade-visual/spec.md), coberto em [identidade-visual-rr-vector.test.mjs](tests/identidade-visual-rr-vector.test.mjs).

---

## [4.39.1] - 2026-12-23

### Alterado
- **Paleta oficial `RR Vector` e selo discreto no Painel Vivo (`Via 1.5`):** atualizados [painel-estilos.mjs](template/scripts/lib/painel-estilos.mjs), [painel-estilos-grafo.mjs](template/scripts/lib/painel-estilos-grafo.mjs) e [painel-html.mjs](template/scripts/lib/painel-html.mjs) para a assinatura **Preto Obsidiana (`#08080A`/`#101014`/`#17171D`) + Amarelo Soberano (`#FACC15`)** e menção ultra-discreta `RR Vector` (`viewBox="0 0 118 64"`, opacidade `42%` → `95%`) no rodapé, coberto em [identidade-visual-rr-vector.test.mjs](tests/identidade-visual-rr-vector.test.mjs).

---

## [4.39.0] - 2026-12-23

### Adicionado
- **Service Worker Opcional, Defesa SAST em Duas Camadas e Trilha de Auditoria/LGPD (`fatia-53-pwa-opcional-sast-ci-e-audit-log-lgpd`, D81):**
  - Criado sensor local ESM zero-dependências [sensor-sast-leve.mjs](template/scripts/lib/sensor-sast-leve.mjs) integrado a [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) bloqueando `eval(`, `new Function(`, `dangerouslySetInnerHTML` e `v-html=` em código de produção (ignorando testes, `.d.ts` e `scripts/`) com válvula formal `governanca:sast-justificado: <motivo >= 15 chars>`.
  - Adicionado job paralelo `sast` com Semgrep (`p/owasp-top-ten --severity ERROR --error`) no CI dos projetos consumidores ([template/.github/workflows/ci.yml](template/.github/workflows/ci.yml)).
  - Formalizada a Trilha de Auditoria (*Audit Log*) para ações críticas e o fluxo **LGPD** de exportação/exclusão ou anonimização do titular (condicional para sistemas com dados pessoais, financeiros ou multi-tenant) em [template/constitution.md](template/constitution.md) (Artigo 7.6), [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) (§10), [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) (Passo 2) e [auditoria-seguranca/SKILL.md](template/.agents/skills/auditoria-seguranca/SKILL.md) (`#28`).
  - Atualizados [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§2) e [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md) tornando *service worker* explicitamente opcional/sob demanda (preservando `manifest.json`, `viewport` e `theme-color`), com suíte Test-First em [pwa-sast-e-audit-log-lgpd.test.mjs](tests/pwa-sast-e-audit-log-lgpd.test.mjs).

---

## [4.38.1] - 2026-12-23

### Alterado
- **Separação explícita entre Selo do Estúdio (`RR Vector`) e Ícone Próprio do Programa (`Via 1.5`):** refinado [template/docs/identidade-visual.md](template/docs/identidade-visual.md) (§2.3 e §8) para deixar inequívoco que a logo `RR Vector` é restrita ao selo ultra-discreto de rodapé (nunca usada como cabeçalho, favicon ou ícone PWA do aplicativo), enquanto cada sistema nasce com nome e ícone próprios desenhados na mesma linguagem visual RR Vector (`#08080A`, `#F8FAFC`, `#FACC15`), coberto em [identidade-visual-rr-vector.test.mjs](tests/identidade-visual-rr-vector.test.mjs).

---

## [4.38.0] - 2026-12-23

### Adicionado
- **Script de Sincronização SemVer Exclusivo da Matriz (`fatia-52-script-sincronizacao-semver-matriz`, D80):**
  - Criado [scripts/sincronizar-versao.mjs](scripts/sincronizar-versao.mjs) (ESM nativo zero-dependências, mantido fora de `template/` para não vazar aos projetos consumidores) e comando `npm run versao -- <X.Y.Z>` em [package.json](package.json), atualizando atomicamente em memória os 9 ponteiros mecânicos de versão da matriz com suporte a `--dry-run` e `--check`.
  - Documentado em [AGENTS.md](AGENTS.md), [docs/runbook.md](docs/runbook.md) (§1) e [docs/arquitetura.md](docs/arquitetura.md) (§5), com `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml) e suíte Test-First em [sincronizar-versao.test.mjs](tests/sincronizar-versao.test.mjs).

---

## [4.37.0] - 2026-12-22

### Adicionado
- **Documento Canônico de Identidade Visual `RR Vector` (`fatia-51-identidade-visual-rr-vector`, D79):**
  - Criado [template/docs/identidade-visual.md](template/docs/identidade-visual.md) (mantido **fora** de `_skip_if_exists` no [copier.yml](copier.yml) para propagação automática via `copier update` preservando a Seção 8 de variação local por produto): consolida a assinatura visual oficial **RR Vector** com logo vetorial SVG Minimalista Futurista imutável (`viewBox="0 0 118 64"` em versão bicolor e monocromática `currentColor`, selo ultra-discreto no rodapé e chave `assinatura_visivel: rodape-discreto | oculta-white-label`), paleta **Preto Obsidiana (`#08080A`) + Amarelo Soberano (`#FACC15`)** com paridade Light Mode, tipografia (`Plus Jakarta Sans`/`Inter`/`JetBrains Mono` `tabular-nums`), coreografia de animações com tabela de tradução anti-brinquedo por camada (Tailwind v4, Radix/shadcn, Motion/Framer Motion, Lucide, Recharts, `cmdk`, Sonner) e lista de anti-padrões proibidos.
  - Integrado `docs/identidade-visual.md` em [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§7), [catalogo-reuso.md](template/docs/catalogo-reuso.md), [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md), [moldes-openspec-e-runtime.md](template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md), [reuso-e-modularizacao/SKILL.md](template/.agents/skills/reuso-e-modularizacao/SKILL.md), [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md), [preparar-prompt-ui/SKILL.md](template/.agents/skills/preparar-prompt-ui/SKILL.md), [template/AGENTS.md](template/AGENTS.md), [template/README.md.jinja](template/README.md.jinja), [template/docs/guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) e [.github/workflows/ci.yml](.github/workflows/ci.yml), com suíte Test-First em [identidade-visual-rr-vector.test.mjs](tests/identidade-visual-rr-vector.test.mjs).

---

## [4.36.1] - 2026-12-20

### Alterado
- **Inspeção visual por escolha explícita, modelo em 3 camadas e briefing compacto (Via 1.5):** refinados [constitution.md](template/constitution.md) (Artigo 2.6), [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§6), [moldes-openspec-e-runtime.md](template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md) (§2), [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§8), [revisar-fatia/SKILL.md](template/.agents/skills/revisar-fatia/SKILL.md) e [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md). O gatilho agora acompanha qualquer arquivo de interface renderizável (mesmo em `cli-biblioteca`/`api-backend`), evita gastar cota às cegas quando não solicitado (`Inspeção visual real: não executada (não solicitada)` + oferta no Gate 2), impõe teto de **1 passada cirúrgica + no máximo 1 rechecagem focalizada**, proíbe declarar bloqueio por falta de Playwright antes de testar os 3 drivers, e inclui **Molde de Briefing** compacto para subagentes de navegador cobrindo ergonomia, tokens, SVGs e linguagem humana. Coberto por [inspecao-visual-optin-e-briefing.test.mjs](tests/inspecao-visual-optin-e-briefing.test.mjs).

### Corrigido
- **Falso positivo de `---` no sensor de `CHANGELOG.md` ([classificar-cerimonia.mjs](template/scripts/lib/classificar-cerimonia.mjs)):** `verificarLinhasSobAdicionadoChangelog` agora encerra o bloco `### Adicionado` em `\n---` e ignora separadores horizontais (`/^-{3,}$/`) para que bumps de versão em Via 1.5 não sejam bloqueados erroneamente no CI. Coberto por teste de regressão em [desburocratizacao-sdd-v4.test.mjs](tests/desburocratizacao-sdd-v4.test.mjs).

---

## [4.36.0] - 2026-12-20

### Adicionado
- **Aba `Mapa & Grafo` no Painel Vivo (`fatia-50-aba-grafo-e-diagramas-sistema`, D78):**
  - Novo extrator determinístico ESM zero-dependências [grafo-sistema.mjs](template/scripts/lib/grafo-sistema.mjs): varre código JS/TS e Python ignorando diretórios de build/vendor, resolve imports relativos, agrupa por módulos/pastas, detecta hubs, órfãos e dependências circulares (DFS 3 cores), mantém cache leve por assinatura de `mtime` e extrai blocos `mermaid` de `docs/arquitetura.md` e `docs/conhecimento/INDICE.md` (com fallback para `template/docs/conhecimento/INDICE.md` na matriz), gerando preview estruturado para renderização offline em SVG.
  - Nova rota somente-leitura `GET /api/grafo` (com `?apenasAssinatura=1`) e `GET /favicon.ico` (`204 No Content`) em [painel-projeto.mjs](template/scripts/painel-projeto.mjs), acionada sob demanda apenas quando a aba está aberta.
  - Nova aba **`Mapa & Grafo`** (4ª aba) em [painel-script-grafo.mjs](template/scripts/lib/painel-script-grafo.mjs), renderizador topológico offline de diagramas em [painel-script-diagramas.mjs](template/scripts/lib/painel-script-diagramas.mjs) e estilos isolados em [painel-estilos-grafo.mjs](template/scripts/lib/painel-estilos-grafo.mjs) (preservando `painel-estilos.mjs` em 306 linhas úteis), integrada a [painel-html.mjs](template/scripts/lib/painel-html.mjs) e [painel-script.mjs](template/scripts/lib/painel-script.mjs) (+1 linha): KPIs por visão, alternância Módulos vs. Arquivos, busca/filtro por categoria, canvas SVG com pan/zoom, arestas curvas com pesos e pontas ancoradas fora dos nós, painel lateral clicável (*Importa* / *Importado por*), sub-visão Diagramas com layout topológico SVG offline (scroll horizontal no mobile), *Copiar Mermaid* e modal de código bruto.
  - Nova suíte Test-First [painel-grafo-e-diagramas.test.mjs](tests/painel-grafo-e-diagramas.test.mjs) e atualização de `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

---

## [4.35.0] - 2026-12-20

### Adicionado
- **Aba `Skills` no Painel Vivo (`fatia-49-aba-skills-painel-vivo`, D77):**
  - Novo coletor puro ESM zero-dependências [skills-projeto.mjs](template/scripts/lib/skills-projeto.mjs) reaproveitando `SKILLS_NATIVAS_GOVERNANCA` (exportada de [sensores-maturidade.mjs](template/scripts/lib/sensores-maturidade.mjs)): descobre skills em `.agents/skills/` e `template/.agents/skills/` (sem duplicar slugs), parseia frontmatter YAML leve (`name`, `description`, `disable-model-invocation`), classifica em `nativa`, `openspec` e `externa`, cruza com `skills-lock.json` (`source`, `commit`, `computedHash`) e sinaliza externas sem lockfile.
  - Novas rotas somente-leitura `GET /api/skills` e `GET /api/skill?nome=<slug>` em [painel-projeto.mjs](template/scripts/painel-projeto.mjs) com whitelist exata anti-path-traversal (HTTP 400 fora da whitelist).
  - Nova 4ª aba **`Skills`** em [painel-script-skills.mjs](template/scripts/lib/painel-script-skills.mjs) integrada a [painel-html.mjs](template/scripts/lib/painel-html.mjs), [painel-script.mjs](template/scripts/lib/painel-script.mjs) e [painel-estilos.mjs](template/scripts/lib/painel-estilos.mjs) com KPIs, alerta de externas sem lockfile, filtro por grupo, busca preservando foco e abertura do `SKILL.md` na modal compartilhada `#modal-etapa` (*Copiar texto* / `Esc`).
  - Nova suíte Test-First [painel-aba-skills.test.mjs](tests/painel-aba-skills.test.mjs) e atualização de `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

### Alterado
- **Execução Compacta de Testes e OpenSpec (economia de tokens):** adicionado [executar-compacto.mjs](template/scripts/executar-compacto.mjs) (`npm test` e `npm run validar:openspec`, mantendo `npm run test:detalhado` para saída integral) — reduz saídas bem-sucedidas de ~103 KB / ~35 KB para 1 linha de resumo, preservando 100% dos logs quando houver falha; coberto por [executar-compacto.test.mjs](tests/executar-compacto.test.mjs).

---

## [4.34.0] - 2026-12-17

### Adicionado
- **Sensores Anti-Skip, Anti-`@ts-ignore`, Maturidade (`Runbook §6` / `skills-lock.json`) e Checagem Pós-Update (`fatia-48-sensores-anti-skip-ts-ignore-e-maturidade`, D76):**
  - Bloqueio determinístico contra testes desativados (`.skip(`, `.skip\``, `xit(`, `xdescribe(`, `xtest(`, `{ skip: true }`, `@pytest.mark.skip`, `@unittest.skip`) em [sensores-codigo.mjs](template/scripts/lib/sensores-codigo.mjs) e [hook-guards.mjs](template/scripts/lib/hook-guards.mjs).
  - Nova função `verificarSupressaoTipagem` em [sensores-codigo.mjs](template/scripts/lib/sensores-codigo.mjs) (integrada a [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) e [hook-guards.mjs](template/scripts/lib/hook-guards.mjs)) bloqueando `@ts-nocheck` e `@ts-ignore` em produção JS/TS, preservando `@ts-expect-error`, arquivos de teste e `.d.ts`.
  - Dois novos avisos leves não-bloqueantes (`[AVISO MATURIDADE]`) em [sensores-maturidade.mjs](template/scripts/lib/sensores-maturidade.mjs): detecção de placeholders da Seção 6 de `docs/runbook.md` quando há infraestrutura de deploy e aviso quando existir skill externa em `.agents/skills/` sem `skills-lock.json` na raiz.
  - Checagem não-destrutiva pós-`copier update` para novidades em arquivos protegidos por `_skip_if_exists` em [atualizar-governanca/SKILL.md](template/.agents/skills/atualizar-governanca/SKILL.md).

### Alterado
- **Política de `.env*` e Scanner Cruzado de Segredos (`hook-guards.mjs`, `hook-agente.mjs`, `varrer-segredos-env.mjs`, `painel-projeto.mjs`):**
  - Liberada a leitura de `.env` e `.env.*` pelo agente (`ehLeituraDeEnv` / `ehComandoLeituraEnv`) para facilitar diagnóstico e preenchimento correto de variáveis locais, mantendo confirmação humana explícita (`force_ask` / `ask`) na escrita/edição de `.env*` privados (`ehEscritaDeEnv` / `ehComandoEscritaEnv`, preservando `.env.example`, `.env.template` e `.env.sample` livres).
  - Criado o sensor cruzado [varrer-segredos-env.mjs](template/scripts/lib/varrer-segredos-env.mjs) que extrai valores sensíveis de `.env*` locais e bloqueia no `pre-commit` ([verificar-governanca.mjs](template/scripts/verificar-governanca.mjs)) qualquer ocorrência literal no repositório sem nunca imprimir os segredos.
  - Adicionado o executável CLI [varrer-segredos.mjs](template/scripts/varrer-segredos.mjs) (`npm run varrer-segredos`) e a ação ativa **Varrer Segredos** (`POST /api/varrer-segredos`) no Painel Vivo ([painel-projeto.mjs](template/scripts/painel-projeto.mjs), [painel-html.mjs](template/scripts/lib/painel-html.mjs), [painel-script-segredos.mjs](template/scripts/lib/painel-script-segredos.mjs)).
  - Refinado [varrer-segredos-env.mjs](template/scripts/lib/varrer-segredos-env.mjs) para ignorar variáveis de prefixo público (`NEXT_PUBLIC_`, `VITE_`, `PUBLIC_`, `NUXT_PUBLIC_`, `EXPO_PUBLIC_`, `ASTRO_PUBLIC_`, `REACT_APP_`) e varrer arquivos *untracked* (não ignorados) no modo manual; adicionado job `seguranca` com `gitleaks/gitleaks-action@v2` em [.github/workflows/ci.yml](.github/workflows/ci.yml).

### Corrigido
- Removido `shell: 'cmd.exe'` hardcoded em [tests/blindagem-hooks-e-sensores.test.mjs](tests/blindagem-hooks-e-sensores.test.mjs) (teste da Fatia 40 T3), restaurando execução 100% portátil da suíte no GitHub Actions Linux (`279/279`).
- Corrigido falso positivo do verbo `"remove"` em PT-BR no [validar-commit-msg.mjs](template/scripts/validar-commit-msg.mjs), coberto por teste unitário em [tests/validar-commit-msg.test.mjs](tests/validar-commit-msg.test.mjs).
- Corrigido o campo `globs` do frontmatter YAML em [.agents/rules/matriz-governanca.md](.agents/rules/matriz-governanca.md) de lista (`!!seq`) para string separada por vírgulas, restaurando o carregamento da regra no Antigravity.

## [4.33.0] - 2026-12-17

### Adicionado
- **Skills Seletivas de Stack, Arquitetura Proporcional e Reforço Operacional do Runbook (`fatia-47-skills-stack-seletivas-arquitetura-e-runbook`, D75):**
  - Instalação seletiva (`--skill`), condicional e evolutiva via `skills.sh` em [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) e [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md) (§9B): `supabase-postgres-best-practices` para qualquer PostgreSQL, `supabase` apenas para plataforma Supabase, `vercel-react-best-practices` para React/Next.js e `affaan-m/ecc --skill hexagonal-architecture` apenas sob demanda (Nível 3), preservando Segurança (AppSec) e Google Apps Script (GAS) sob autoridade interna.
  - Rastreabilidade nativa via versionamento de `skills-lock.json` (sem gerenciador próprio), atualização deliberada (`skills check` → revisão → `skills update` / `skills install --frozen-lockfile`), tabela resumida em [project.md.jinja](template/openspec/project.md.jinja) (§2) e precedência explícita da governança (fakes unitários nunca substituem testes reais de banco do Artigo 2.6).
  - Régua evolutiva de **Arquitetura Proporcional** em 3 níveis (CRUD simples → Monólito Modular com adaptadores nos serviços externos → Hexagonal sob demanda fatia a fatia) e nova **Seção 6** (*Fronteiras, Isolamento de Fornecedores e Portabilidade*) em [template/docs/arquitetura.md](template/docs/arquitetura.md).
  - Nova **Seção 6** (*Continuidade, Anti-Lock-In Operacional e Custos*) em [template/docs/runbook.md](template/docs/runbook.md) cobrindo teste real de restauração de backup, plano de saída de fornecedores, domínio/DNS e tetos/alertas de custo.

## [4.32.0] - 2026-12-17

### Adicionado
- **Métricas Git Estilo Trade, Filtro por Autor, Paginação 20x e Copiar Texto na Modal (`fatia-46-metricas-git-trade-autor-e-paginacao`, D74):**
  - Histórico completo desde o 1º commit em [metricas-git.mjs](template/scripts/lib/metricas-git.mjs) (sem corte em 20 commits), série cronológica `evolucaoTrade` (`aberto`, `fechado`, `delta`), lista completa de `autores` e suporte a filtro `{ autor }` recalculando commits, adições/remoções, `evolucaoTrade` e `hotspots`.
  - Suporte a `?autor=` em `GET /api/metricas` no [painel-projeto.mjs](template/scripts/painel-projeto.mjs).
  - Novo módulo cliente [painel-script-git.mjs](template/scripts/lib/painel-script-git.mjs) com combobox `filtro-autor-git`, gráfico SVG estilo **ações/trade** (subindo em verde `#45dfa4` e descendo em vermelho `#ff7d8a`, paginado de 30 em 30 desde o início) e tabela de histórico completo de commits paginada de **20 em 20**.
  - Botão **Copiar texto** (`#btn-copiar-modal`) na modal compartilhada `#modal-etapa` em [painel-html.mjs](template/scripts/lib/painel-html.mjs), [painel-script.mjs](template/scripts/lib/painel-script.mjs) e [painel-script-docs.mjs](template/scripts/lib/painel-script-docs.mjs), cobrindo todas as modais de leitura (etapas do pipeline e documentos) e oculto automaticamente no lightbox de prints.
  - Nova suíte Test-First [painel-metricas-git-trade.test.mjs](tests/painel-metricas-git-trade.test.mjs) e atualização de `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

### Corrigido
- **Acesso Wi-Fi/LAN no Painel Vivo (`painel-projeto.mjs`, `abrir-painel.bat`):**
  - Adicionado módulo [certificado-local.mjs](template/scripts/lib/certificado-local.mjs) com filtro de adaptadores virtuais em `selecionarIpLan()` e suporte opcional a HTTPS local (`--https` / `--no-https`, ativo por padrão em `--lan`) com certificado ECDSA P-256 autoassinado em Node.js puro.
  - Adicionado fallback automático para porta livre (`EADDRINUSE`) em [painel-projeto.mjs](template/scripts/painel-projeto.mjs) e configurados [abrir-painel.bat](abrir-painel.bat) e [template/abrir-painel.bat](template/abrir-painel.bat) com `--lan --no-https --port=4173` para acesso direto na rede local.
  - Coberto pelo teste 7 em [painel-projeto.test.mjs](tests/painel-projeto.test.mjs) e `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

---

## [4.31.0] - 2026-12-17

### Adicionado
- **Aba `Documentos & Prints` e Paginação de 10 em 10 no Mapa de Fatias (`fatia-45-aba-documentos-prints-e-paginacao`, D73):**
  - Novo módulo puro ESM zero-dependências [documentos-projeto.mjs](template/scripts/lib/documentos-projeto.mjs) indexando documentos `.md` por grupo (**Essenciais**, **Entregas**, **Conhecimento**, **Governança**) e prints (`.png/.jpg/.jpeg/.webp` exclusivamente sob `docs/relatorios/`), com validação por igualdade exata anti-path-traversal e bloqueio absoluto de `.env*`.
  - Novas rotas seguras `GET /api/documentos`, `GET /api/documento?caminho=...` e `GET /api/imagem?caminho=...` em [painel-projeto.mjs](template/scripts/painel-projeto.mjs).
  - Nova 3ª aba **`Documentos & Prints`** modularizada em [painel-script-docs.mjs](template/scripts/lib/painel-script-docs.mjs) (layout mestre-detalhe com busca rápida, leitor seguro e galeria de prints com lightbox `Escape`) e paginador de **10 itens por página** (`Anterior` / `Próxima`) no Mapa de Fatias em [painel-script.mjs](template/scripts/lib/painel-script.mjs), mantendo todos os módulos `<= 350` linhas úteis.
  - Nova suíte Test-First [painel-documentos-e-paginacao.test.mjs](tests/painel-documentos-e-paginacao.test.mjs) e atualização de `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

---

## [4.30.0] - 2026-12-17

### Adicionado
- **Memória Enxuta de Preferências do Mantenedor & Cards Interativos do Pipeline (`fatia-44-preferencias-do-mantenedor`, D72):**
  - Novo modelo [template/docs/preferencias.md](template/docs/preferencias.md) (e dogfooding em [docs/preferencias.md](docs/preferencias.md)), protegido em `_skip_if_exists` no [copier.yml](copier.yml), com 4 blocos objetivos, teto anti-diluição de `<= 50` linhas úteis e atalho `/preferencia` (micro-entrevista opcional de 4 perguntas no 1º uso + registro pontual sob confirmação humana).
  - Novo módulo puro ESM zero-dependências [preferencias-mantenedor.mjs](template/scripts/lib/preferencias-mantenedor.mjs) integrado ao `SessionStart` em [hook-agente.mjs](template/scripts/hook-agente.mjs) e ao Painel Vivo em [metricas-governanca.mjs](template/scripts/lib/metricas-governanca.mjs) (`contextoAbertura` + `saude.preferencias`).
  - Cards clicáveis no Pipeline do Painel Vivo (`Roadmap`, `Proposal`, `Design`, `Specs`, `Tasks`, `Gate 2`) com novo endpoint seguro `GET /api/etapa?nome=...` (whitelist estrita, zero path traversal) em [painel-projeto.mjs](template/scripts/painel-projeto.mjs) e modal de leitura fechável com `Escape` ou clique fora em [painel-html.mjs](template/scripts/lib/painel-html.mjs), [painel-estilos.mjs](template/scripts/lib/painel-estilos.mjs) e [painel-script.mjs](template/scripts/lib/painel-script.mjs).
  - Nova suíte Test-First [preferencias-mantenedor.test.mjs](tests/preferencias-mantenedor.test.mjs) e sincronia de índices, `lefthook.yml` e `.github/workflows/ci.yml`.

---

## [4.29.0] - 2026-12-17

### Adicionado
- **Painel Vivo da Governança em Tempo Real (`fatia-43-painel-vivo-governanca`, D71):**
  - Novo módulo puro ESM zero-dependências [metricas-governanca.mjs](template/scripts/lib/metricas-governanca.mjs) coletando `openspec/roadmap.md`, delta ativo em `openspec/changes/`, checklist `- [x]`/`- [ ]` de `tasks.md`, `.agents/handoff.md`, orçamento de tokens na abertura (`AGENTS.md` + `constitution.md` + `.agents/rules/`), `openspec/matriz-requisitos.md` (opt-in) e status passivo de atualização (`.git/governanca-update-cache.json`) com `assinatura` determinística.
  - Novo endpoint ultraleve `GET /api/governanca` em [painel-projeto.mjs](template/scripts/painel-projeto.mjs) para polling inteligente a cada 2,5s (sem `git log` e sem locks `EBUSY`/`EPERM` de `fs.watch` no Windows), mantendo `GET /api/metricas` e `--json` 100% retrocompatíveis com a nova chave `governanca`.
  - Refatoração visual modular e animada em [painel-estilos.mjs](template/scripts/lib/painel-estilos.mjs), [painel-script.mjs](template/scripts/lib/painel-script.mjs) e [painel-html.mjs](template/scripts/lib/painel-html.mjs) (todos `<= 350` linhas úteis) com cabeçalho fixo `● Ao vivo`, botão Pausar/Retomar, pausa automática em aba oculta (`document.hidden`), 2 abas (`Governança & Fatias` + `Métricas Git & Código`), pipeline animado do delta ativo, anéis SVG, destaque de mudança e respeito a `prefers-reduced-motion`.
  - Ampliação da suíte Test-First [painel-projeto.test.mjs](tests/painel-projeto.test.mjs) e atualização de `syntax-check` em [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

---

## [4.28.0] - 2026-12-16

### Adicionado
- **Anti-Diluição na Abertura, *Progressive Disclosure* nas Skills, Frontmatter `agentskills.io` e OpenSpec v2 (`fatia-42-anti-diluicao-agents-skills-e-openspec-v2`, D70):**
  - **Meio-Termo Blindado na Abertura:** preservou `@[constitution.md](constitution.md)` sempre carregado em [template/AGENTS.md](template/AGENTS.md) e todos os 14 Artigos íntegros em [template/constitution.md](template/constitution.md), reduzindo a diluição de contexto por corte de duplicações internas e micro-procedimentos operacionais.
  - ***Progressive Disclosure* (`references/*.md`) e Anti-Duplicação:** extraiu moldes/checklists longos de `ciclo-especificacao`, `revisar-fatia`, `mesa-de-descoberta` e `atualizar-governanca` para `references/*.md` (`SKILL.md <= 95` linhas), desidratou a Tabela das 4 Vias repetida em 5 skills, enxugou exemplos de `grill-me`, instruiu `node scripts/painel-projeto.mjs --json` em `reuso-e-modularizacao` e tornou `gerar-prompt-ui.mjs` condicional em `vistoria-ui`.
  - **Frontmatter `agentskills.io` (20 skills):** padronizou `description` imperativa com fronteira negativa (`Use quando... Não use...`) nas 19 skills do template + `.agents/skills/auditar-governanca/SKILL.md` e adicionou `disable-model-invocation: true` nas 10 skills estritamente manuais.
  - **OpenSpec v2 + Browser CLI Token-Efficient:** substituiu `/opsx-*` por `/openspec-*` + `openspec-verify-change` em [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) e priorizou `@playwright/cli` / `agent-browser` antes do Playwright MCP em `ciclo-especificacao`, `vistoria-ui` e `web-ui-pwa.md.jinja`.
  - Nova suíte Test-First [anti-diluicao-skills-e-openspec-v2.test.mjs](tests/anti-diluicao-skills-e-openspec-v2.test.mjs).

---

## [4.27.0] - 2026-12-16

### Adicionado
- **Contratos de Auditorias e Coerência Documental (`fatia-41-contratos-auditorias-e-coerencia-documental`, D69):**
  - Persistência padronizada de relatórios em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md` ([auditoria-seguranca/SKILL.md](template/.agents/skills/auditoria-seguranca/SKILL.md)) e `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md` ([auditoria-ux-analytics/SKILL.md](template/.agents/skills/auditoria-ux-analytics/SKILL.md), com congelamento explícito e roteamento proporcional completo), fechando a ingestão ponta a ponta em [planejar-auditoria/SKILL.md](template/.agents/skills/planejar-auditoria/SKILL.md) e [template/AGENTS.md](template/AGENTS.md).
  - Mapa (§4) completo em [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) incluindo arquivos de infraestrutura Copier (`README.md`, `lefthook.yml`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`, `.env.example`, `.gitattributes`, `.gitignore`), scripts centrais (`verificar-governanca.mjs`, `validar-commit-msg.mjs`, `hook-agente.mjs`, `gerar-prompt-ui.mjs`), pastas de relatórios de segurança/UX e paridade integral de aliases `/`.
  - Varredura de referências em `template/.agents/skills/*/references/*.md` adicionada a [template-docs.test.mjs](tests/template-docs.test.mjs) e nova suíte [contratos-auditorias-e-coerencia.test.mjs](tests/contratos-auditorias-e-coerencia.test.mjs) travando contratos de auditoria, paridade de aliases `/` e contagens vivas.

---

## [4.26.0] - 2026-12-16

### Adicionado
- **Blindagem de Hooks, Sensores, CI de PRs e `copier update` (`fatia-40-blindagem-hooks-sensores-e-ci-pr`, D68):**
  - Endurecimento de [hook-guards.mjs](template/scripts/lib/hook-guards.mjs) com segmentação de comandos shell (`;`, `&&`, `||`, `|`), bloqueio de `.env*` com aspas/variantes/flags/leitores (`less`, `grep`, `sed`, `awk`, `bat`), bloqueio de bypass Git (`git -C/-c`, `git.exe`, `LEFTHOOK=0`) sem falso positivo em `git log -n` posterior, `FERRAMENTAS_MUTACAO`, `extrairConteudoMutacao` e `persistirHandoffPreCompact`.
  - Ciclo de vida completo em [hook-agente.mjs](template/scripts/hook-agente.mjs), [template/.agents/hooks.json](template/.agents/hooks.json) e [.agents/hooks.json](.agents/hooks.json): validação de mutações em `PreToolUse` (Antigravity e Claude Code), `PostToolUse`, `PreCompact` (persistência automática de `.agents/handoff.md`) e resolução portátil de caminho na raiz.
  - Fechamento de bypasses da Via 2 em [classificar-cerimonia.mjs](template/scripts/lib/classificar-cerimonia.mjs) (pasta vazia em `openspec/changes/` não aprova Via 2) e [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) (auditoria de delta em commits só de banco/manifestos e auditoria simultânea de `archive/` + pasta ativa).
  - Expansão de [sensores-codigo.mjs](template/scripts/lib/sensores-codigo.mjs) para `location.reload`/`assign`/`replace` em `.ts`/`.js`, `{ only: true }` (`node:test`) e Anti-Mock de Banco para `session`, `node:test` (`mock.method`/`mock.module`), `sinon`, `typeorm`, `sequelize`, `knex`, `mongoose` e `supabase`.
  - Validação real de Pull Requests em [template/.github/workflows/ci.yml](template/.github/workflows/ci.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml) (`ref: ${{ github.event.pull_request.head.sha }}`), além de `validar-commit-msg.mjs` e `openspec validate` no CI da matriz.
  - Proteção de `.mcp.json` em `_skip_if_exists` no [copier.yml](copier.yml), teste E2E de `copier update` em [copier-e2e-e-consistencia.test.mjs](tests/copier-e2e-e-consistencia.test.mjs) e nova suíte [blindagem-hooks-e-sensores.test.mjs](tests/blindagem-hooks-e-sensores.test.mjs).

### Corrigido
- **Sensor Anti-Apodrecimento com `git mv`, Git UTF-8/`$id` e Falsos Positivos de Ponteiro:**
  - [git-diff-helper.mjs](template/scripts/lib/git-diff-helper.mjs) passou a usar `execFileSync('git', ['-c', 'core.quotePath=false', ...])` (eliminando escape octal em acentos PT-BR e expansão de `$id` no shell Linux) e a expor `arquivoAnterior` em renomeações (`R...`).
  - [sensores-indices.mjs](template/scripts/lib/sensores-indices.mjs) passou a comparar `arquivoAnterior` em `git mv` (fechando o falso negativo em `docs/catalogo-reuso.md` e `docs/arquitetura.md §5`) e a ignorar MIME types (`application/json`), datas (`DD/MM/AAAA`) e rotas/comandos iniciados por `/` (`/api/saude`) em `ehPonteiroDeDisco`.
  - Nova suíte [fix-sensores-indices-e-git-diff.test.mjs](tests/fix-sensores-indices-e-git-diff.test.mjs).
- **Auditoria de `tasks.md` (`\bRed\b`), Roadmap com Crases e `Prova Real` na Matriz:**
  - [auditar-openspec.mjs](template/scripts/lib/auditar-openspec.mjs) passou a exigir fronteira de palavra em `\bRed\b`/`\bTDD\b` (impedindo palavras como `rede`/`redesign`/`reduzir` de burlarem Test-First), a reconhecer cabeçalhos ``### `[x] ...` — `fatia-XX` `` e a validar `\bENTRA\b` no roadmap.
  - [auditar-matriz-requisitos.mjs](template/scripts/lib/auditar-matriz-requisitos.mjs) passou a reutilizar `ehPonteiroDeDisco` na coluna `Prova Real`, eliminando falsos positivos com SemVer (`v4.3.0`), expressões (`res.status`), MIME types e rotas `/...`.
  - Nova suíte [fix-auditar-openspec-e-matriz.test.mjs](tests/fix-auditar-openspec-e-matriz.test.mjs).
- **Leitura via Staging/CI em `auditar-entregas` e `.env.example`, além de CI Template Exato:**
  - [auditar-entregas.mjs](template/scripts/lib/auditar-entregas.mjs) e [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) passaram a validar `docs/entregas/fatia-XX-*.md` no alvo Git (`:arquivo` / `HEAD:arquivo`), bloqueando falso verde quando o arquivo existe no disco sem `git add`.
  - [sensores-codigo.mjs](template/scripts/lib/sensores-codigo.mjs) passou a ler `.env.example`/`.env.template` do alvo Git e a detectar segredos longos entre aspas.
  - [template/.github/workflows/ci.yml](template/.github/workflows/ci.yml) substituiu `npm run | grep` por verificação exata de chaves em `package.json.scripts` (com `if/elif` em `typecheck`/`type-check`) e passou a detectar `.csproj` em subpastas (`find . -maxdepth 3`).
  - Nova suíte [fix-entregas-env-e-ci-template.test.mjs](tests/fix-entregas-env-e-ci-template.test.mjs).

### Alterado
- **Desmonolitização de `hook-agente.mjs` e Paridade Total de `syntax-check` / Anti-Monólito (Via 1.5):**
  - Extração dos guardas puros de [hook-agente.mjs](template/scripts/hook-agente.mjs) para [hook-guards.mjs](template/scripts/lib/hook-guards.mjs), trazendo todos os scripts sob `template/scripts/` para ≤ 350 linhas úteis e ampliando a trava em [blindagem-motor-e-agregador.test.mjs](tests/blindagem-motor-e-agregador.test.mjs).
  - Inclusão de todos os scripts `.mjs` no `syntax-check` de [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml) com guarda dinâmica em [autogovernanca-dogfooding.test.mjs](tests/autogovernanca-dogfooding.test.mjs), além de `bun.lock` em [metricas-git.mjs](template/scripts/lib/metricas-git.mjs), `Artigo 1..14` em [desburocratizacao-sdd-v4.test.mjs](tests/desburocratizacao-sdd-v4.test.mjs) e atualização das notas anti-monólito em [matriz-governanca.md](.agents/rules/matriz-governanca.md), [docs/particularidades.md](docs/particularidades.md) e [docs/arquitetura.md](docs/arquitetura.md).

---

## [4.25.1] - 2026-12-15

### Alterado
- **Escala Compacta Direta para Botões e Alvos de Clique/Toque (PC e Mobile):**
  - Substituição do mínimo único de `44×44px` em [template/constitution.md](template/constitution.md) (Artigo 6.3) e [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§1 e §12) pela escala compacta direta (tamanho visual igual à área clicável, com espaçamento entre controles vizinhos): **desktop/PC** com mínimo de `24×24px` em ícones (`28px` em botões secundários/toolbars e `32px` em CTAs principais) e **mobile** com mínimo de `28×28px` em ícones (`32px` em botões inline/filtros e `36px` em CTAs principais/modais).
  - Atualização das asserções correspondentes em [desburocratizacao-sdd-v4.test.mjs](tests/desburocratizacao-sdd-v4.test.mjs), [ergonomia-acoes-e-ajuda-contextual.test.mjs](tests/ergonomia-acoes-e-ajuda-contextual.test.mjs) e [notificacao-atualizacao.test.mjs](tests/notificacao-atualizacao.test.mjs), com sincronia SemVer para `4.25.1` em [package.json](package.json), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) e [README.md](README.md).

---

## [4.25.0] - 2026-12-15

### Adicionado
- **Notificação Automática de Atualização da Governança (`fatia-39-notificacao-automatica-atualizacao`, D67):**
  - Novo módulo ESM zero-dependências [verificar-atualizacao.mjs](template/scripts/lib/verificar-atualizacao.mjs) que lê `.copier-answers.yml`, consulta a última tag estável da matriz via `git ls-remote --tags` (timeout de 2s e `GIT_TERMINAL_PROMPT=0`) e mantém cache local de 24h em `.git/governanca-update-cache.json` com fallback silencioso offline (`exit 0`).
  - Novo hook `post-commit` em [template/lefthook.yml](template/lefthook.yml) via [lefthook-runner.mjs](template/scripts/lib/lefthook-runner.mjs) exibindo aviso de nova versão disponível após commits.
  - Nova suíte [notificacao-atualizacao.test.mjs](tests/notificacao-atualizacao.test.mjs).

### Alterado
- **Injeção de Aviso no `SessionStart` e Sincronia `v4.25.0` (`D67`):**
  - Atualização de [hook-agente.mjs](template/scripts/hook-agente.mjs) (`obterMensagemSessao`) para injetar o alerta de atualização logo após `"Governança Agêntica Ativa."` antes do resumo longo, evitando truncamento nos 600 caracteres.
  - Registro em [docs/arquitetura.md](docs/arquitetura.md) (§5) e sincronia SemVer para `4.25.0` em [package.json](package.json), [template/constitution.md](template/constitution.md), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D67`) e [README.md](README.md).

---

## [4.24.0] - 2026-12-14

### Adicionado
- **Lançador `abrir-sistema.bat` por Dois Cliques (`fatia-38-lancador-abrir-sistema-por-dois-cliques`, D66):**
  - Exigência em [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) (Passo 6) e [mapear-brownfield/SKILL.md](template/.agents/skills/mapear-brownfield/SKILL.md) (Passo 4) para gerar/atualizar `abrir-sistema.bat` na raiz do projeto (e `abrir-sistema.sh` se multi-OS) com preparação idempotente completa (`.env` a partir de `.env.example`, Docker/banco, dependências faltantes, migrations + seed idempotente, inicialização do app/navegador e `pause` em erro).
  - Nova suíte [lancador-abrir-sistema.test.mjs](tests/lancador-abrir-sistema.test.mjs).

### Alterado
- **Manutenção Contínua no Gate 2, Guia Vivo e Sincronia `v4.24.0` (`D66`):**
  - Atualização de [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§6.5) para manter `abrir-sistema.bat` atualizado ao adicionar serviço, porta, migração, seed ou dependência e citá-lo no Roteiro de Teste Prático.
  - Registro em [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) e sincronia SemVer para `4.24.0` em [package.json](package.json), [template/constitution.md](template/constitution.md), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D66`) e [README.md](README.md).

---

## [4.23.0] - 2026-12-13

### Adicionado
- **Ergonomia de Ações, Iconografia e Ajuda Contextual (`fatia-37-ergonomia-acoes-iconografia-e-ajuda-contextual`, D65):**
  - Nova seção `§12` em [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) limitando ações diretas visíveis a 1–2 primárias (com grupos compactos ou menu recolhível `...` para secundárias), preferindo ícones vetoriais SVG com `aria-label` + tooltip + 44×44px no lugar de rótulos literais longos ou emojis soltos, e exigindo tooltips sob medida + botão discreto `?` com guia rápido em telas não triviais.
  - Nova suíte [ergonomia-acoes-e-ajuda-contextual.test.mjs](tests/ergonomia-acoes-e-ajuda-contextual.test.mjs).

### Alterado
- **Vistoria UI, Intenção Visual e Sincronia `v4.23.0` (`D65`):**
  - Atualização de [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md) (§4 Papel 1 `Distill` e Papel 2 QA/UX) para auditar botões empilhados, rótulos literais excessivos, tooltips e botão discreto `?`.
  - Atualização de [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§2 `design.md`) orientando ações primárias vs. menu recolhível `...`, ícones clássicos e ajuda `?` na Intenção Visual.
  - Sincronia SemVer para `4.23.0` em [package.json](package.json), [template/constitution.md](template/constitution.md), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D65`) e [README.md](README.md).

---

## [4.22.1] - 2026-12-13

### Corrigido
- **Trava Determinística `Legado → Novo` para Migrações/Refatorações de UI (`auditar-openspec.mjs`):**
  - Adicionada verificação em [auditar-openspec.mjs](template/scripts/lib/auditar-openspec.mjs) (`auditarDeltaModoV4`) exigindo a tabela `Legado → Novo` (ou `| Legado | Novo |`) no `design.md` sempre que `proposal.md` (fora de `Fica de Fora`) ou `design.md` declarar `Migração de UI`, `Refatoração de UI`, `Substituição de Tela/Modal`, `Migração de Frontend` ou `Paridade de UI`.
  - Documentada a trava determinística em [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§2) e coberta pela suíte [auditar-openspec-de-para.test.mjs](tests/auditar-openspec-de-para.test.mjs).

---

## [4.22.0] - 2026-12-13

### Adicionado
- **Paridade De-Para, Cláusula Anti-Downgrade e Prova Visual de Modais (`fatia-36-paridade-de-para-e-prova-visual-modais`, D64):**
  - Nova **Cláusula Anti-Downgrade** em [template/constitution.md](template/constitution.md) (Artigo 6.9) e [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§11) proibindo perda silenciosa de densidade informacional ou separação de leituras inline conjuntas.
  - Exigência de tabela `Legado → Novo` no `design.md` ([ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) §2) quando a fatia substituir ou refatorar tela/modal existente.
  - Captura e salvamento local obrigatório de screenshots da tela e de cada modal/drawer alterado em `docs/relatorios/entregas/<fatia>/prints/` (ignorado em [template/.gitignore](template/.gitignore) e documentado em [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md)).
  - Nova suíte [paridade-de-para-e-prova-visual.test.mjs](tests/paridade-de-para-e-prova-visual.test.mjs).

### Alterado
- **Prova Visual Pré-Gate 2 e Vistoria UI (`D64`):**
  - Alinhamento do Artigo 2.7 de [template/constitution.md](template/constitution.md), §6.4 de [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) e §8 de [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) deixando explícito que suíte E2E **não** dispensa conferência visual de screenshots da tela e de cada modal alterado em `1280px+` e `320px`.
  - Reforço em [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md) (§3 e §4 Papel 2) para salvar prints de cada modal/drawer inspecionado (não apenas os com defeito) e checar violações de Anti-Downgrade/paridade.
  - Sincronia SemVer para `4.22.0` em [package.json](package.json), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D64`) e [README.md](README.md).

---

## [4.21.1] - 2026-12-07

### Alterado
- **Redesign Visual do Painel Local (`painel-html.mjs`):**
  - Aplicação do layout *Compact Console* em [painel-html.mjs](template/scripts/lib/painel-html.mjs) (`#0B141C`, `#57F1DB`, `#45DFA4`, `#CEBDFF`, `Space Grotesk`/`Geist`/`Space Mono`, `tabular-nums` e `.tabela-wrap` responsivo), validado visualmente em desktop (`1280x800`) e mobile (`375x812`).

---

## [4.21.0] - 2026-12-07

### Adicionado
- **Skill `preparar-prompt-ui` & Gerador Zero-Tokens (`fatia-35-gerador-prompt-ui-zero-tokens`, D63):**
  - Nova skill universal [preparar-prompt-ui/SKILL.md](template/.agents/skills/preparar-prompt-ui/SKILL.md) (`/preparar-prompt-ui` e `/prompt-stitch`) e utilitário CLI ESM zero-dependências [gerar-prompt-ui.mjs](template/scripts/gerar-prompt-ui.mjs) empacotando orientações + código literal de arquivos em `.agents/prompts-ui/<slug>.txt` (ignorado em [template/.gitignore](template/.gitignore) e [.gitignore](.gitignore)) com 0 tokens de saída copiando código e bloqueio de `.env*`.
  - Nova suíte [gerar-prompt-ui.test.mjs](tests/gerar-prompt-ui.test.mjs).

### Alterado
- **Gancho na `vistoria-ui`, Classificador, Guia Vivo, CI e Sincronia `v4.21.0` (`D63`):**
  - Geração automática de `.agents/prompts-ui/NN-slug.txt` na Etapa 2.3 de [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md); isenção de `scripts/gerar-prompt-ui.mjs` em [classificar-arquivos.mjs](template/scripts/lib/classificar-arquivos.mjs); atualização de [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (19 skills e §4.4), [template/AGENTS.md](template/AGENTS.md), [AGENTS.md](AGENTS.md), [template/README.md.jinja](template/README.md.jinja), [docs/arquitetura.md](docs/arquitetura.md) (§5), [.github/workflows/ci.yml](.github/workflows/ci.yml), [lefthook.yml](lefthook.yml), [package.json](package.json), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D63`) e [README.md](README.md).

---

## [4.20.0] - 2026-12-07

### Adicionado
- **Skill Exclusiva da Matriz para Auto-Desenvolvimento (`fatia-34-skill-autodesenvolvimento-matriz`, D62):**
  - Nova skill exclusiva da raiz [.agents/skills/auditar-governanca/SKILL.md](.agents/skills/auditar-governanca/SKILL.md) (`/auditar-governanca` e `/evoluir-governanca`, fora de `template/`), recomendando modelo de fronteira (`pro`) e orquestrando 3 subagentes *read-only* (*Pesquisador de Padrões & Ecossistema* com pesquisa web viva, *Auditor de Coerência, Qualidade de Skills & Redundância* e *Auditor Motor × Regra*), consolidando em `docs/relatorios/auditoria-governanca/AAAA-MM-DD/00-parecer-evolucao.md`.
  - Nova suíte [auditar-governanca-matriz.test.mjs](tests/auditar-governanca-matriz.test.mjs).

### Alterado
- **Índices da Matriz e Sincronia `v4.20.0` (`D62`):**
  - Registro em [AGENTS.md](AGENTS.md) (raiz), [docs/arquitetura.md](docs/arquitetura.md) (§5), [package.json](package.json), [template/constitution.md](template/constitution.md), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D62`) e [README.md](README.md).

---

## [4.19.0] - 2026-12-07

### Alterado
- **Granularidade Atômica de Tarefas no Gate 1 (`fatia-33-tarefas-atomicas-no-gate1`, D61):**
  - Padronizado em [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§2) e [template/constitution.md](template/constitution.md) (Artigo 8 §3) que o `tasks.md` de cada fatia seja estruturado em **4 a 8 tarefas atômicas** no formato **onde + o quê + como provar**, aumentando a fidelidade de execução por modelos menores com economia de cota.
  - Sincronia SemVer para `4.19.0` em [package.json](package.json), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D61`), [README.md](README.md) e nova suíte [tarefas-atomicas-gate1.test.mjs](tests/tarefas-atomicas-gate1.test.mjs).

---

## [4.18.0] - 2026-12-07

### Adicionado
- **Documento Persistente de Entregas com Trava Determinística (`fatia-32-documento-persistente-entregas`, D60):**
  - Pasta [template/docs/entregas/.gitkeep](template/docs/entregas/.gitkeep) protegida em `_skip_if_exists` (`docs/entregas/*.md`) no [copier.yml](copier.yml).
  - Módulo determinístico [auditar-entregas.mjs](template/scripts/lib/auditar-entregas.mjs) integrado ao [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs): bloqueia arquivamento de fatias `Via 2` (`openspec/changes/archive/...`) se faltar `docs/entregas/fatia-XX-<slug>.md` em linguagem natural e prática (`## O que mudou na prática`, `## Onde encontrar e como usar`, `## Como testar na prática`, mínimo 8 linhas úteis).
  - Nova suíte [documento-entregas.test.mjs](tests/documento-entregas.test.mjs).

### Alterado
- **Gate 2, Auditoria Forense, Guia Vivo e Sincronia `v4.18.0` (`D60`):**
  - Atualização de [template/constitution.md](template/constitution.md) (Artigo 8 §6), [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§1 `/fix` opcional e §6 Gate 2), [revisar-fatia/SKILL.md](template/.agents/skills/revisar-fatia/SKILL.md), [template/AGENTS.md](template/AGENTS.md), [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md), [template/README.md.jinja](template/README.md.jinja), [docs/arquitetura.md](docs/arquitetura.md) (§5), [.github/workflows/ci.yml](.github/workflows/ci.yml), [lefthook.yml](lefthook.yml), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D60`), [README.md](README.md) e [planejar-auditoria-skill.test.mjs](tests/planejar-auditoria-skill.test.mjs).

---

## [4.17.0] - 2026-12-07

### Adicionado
- **Skill Universal de Planejamento Pós-Auditoria (`fatia-31-planejamento-pos-auditoria`, D59):**
  - Nova skill [planejar-auditoria/SKILL.md](template/.agents/skills/planejar-auditoria/SKILL.md) (`/planejar-auditoria` e `/absorver-auditoria`) para ingerir relatórios em `docs/relatorios/` (`vistoria-ui`, `auditoria-produto`, `auditoria-seguranca`, `auditoria-ux`) sob congelamento de código, com leitura em 2 camadas e subagente *read-only* (`Planejador Pós-Auditoria`) agrupando achados aprovados em **Trilho Rápido** (`Via 1b`/`Via 1a /fix`/`Via 1.5`) e **Trilho Evolutivo** (`Via 2` no Mapa Macro + no máximo 1 fatia imediata ou subfatia, sem pré-fabricação no escuro).
  - Nova suíte [planejar-auditoria-skill.test.mjs](tests/planejar-auditoria-skill.test.mjs).

### Alterado
- **Encadeamento, Guia Vivo, CI Copier e Sincronia `v4.17.0` (`D59`):**
  - Ponteiros em [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md) e [auditoria-produto/SKILL.md](template/.agents/skills/auditoria-produto/SKILL.md); atualização de [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (18 skills), [template/AGENTS.md](template/AGENTS.md), [AGENTS.md](AGENTS.md), [template/README.md.jinja](template/README.md.jinja), job Copier em [.github/workflows/ci.yml](.github/workflows/ci.yml), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D59`), [README.md](README.md) e flexibilização `4.16.0+` em [painel-projeto.test.mjs](tests/painel-projeto.test.mjs).

---

## [4.16.0] - 2026-12-06

### Adicionado
- **Painel Web Local de Métricas Git e Tokens (`fatia-30-painel-local-metricas-git`, D58):**
  - Motor zero-dependências [metricas-git.mjs](template/scripts/lib/metricas-git.mjs) e renderizador [painel-html.mjs](template/scripts/lib/painel-html.mjs) servidos por [painel-projeto.mjs](template/scripts/painel-projeto.mjs) em `127.0.0.1` com atualização ao vivo (F5 / `GET /api/metricas`), flag `--json` e encerramento gracioso (`POST /api/encerrar`).
  - Atalhos Windows [template/abrir-painel.bat](template/abrir-painel.bat) e [abrir-painel.bat](abrir-painel.bat) + comando `npm run painel`, além da suíte [painel-projeto.test.mjs](tests/painel-projeto.test.mjs).

### Alterado
- **Classificador, Documentação Viva e Sincronia `v4.16.0` (`D58`):**
  - Inclusão de `scripts/painel-projeto.mjs` em [classificar-arquivos.mjs](template/scripts/lib/classificar-arquivos.mjs), registro em [docs/arquitetura.md](docs/arquitetura.md) (§5) e [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (§4.4), sincronia SemVer para `4.16.0` e flexibilização `4.15+` em [feedback-governanca.test.mjs](tests/feedback-governanca.test.mjs).

---

## [4.15.0] - 2026-12-06

### Adicionado
- **Feedback Empírico Automático para a Governança (`fatia-29-feedback-empirico-governanca`, D57):**
  - Regra condicional no Gate 2 ([ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) §6 e [template/constitution.md](template/constitution.md) Artigo 8 §6): quando a própria governança causar erro, falso positivo ou ambiguidade, o agente resolve localmente sem interromper a tarefa e gera `docs/relatorios/feedback-governanca/AAAA-MM-DD-<slug>.md` (com versão/perfil, problema literal, contorno e sugestão para a matriz).
  - Registro em [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (§4.4) e nova suíte [feedback-governanca.test.mjs](tests/feedback-governanca.test.mjs).

### Alterado
- **Sincronia `v4.15.0` (`D57`):**
  - Atualização de [package.json](package.json), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D57`), [README.md](README.md) e flexibilização `4.14+` em [revisar-conhecimento-skill.test.mjs](tests/revisar-conhecimento-skill.test.mjs).
  - Persistência integral dos 3 pareceres individuais dos subagentes (`01-parecer-mercado-concorrencia.md`, `02-parecer-arquiteto-critico.md`, `03-parecer-coerencia-contradicoes.md`) junto ao `00-parecer-consolidado.md` em [revisar-conhecimento/SKILL.md](template/.agents/skills/revisar-conhecimento/SKILL.md).

---

## [4.14.0] - 2026-12-05

### Adicionado
- **Skill Universal de Revisão Crítica do Livro de Conhecimento (`fatia-28-revisao-critica-conhecimento`, D56):**
  - Nova skill [revisar-conhecimento/SKILL.md](template/.agents/skills/revisar-conhecimento/SKILL.md) (`/revisar-conhecimento` e `/auditar-conhecimento`) recomendando explicitamente o modelo mais capaz disponível (`pro` / frontier), com congelamento durante a auditoria e **Painel Paralelo de 3 Subagentes *Read-Only*** (*Estrategista de Mercado & Concorrência* com pesquisa web viva e veredito honesto se tem futuro, *Arquiteto Crítico* anti-vícios leigos + impacto em `openspec/roadmap.md`, e *Auditor de Coerência & Contradições*), consolidando em `docs/relatorios/revisao-conhecimento/AAAA-MM-DD/00-parecer-consolidado.md` e aplicando mudanças no livro somente com permissão humana.
  - Nova suíte [revisar-conhecimento-skill.test.mjs](tests/revisar-conhecimento-skill.test.mjs).

### Alterado
- **Ponteiro, Guia Vivo, Índices, CI e Sincronia `v4.14.0`:**
  - Ponteiro em [sintetizar-conhecimento/SKILL.md](template/.agents/skills/sintetizar-conhecimento/SKILL.md), catálogo em [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (17 skills), [template/AGENTS.md](template/AGENTS.md), [AGENTS.md](AGENTS.md), [template/README.md.jinja](template/README.md.jinja), job Copier em [.github/workflows/ci.yml](.github/workflows/ci.yml), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D56`), [README.md](README.md) e flexibilização `4.13+` em [validacao-visual-na-fatia.test.mjs](tests/validacao-visual-na-fatia.test.mjs).
  - Refinamento em [revisar-conhecimento/SKILL.md](template/.agents/skills/revisar-conhecimento/SKILL.md) para cruzar também `docs/arquitetura.md`, schemas e rotas reais em projetos já iniciados, gerando a seção **Impacto no Código Existente & Consertos Emergentes** no parecer consolidado.

---

## [4.13.0] - 2026-12-05

### Adicionado
- **Validação Visual e Interativa Preventiva na Fatia (`fatia-27-validacao-visual-e-interativa-na-fatia`, D55):**
  - **Intenção Visual no Gate 1:** [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) passa a exigir declaração de **Intenção Visual** (hierarquia da tela, tokens/componentes e anti-AI-slop) em `design.md` quando a fatia criar ou alterar UI.
  - **Prova de Runtime Visual + Interativa Pré-Gate 2:** [template/constitution.md](template/constitution.md) (Artigo 2 §7), [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (§1 e §6) e [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§8) passam a exigir inspeção visual real (desktop `1280px+` e mobile `320px/375px`, anti-AI-slop) **e** exercício interativo de botões, formulários (vazio/inválido), modais (`Escape`), toasts e estados assíncronos apenas nas rotas/componentes alterados pela fatia, priorizando **Chrome/Chromium local** (Playwright MCP/CLI) → driver nativo do harness → Honestidade Radical pedindo configuração ao usuário.
  - Nova suíte [validacao-visual-na-fatia.test.mjs](tests/validacao-visual-na-fatia.test.mjs).

### Alterado
- **Paridade no Inspetor Forense, Guia Vivo e Sincronia `v4.13.0`:**
  - Atualização de [revisar-fatia/SKILL.md](template/.agents/skills/revisar-fatia/SKILL.md), [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md), [template/AGENTS.md](template/AGENTS.md), [package.json](package.json), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D55`), [README.md](README.md) e flexibilização SemVer em [guia-skills-e-documentos.test.mjs](tests/guia-skills-e-documentos.test.mjs).

---

## [4.12.0] - 2026-12-02

### Adicionado
- **Guia Vivo de Skills & Documentos com Trava Bidirecional (`fatia-26-guia-skills-documentos-e-trava-cobertura`, D54):**
  - Novo guia em fonte única [guia-skills-e-documentos.md](template/docs/guia-skills-e-documentos.md) (mantido fora de `_skip_if_exists` no [copier.yml](copier.yml) para propagação automática via `copier update`), reunindo Cola Rápida, Fluxograma Mermaid, Catálogo das 16 skills agrupadas por fase e Mapa Completo de documentos, regras, relatórios sob demanda e artefatos efêmeros.
  - Nova suíte [guia-skills-e-documentos.test.mjs](tests/guia-skills-e-documentos.test.mjs) aplicando trava determinística bidirecional no `npm test`, Lefthook e CI contra qualquer skill, rule ou documento órfão e contra ponteiros mortos.

### Alterado
- **Índices, CI Copier e Sincronia SemVer `v4.12.0`:**
  - Registro do guia em [template/AGENTS.md](template/AGENTS.md) (bloco gerenciado `<= 130` linhas), [template/README.md.jinja](template/README.md.jinja), [README.md](README.md), [AGENTS.md](AGENTS.md) e verificação explícita no job Copier de [.github/workflows/ci.yml](.github/workflows/ci.yml).
  - Sincronia `v4.12.0` em [package.json](package.json), [template/constitution.md](template/constitution.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D54`) e flexibilização SemVer em [auditoria-produto-skill.test.mjs](tests/auditoria-produto-skill.test.mjs).

---

## [4.11.0] - 2026-12-02

### Adicionado
- **Skill Universal de Auditoria de Produto com Viés de Mercado (`fatia-25-auditoria-produto-vies-mercado`, D53):**
  - Nova skill [auditoria-produto/SKILL.md](template/.agents/skills/auditoria-produto/SKILL.md) (`/auditar-produto`) com congelamento estrito de código, **Fase 0** de alinhamento de negócio/maturidade (**MVP inicial** vs. **produto em escala**) e 2–5 concorrentes completados por pesquisa web viva.
  - **Fase 1** reaproveitando o dossiê mais recente de `docs/relatorios/vistoria-ui/` (ou navegação leve com `docs/relatorios/auditoria-produto/**/prints/` ignorado em [template/.gitignore](template/.gitignore)) + schemas/models físicos.
  - **Painel Paralelo de 4 Papéis *read-only*** (com fallback sequencial em CLIs): `Estrategista de Mercado & Benchmark` (`02-benchmark-mercado.md`), `Arquiteto de Informação & Navegação` (`01-mapa-de-navegacao.md` com Mermaid, tabela `De → Para → Por quê`, separação Operacional vs. Configuracional vs. Analítico e clareza de Dia 1/mobile), `Analista de Fluxos & Relatórios` (`03-fluxos-e-relatorios.md`) e `Analista de Dados & Instrumentação` (**Inventário de Dados em 3 Eixos** em `04-inventario-de-dados.md` e plano de eventos encadeado com `/auditar-ux` em `05-plano-de-eventos.md`, respeitando LGPD e autorização para banco real).
  - Síntese `00-resumo-executivo.md` com **Placar de Maturidade (`0–10`)**, resolução de tensões entre papéis e até 10 propostas em 3 faixas (`Ouro Barato`, `Lacunas Críticas`, `Apostas V2`) roteadas para `openspec/radar-oportunidades.md`, `/refinar` ou `/fatiar`, mais nova suíte [auditoria-produto-skill.test.mjs](tests/auditoria-produto-skill.test.mjs).

### Alterado
- **Refinamento de Benchmark e Eventos em `auditoria-produto`:** incorporação da separação **Tier 1 (diretos) vs. Tier 2 (adjacentes)** + *white space* no benchmark e da regra **"Medir para Decidir, não por Vaidade"** no plano de eventos em [auditoria-produto/SKILL.md](template/.agents/skills/auditoria-produto/SKILL.md) e [auditoria-produto-skill.test.mjs](tests/auditoria-produto-skill.test.mjs).
- **Encadeamento da Esteira de Produto, Índices e Sincronia SemVer `v4.11.0`:**
  - Ponteiros de encadeamento em [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md) e [explorar-produto/SKILL.md](template/.agents/skills/explorar-produto/SKILL.md) consolidando `/vistoria-ui` → `/auditar-produto` → `/auditar-ux` → `/explorar` → `/fatiar`.
  - Registro da skill e comando em [template/AGENTS.md](template/AGENTS.md) (bloco gerenciado `<= 130` linhas), [AGENTS.md](AGENTS.md), [template/README.md.jinja](template/README.md.jinja) e [.github/workflows/ci.yml](.github/workflows/ci.yml).
  - Sincronia `v4.11.0` em [package.json](package.json), [template/constitution.md](template/constitution.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D53`), [README.md](README.md) e flexibilização SemVer em [vistoria-ui-skill.test.mjs](tests/vistoria-ui-skill.test.mjs).

---

## [4.10.0] - 2026-12-02

### Adicionado
- **Skill Universal de Vistoria Visual, Interativa e Anti-AI-Slop (`fatia-24-vistoria-ui-visual-e-anti-slop`, D52):**
  - Nova skill [vistoria-ui/SKILL.md](template/.agents/skills/vistoria-ui/SKILL.md) (`/vistoria-ui` e `/auditar-ui`) com congelamento estrito de código durante a vistoria e driver agnóstico de navegador (ferramenta/subagente nativo → Playwright MCP → Playwright/CLI).
  - Fluxo em 3 Fases com checkpoint incremental em `docs/relatorios/vistoria-ui/AAAA-MM-DD/` (`01-mapa-de-rotas.md`, `paginas/NN-slug.md` e `00-resumo-executivo.md`), **Coleta Única** sequencial no navegador + **Painel Paralelo de 3 Papéis Especialistas *read-only*** (`Diretor de Design & Anti-AI-Slop / Distill`, `Auditor de QA Funcional & Copy/UX`, `Auditor de Segurança de UI & Acessibilidade`), fallback sequencial para CLIs, regra **"Abrir sim, confirmar destrutivo não"**, placar `Qualidade & Clareza` vs. `AI Slop` e plano roteado (`Via 1a`, `Via 1b`, `Via 1.5`, `Via 2`).
  - Blindagem de capturas visuais em [template/.gitignore](template/.gitignore) (`docs/relatorios/vistoria-ui/**/prints/`) e nova suíte [vistoria-ui-skill.test.mjs](tests/vistoria-ui-skill.test.mjs).

### Modificado
- **Sincronia SemVer `v4.10.0`, Índices e Suíte de Testes:**
  - Registro da skill e comandos em [template/AGENTS.md](template/AGENTS.md), [AGENTS.md](AGENTS.md), [template/README.md.jinja](template/README.md.jinja) e [.github/workflows/ci.yml](.github/workflows/ci.yml), mantendo o bloco gerenciado de `template/AGENTS.md` com `<= 130` linhas.
  - Sincronia `v4.10.0` em [package.json](package.json), [template/constitution.md](template/constitution.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) (`D52`) e [README.md](README.md).
  - Ajuste em [template-docs.test.mjs](tests/template-docs.test.mjs) (`docs/relatorios/`) e flexibilização de regex de versão (`4.10.0+`) em [hierarquia-e-maturidade.test.mjs](tests/hierarquia-e-maturidade.test.mjs), [hardening-producao.test.mjs](tests/hardening-producao.test.mjs) e [calibracao-empirica.test.mjs](tests/calibracao-empirica.test.mjs).

---

## [4.9.0] - 2026-11-28

### Adicionado
- **Calibração Empírica Pós-Uso Real e `.gitattributes` LF/CRLF (`fatia-23-calibracao-empirica-e-anti-diluicao`, D51):**
  - Novo arquivo `.gitattributes` na raiz da matriz e em [template/.gitattributes](template/.gitattributes) (fora de `_skip_if_exists` no [copier.yml](copier.yml) e verificado em [.github/workflows/ci.yml](.github/workflows/ci.yml)), padronizando `eol=lf` para scripts/Markdown/YAML/JSON/código e `eol=crlf` para `.ps1`/`.bat`/`.cmd` para eliminar avisos de fim de linha no Windows.
  - Novo helper `extrairPonteirosMarkdown` + `ehPonteiroDeDisco` em [sensores-indices.mjs](template/scripts/lib/sensores-indices.mjs) e nova suíte [calibracao-empirica.test.mjs](tests/calibracao-empirica.test.mjs), além do registro da Decisão `D51` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Corrigido
- **Falsos Positivos em Sensores Markdown (`sensores-indices.mjs` e `sensores-maturidade.mjs`):**
  - Suporte a itens de lista (`-` / `*`) em `docs/catalogo-reuso.md` tanto em `verificarSensorCatalogoReuso` ([sensores-maturidade.mjs](template/scripts/lib/sensores-maturidade.mjs)) quanto em `verificarSensorAntiApodrecimentoCatalogo`, ignorando blocos de código cercados.
  - Filtro `ehPonteiroDeDisco` na auditoria de `docs/arquitetura.md §5`, exigindo `/` ou arquivo raiz conhecido/existente no disco e eliminando bloqueios falsos em SemVer (`v4.8.0`), expressões (`req.body`) e basenames soltos descritivos.

### Modificado
- **Calibração Fullstack/MVP, Flexibilização OpenSpec e Anti-Diluição Real em `template/AGENTS.md`:**
  - Enxugamento legível do bloco gerenciado de [template/AGENTS.md](template/AGENTS.md) (`<= 130` linhas, foco em Faixa 1 `P0` + ponteiro para [template/constitution.md](template/constitution.md)).
  - Calibração do Artigo 2.7 / [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md) (suíte E2E real como Prova de Runtime `web-ui`), Artigo 1.2 / [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) §10 (consumo tipado em monólitos fullstack sem `safeParse` redundante em todo `GET`) e Artigo 7.6 / [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) §8 (`/health`/`/api/saude` + zero PII obrigatórios desde o início; `requestId` distribuído e `/ready` proporcionais à escala/deploy).
  - Ampliação de sinônimos PT-BR/EN em [auditar-openspec.mjs](template/scripts/lib/auditar-openspec.mjs) mantendo o bloqueio estrutural D18/D32, e atualização de [docs/arquitetura.md](docs/arquitetura.md), [README.md](README.md), [package.json](package.json), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [hierarquia-e-maturidade.test.mjs](tests/hierarquia-e-maturidade.test.mjs) e [hardening-producao.test.mjs](tests/hardening-producao.test.mjs).

---

## [4.8.0] - 2026-11-28

### Adicionado
- **Hardening de Produção: Banco, Observabilidade, CI CVEs e Contratos (`fatia-22-hardening-producao-banco-observabilidade-ci-contratos`, D50):**
  - Novo Artigo 7.6 na [template/constitution.md](template/constitution.md) instituindo **Observabilidade Mínima de Produção** (logs JSON estruturados sem PII/segredos, `requestId` e endpoint `/health` + `/ready`), além do reforço de migrações zero-downtime (*expand-and-contract*) e seeds idempotentes no Artigo 7.2 e contratos tipados ponta-a-ponta como fonte única no Artigo 1.2.
  - Novas seções operacionais em [backend-seguranca-dados.md.jinja](template/.agents/rules/backend-seguranca-dados.md.jinja) (§7 *Expand-and-Contract* & Seeds Idempotentes, §8 Observabilidade Mínima, §9 Contratos Tipados Fonte Única, com `globs` ampliados para `**/*.sql`, `**/seed*`, `**/seeds/**` e `**/schemas/**`) e em [web-ui-pwa.md.jinja](template/.agents/rules/web-ui-pwa.md.jinja) (§10 Consumo de Contratos Tipados sem DTO duplicado à mão nem `res.json() as ...`).
  - Suíte automatizada [hardening-producao.test.mjs](tests/hardening-producao.test.mjs) e registro da Decisão `D50` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Modificado
- **CI Poliglota sem `|| true` Cego, Runbook, Skills e SemVer `v4.8.0`:** Atualizado [template/.github/workflows/ci.yml](template/.github/workflows/ci.yml) para auditoria Node *lockfile-aware* (`npm`/`pnpm`/`yarn`) bloqueando `critical` com `::warning::` em `high`, `uv run alembic check` condicionado a `$DATABASE_URL` sem `|| true`, e `uv run pip-audit` + `cargo audit` sem `|| true`; atualizados [runbook.md](template/docs/runbook.md), [revisar-fatia/SKILL.md](template/.agents/skills/revisar-fatia/SKILL.md), [auditoria-seguranca/SKILL.md](template/.agents/skills/auditoria-seguranca/SKILL.md), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [template/AGENTS.md](template/AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [package.json](package.json), [README.md](README.md) e [hierarquia-e-maturidade.test.mjs](tests/hierarquia-e-maturidade.test.mjs).

---

## [4.7.0] - 2026-11-27

### Adicionado
- **Hierarquia Constitucional Anti-Diluição e Sensores de Maturidade (`fatia-21-hierarquia-constitucional-e-sensores-maturidade`, D49):**
  - Nova tabela `## Hierarquia Constitucional (3 Faixas de Severidade — Anti-Diluição)` e selos explícitos `[Faixa 1 — Crítico]`, `[Faixa 2 — Engenharia]` e `[Faixa 3 — Processo]` nos 14 Artigos de [template/constitution.md](template/constitution.md) (preservando ordem 1–14 e 100% do rigor desde o 1º commit).
  - Novo módulo puro ESM zero-dependências [sensores-maturidade.mjs](template/scripts/lib/sensores-maturidade.mjs) integrado a [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs), emitindo avisos determinísticos não-bloqueantes `[AVISO MATURIDADE]` para catálogo de reúso (`>= 5` arquivos UI/jogo), matriz de requisitos (`>= 4` fatias arquivadas ou `>= 5` capítulos em `docs/conhecimento/`) e runbook operacional (infra/deploy com placeholders), suprimidos na fundação.
  - Suíte automatizada [hierarquia-e-maturidade.test.mjs](tests/hierarquia-e-maturidade.test.mjs) e registro da Decisão `D49` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Modificado
- **Espelhamento das Faixas, Pipeline e SemVer `v4.7.0`:** Atualizados [template/AGENTS.md](template/AGENTS.md), [lefthook.yml](lefthook.yml), [.github/workflows/ci.yml](.github/workflows/ci.yml), [docs/arquitetura.md](docs/arquitetura.md) (§5), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [package.json](package.json), [README.md](README.md) e [depuracao-e-prova-runtime.test.mjs](tests/depuracao-e-prova-runtime.test.mjs).

---

## [4.6.0] - 2026-11-27

### Adicionado
- **Depuração Sistemática (`/debug`) e Prova de Runtime Pré-Gate 2 (`fatia-20-depuracao-sistematica-e-prova-de-runtime`, D48):**
  - Nova skill universal [depuracao-sistematica/SKILL.md](template/.agents/skills/depuracao-sistematica/SKILL.md) (`/debug`) com congelamento estrito de código durante a investigação, protocolo científico em 4 fases (Reprodução Determinística → Coleta de Evidência Real → Hipótese Única & Prova de Causa Raiz → Roteamento Proporcional) e gatilho duplo (manual + automático na 2ª falha seguida antes da 3ª tentativa do Circuit Breaker).
  - Novo Artigo 2.7 na [template/constitution.md](template/constitution.md) instituindo **Prova de Runtime Pré-Gate 2** adaptada por perfil (`web-ui`, `api-backend`, `cli-biblioteca`, `desktop`, `mobile`, `jogo`) com cláusula de Honestidade Radical para ambientes restritos.
  - Suíte automatizada [depuracao-e-prova-runtime.test.mjs](tests/depuracao-e-prova-runtime.test.mjs) e registro da Decisão `D48` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Modificado
- **Acoplamento `/debug`, Prova de Runtime e SemVer `v4.6.0`:** Atualizados [template/constitution.md](template/constitution.md) (Artigo 8.6 e Artigo 9), [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md), [revisar-fatia/SKILL.md](template/.agents/skills/revisar-fatia/SKILL.md), [pull_request_template.md](template/.github/pull_request_template.md), [template/AGENTS.md](template/AGENTS.md), [AGENTS.md](AGENTS.md), [template/README.md.jinja](template/README.md.jinja), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [.github/workflows/ci.yml](.github/workflows/ci.yml), [package.json](package.json) e [README.md](README.md).

---

## [4.5.0] - 2026-11-27

### Adicionado
- **Blindagem do Motor, Agregador de Erros e Fechamento Atômico (`fatia-19-blindagem-motor-agregador-e-gate2-atomico`, D47):**
  - Novos módulos puros ESM zero-dependências sob `template/scripts/lib/` (todos ≤ 350 linhas úteis): [git-diff-helper.mjs](template/scripts/lib/git-diff-helper.mjs), [auditar-openspec.mjs](template/scripts/lib/auditar-openspec.mjs), [sensores-codigo.mjs](template/scripts/lib/sensores-codigo.mjs) e [sensores-indices.mjs](template/scripts/lib/sensores-indices.mjs).
  - Agregação completa de violações em [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) (reduzido de 1.205 para ≤ 350 linhas úteis), listando todas as infrações numa única execução sem `process.exit(1)` precoce.
  - Bloco `[GOVERNANÇA] VÁLVULAS DE ESCAPE ATIVAS NO DIFF` no auditor determinístico e exigência de destaque explícito de válvulas (`mock-banco-justificado`, `arquivo-extenso-justificado`) no Gate 2.
  - Suíte automatizada [blindagem-motor-e-agregador.test.mjs](tests/blindagem-motor-e-agregador.test.mjs) e registro da Decisão `D47` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Modificado
- **Ordem Atômica no Fechamento do Gate 2 & SemVer `v4.5.0`:** Atualizados [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md), [template/AGENTS.md](template/AGENTS.md) e [template/constitution.md](template/constitution.md) para executar `openspec/matriz-requisitos.md` + `openspec archive` + `[x]` em `openspec/roadmap.md` **antes** de `git add`/`git commit`; atualizados [package.json](package.json), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [README.md](README.md), [docs/arquitetura.md](docs/arquitetura.md) (§5), [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

### Corrigido
- **Bloqueio Efetivo de `.env*` em `PreToolUse`:** Adicionadas ferramentas de leitura (`read_file`, `view_file`, `Read`) ao `matcher` de [template/.agents/hooks.json](template/.agents/hooks.json) e [.agents/hooks.json](.agents/hooks.json), garantindo acionamento real do bloqueio em [hook-agente.mjs](template/scripts/hook-agente.mjs).
- **Paridade Real do Modo `--ci` (`HEAD~1..HEAD`):** Corrigidos [classificar-cerimonia.mjs](template/scripts/lib/classificar-cerimonia.mjs), o sensor Anti-Monólito em [sensores-codigo.mjs](template/scripts/lib/sensores-codigo.mjs) e o sensor reverso de [auditar-matriz-requisitos.mjs](template/scripts/lib/auditar-matriz-requisitos.mjs) para inspecionar `HEAD~1..HEAD` no CI mesmo com staging vazio.

---

## [4.4.0] - 2026-11-26

### Adicionado
- **Conselho Evolutivo de Produto (`fatia-18-conselho-evolutivo-de-produto`, D46):**
  - Evolução da skill [explorar-produto/SKILL.md](template/.agents/skills/explorar-produto/SKILL.md) (`/explorar` + alias `/evoluir`) para um painel paralelo de **3 Subagentes Especialistas (*read-only*)** (`Produto & Mercado`, `Arquiteto Evolutivo`, `UX & Jornada`, com fallback sequencial em CLIs), contrato conciso (≤ 25 linhas / ≤ 3 achados com `[fonte]`), Síntese Crítica em 4 Quadrantes (teto de 8–10 propostas, artefato `exploracao-produto-YYYY-MM-DD.md`) e 4 Saídas Oficiais (`docs/conhecimento/`, `Mapa Macro` + `openspec/matriz-requisitos.md` ou `refinar-ideia`/`Via 1.5`, `openspec/radar-oportunidades.md` e `Fora de Escopo`).
  - Nova seção `## 4. Evoluções e Refatorações Estruturais Estacionadas` em [radar-oportunidades.md.jinja](template/openspec/radar-oportunidades.md.jinja).
  - Suíte automatizada [explorar-produto-skill.test.mjs](tests/explorar-produto-skill.test.mjs) e registro da Decisão `D46` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Modificado
- **Fronteira Divergente vs. Convergente & SemVer `v4.4.0`:** Atualizados [template/constitution.md](template/constitution.md) (Artigo 8.3 diferenciando `/explorar`/`/evoluir` sob demanda de `/fatiar` convergente), [template/AGENTS.md](template/AGENTS.md), [AGENTS.md](AGENTS.md), [project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md) e [package.json](package.json).

---

## [4.3.0] - 2026-11-26

### Adicionado
- **Matriz de Rastreabilidade End-to-End (`fatia-17-matriz-rastreabilidade-end-to-end`, D45):**
  - Novo template [matriz-requisitos.md.jinja](template/openspec/matriz-requisitos.md.jinja) protegido em `_skip_if_exists` no [copier.yml](copier.yml), conectando requisitos (`REQ-01..NN`) de `docs/conhecimento/` ao Mapa Macro (`openspec/roadmap.md`), fatias (`openspec/changes/`), specs (`openspec/specs/`) e provas reais de teste em disco.
  - Novo auditor determinístico zero-dependências [auditar-matriz-requisitos.mjs](template/scripts/lib/auditar-matriz-requisitos.mjs) (100% *opt-in*, ≤ 350 linhas úteis) integrado a [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) respeitando a catraca anti-monólito, cobrindo 6 regras: anti-preguiça, IDs únicos `REQ-XX`, 4 status canônicos (`[ ] Pendente`, `[~] Em andamento`, `[x] Entregue`, `[-] Descartado`), anti-apodrecimento em `Fonte`, anti-teatro `[x]` → prova real + sensor reverso de remoção/renomeação e trava de `openspec/changes/archive/` (além de aviso `[AVISO MATRIZ]`).
  - Telemetria enxuta de 1 linha (`[MATRIZ REQUISITOS] Total: ... | Entregues: ... | Em andamento: ... | Pendentes: ... | Descartados: ...`) no `SessionStart` via [hook-agente.mjs](template/scripts/hook-agente.mjs).
  - Nova cláusula constitucional **Artigo 12.6** em [template/constitution.md](template/constitution.md), suíte automatizada [auditar-matriz-requisitos.test.mjs](tests/auditar-matriz-requisitos.test.mjs) (10 cenários) e Decisão `D45` em [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md).

### Modificado
- **Sincronia de Rastreabilidade nas Skills e Documentação Viva (`v4.3.0`):** Atualizados [template/AGENTS.md](template/AGENTS.md), [template/README.md.jinja](template/README.md.jinja), [template/openspec/project.md.jinja](template/openspec/project.md.jinja), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [sintetizar-conhecimento/SKILL.md](template/.agents/skills/sintetizar-conhecimento/SKILL.md), [planejar-proxima-fatia/SKILL.md](template/.agents/skills/planejar-proxima-fatia/SKILL.md), [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md), [refinar-ideia/SKILL.md](template/.agents/skills/refinar-ideia/SKILL.md), [mesa-de-descoberta/SKILL.md](template/.agents/skills/mesa-de-descoberta/SKILL.md), [revisar-fatia/SKILL.md](template/.agents/skills/revisar-fatia/SKILL.md), [docs/arquitetura.md](docs/arquitetura.md), [package.json](package.json), [lefthook.yml](lefthook.yml) e [.github/workflows/ci.yml](.github/workflows/ci.yml).

### Corrigido
- **Commit de Fundação (Marco 1 / Gate 0) em `validar-commit-msg.mjs`:** Extraída a função `ehCommitDeFundacao(listaArquivos, cwd)` para [classificar-cerimonia.mjs](template/scripts/lib/classificar-cerimonia.mjs) (reutilizada por [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) e `validarCerimoniaNoCommit`), liberando commits de Marco 1 (`feat(fundacao): ...`) mesmo com histórico Git prévio, `package.json` inédito e `### Adicionado` no `CHANGELOG.md` enquanto `openspec/changes/archive/` estiver vazio.
- **Compatibilidade Windows + Lefthook v2.2.2 em `template/lefthook.yml`:** Substituídos os one-liners `node -e "..."` com aspas aninhadas e `: ` em YAML plano pelo executor portátil [lefthook-runner.mjs](template/scripts/lib/lefthook-runner.mjs) (`skip-gitleaks`, `skip-openspec`, `skip-typecheck`, `unit-tests`, `skip-unit-tests` e `pre-push`), eliminando erros de parse YAML no `lefthook install` e quebras no `sh.exe -c`.
- **Sensor Anti-Apodrecimento com pacotes npm escopados (`@escopo/nome`):** Atualizada `extrairPonteirosTabelaMarkdown` em [verificar-governanca.mjs](template/scripts/verificar-governanca.mjs) para ignorar identificadores de pacotes npm escopados (ex.: `` `@base-ui/react` ``) e URLs HTTP(S) entre crases em tabelas de `docs/catalogo-reuso.md` e `docs/arquitetura.md §5`.

---

## [4.2.0] - 2026-11-24

### Adicionado
- **Fatiamento Cirúrgico Just-in-Time com Subagente Arquiteto-Fatiador (`fatia-16-fatiamento-cirurgico-just-in-time`, D44):**
  - Nova skill universal [planejar-proxima-fatia/SKILL.md](template/.agents/skills/planejar-proxima-fatia/SKILL.md) (`/fatiar` e `/planejar-fatia`), acionada manualmente ou automaticamente por `/proxima-fatia` (quando não houver fatia `[ ] Pendente` em `openspec/roadmap.md`) e ao concluir o Gate 2, mantendo congelamento estrito de código e delegando a inspeção simultânea do livro/documentação e do código real (schema, migrações, rotas, testes) a um subagente *read-only* (`Fatiador Cirúrgico`, com fallback em CLIs sem subagentes) sob 4 critérios decisórios (prontidão de dependências, coesão cirúrgica, desbloqueio estrutural e anti-miopia) + alinhamento curto `grill-me` (`➡️`).
  - Novo layout em 3 camadas em [roadmap.md.jinja](template/openspec/roadmap.md.jinja): `## 1. Invariantes Globais do Gate 0`, `## 2. Mapa Macro de Capacidades` e `## 3. Fila Executável de Fatias (Rolling Wave Cirúrgico)` gerando apenas `### [ ] fatia-01-fundacao` no Gate 0.
  - Suíte `tests/planejar-proxima-fatia.test.mjs` validando contrato completo da skill, layout de 3 camadas, integração nas skills e Constituição, sincronia SemVer `4.2.0`, registro de `D44` e retrocompatibilidade de `template/scripts/verificar-governanca.mjs --staged` para projetos legados e novos.

### Modificado
- **Adoção do Modelo Híbrido (Mapa Macro + Fatiamento Cirúrgico Just-in-Time):** Atualizadas [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md), [catalogo-stacks.md](template/.agents/skills/inicializar-stack/references/catalogo-stacks.md), [sintetizar-conhecimento/SKILL.md](template/.agents/skills/sintetizar-conhecimento/SKILL.md), [mesa-de-descoberta/SKILL.md](template/.agents/skills/mesa-de-descoberta/SKILL.md), [ciclo-especificacao/SKILL.md](template/.agents/skills/ciclo-especificacao/SKILL.md), [template/constitution.md](template/constitution.md) (Artigos 8.2 e 8.3), [template/AGENTS.md](template/AGENTS.md), [template/README.md.jinja](template/README.md.jinja), [template/openspec/project.md.jinja](template/openspec/project.md.jinja), [AGENTS.md](AGENTS.md), [.github/workflows/ci.yml](.github/workflows/ci.yml), [00_INDICE_E_DECISOES.md](00_INDICE_E_DECISOES.md) e [README.md](README.md).

---

## [4.1.1] - 2026-11-23

### Corrigido
- **`template/scripts/verificar-governanca.mjs` (`--staged` vs `CI=true`):** Garantida a precedência explícita de `--staged` sobre `process.env.CI === 'true'`, e isolado o ambiente `CI=false` nos helpers dos testes de *pre-commit* em `tests/*.test.mjs` além do step Copier em `.github/workflows/ci.yml`, destravando `npm test` no GitHub Actions.

---

## [4.1.0] - 2026-11-22

### Corrigido
- **`copier.yml` (`perfis_projeto` + `_exclude`):** Ativado `multiselect: true` em `perfis_projeto` com lista padrão válida (`["web-ui", "api-backend"]`), corrigindo `ValueError` em `uvx copier copy --defaults`, e adicionado `_exclude` condicional para evitar geração de arquivos 0 bytes em `.agents/rules/`.
- **`template/docs/catalogo-reuso.md`:** Substituídos caminhos fictícios entre crases por placeholders em itálico sem crases, impedindo falso bloqueio de `verificar-governanca.mjs` no primeiro commit após instalação.
- **Consistência de Templates e Hooks:** Removidas referências legadas (`Governança v2`, `openspec/roadmap/`, `.claude/settings.json`), corrigida a numeração dinâmica `## 5` / `## 6` em `template/openspec/project.md.jinja`, comentadas variáveis opcionais em `template/.env.example`, tornado `template/.agents/hooks.json` resiliente ao `cwd` (raiz ou `.agents/`), adicionados globs `**/*.html` e `**/*.gs`, e incluída auditoria de `.gitignore` + exceções de stack em `mapear-brownfield/SKILL.md` e `template/AGENTS.md`.
- **Testes E2E Copier e CI:** Adicionada suíte `tests/copier-e2e-e-consistencia.test.mjs` validando `uvx copier copy --defaults` + `git add .` + `verificar-governanca.mjs`, e atualizado `.github/workflows/ci.yml`.

### Adicionado
- **Síntese de Conhecimento em Escala Map-Reduce (`fatia-15-sintese-de-conhecimento-map-reduce`, D43):**
  - Nova skill universal [sintetizar-conhecimento/SKILL.md](template/.agents/skills/sintetizar-conhecimento/SKILL.md) (`/sintetizar`) com congelamento estrito de código, triagem de volume (`≤ 8` capítulos por leitura direta vs. `> 8` arquivos ou materiais externos por extração **Map-Reduce** com subagentes *read-only* em paralelo), detector de contradições *cross-arquivos* com parada humana, rastreabilidade obrigatória de fontes + seção **Lacunas / Decisões Pendentes** e destilação em 2 camadas para `openspec/roadmap.md`.
  - Criação de `template/docs/conhecimento/materiais/.gitkeep` para insumos externos (exportações do NotebookLM, atas, specs brutas), atualização de [INDICE.md](template/docs/conhecimento/INDICE.md) e acionamento automático no Passo 3 de [mesa-de-descoberta/SKILL.md](template/.agents/skills/mesa-de-descoberta/SKILL.md) e Passo 2 de [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md).
  - Registro em `AGENTS.md`, `template/AGENTS.md` e `template/README.md.jinja`, validação no job Copier de `.github/workflows/ci.yml` e suíte `tests/sintetizar-conhecimento.test.mjs`.
- **Mesa de Descoberta Contínua e Livro de Conhecimento (`fatia-14-mesa-de-descoberta-e-livro-de-conhecimento`, D42):**
  - Nova skill universal [mesa-de-descoberta/SKILL.md](template/.agents/skills/mesa-de-descoberta/SKILL.md) (`/descobrir` e `/mesa`) **ativada automaticamente quando há ausência de produto/stack (Greenfield)** em conjunto com [inicializar-stack/SKILL.md](template/.agents/skills/inicializar-stack/SKILL.md) — além do acionamento manual — para sessões contínuas de perguntas (eixos progressivos sem teto artificial) e reflexão multi-especialista (`[Produto]`, `[Arquitetura]`, `[Dados & Escala]`, `[Segurança]`, `[UX]`, `[Negócio]` + painel paralelo *read-only* sob demanda) com congelamento estrito de código e separação de Fonte Única em relação a `openspec/specs/`.
  - Cristalização incremental autorizada pelo usuário em capítulos `.md` sob `docs/conhecimento/` (frontmatter YAML + links relativos Markdown prontos para NotebookLM, Obsidian e Mermaid) guiados por [template/docs/conhecimento/INDICE.md](template/docs/conhecimento/INDICE.md), com **trava anti-amnésia/anti-alucinação** exigindo leitura física de todos os capítulos consolidados antes de gerar `openspec/roadmap.md` no Gate 0, proteção `"docs/conhecimento/**"` em `_skip_if_exists` no `copier.yml` e ponte opcional para `openspec/roadmap.md`.
  - Registro nos índices (`AGENTS.md`, `template/AGENTS.md`, `template/README.md.jinja`), validação no job Copier de `.github/workflows/ci.yml` e suíte `tests/mesa-de-descoberta.test.mjs`.
- **Auto-Governança da Matriz / Dogfooding em Fonte Única (`fatia-13-autogovernanca-dogfooding`, D41):**
  - Criação da camada universal na raiz em fonte única (`AGENTS.md`, `.agents/hooks.json` apontando para `../template/scripts/hook-agente.mjs`, `.agents/rules/linear-mcp.md`, `.agents/rules/matriz-governanca.md`) e inclusão de `.agents/handoff.md` no `.gitignore`, sem duplicar `template/constitution.md` nem skills.
  - Refinamento de `template/scripts/lib/classificar-arquivos.mjs` para remover a isenção cega de `template/` (passando a isentar apenas templates/docs `.md`/`.jinja`/`.yml`/`.json` e auditar `template/scripts/*.mjs` como código de produção) e inclusão de `CLAUDE_PROJECT_DIR` em `variaveisIgnoradas` no `verificar-governanca.mjs` dentro da catraca anti-monólito.
  - Documentação viva da matriz na raiz (`docs/arquitetura.md` com §5 Mapa Físico, `docs/particularidades.md`, `docs/runbook.md`, `docs/aprendizados.md`), alinhamento de `openspec/config.yaml` ao perfil `cli-biblioteca` e ativação de `verificar-governanca.mjs` no `lefthook.yml` e `.github/workflows/ci.yml` (`--ci`, `fetch-depth: 2` e checagem de `docs/runbook.md` / `auditoria-seguranca/SKILL.md` no Copier).
  - Suíte `tests/autogovernanca-dogfooding.test.mjs` elevando a cobertura para 99 testes verdes.
- **Pesquisa Viva Obrigatória e Papel Ativo de Arquiteto Crítico (Artigo 8 / `AGENTS.md` / `ciclo-especificacao`):**
  - Proibição de recomendar stacks, versões, APIs ou segurança apenas por memória de treinamento quando houver `context7`, `/llms.txt` ou busca web disponíveis, com registro das fontes consultadas em `design.md`.
  - Gate 1 em 2 tempos com **Check-up Ativo de Saúde Arquitetural** e **Discussão Pré-Plano Obrigatória (`grill-me`)** antes do plano fechado, mantendo isenção explícita para ajustes puramente triviais/cosméticos (`Via 1b` `style`, copy, cor, espaçamento).
- **Ampliação do Catálogo de Stacks (`catalogo-stacks.md` + `inicializar-stack`):**
  - Inclusão de **Vite + React + TanStack Router**, **Monorepo (`pnpm` + Turborepo)**, **Go (Chi/Echo/Fiber + `sqlc`)**, **Rust (Axum + SQLx)**, **Flutter**, pré-requisitos nativos de **Tauri v2** (`MSVC/WebView2`/`webkit2gtk`), **Extensões de Navegador (`WXT`)**, diretriz **AI-Native** e descoberta dinâmica via `npx skills find`.
- **Atualização de `grill-me` em Projetos Existentes (`atualizar-governanca`):**
  - Inclusão do passo de instalação de `mattpocock/skills --skill grill-me grilling` na migração v3 → v4 e preservação de skills instaladas via `skills.sh`.
- **Suíte `tests/pesquisa-viva-e-arquiteto-critico.test.mjs`:** 4 novos testes automatizados elevando a suíte para 82 testes verdes.
- **Onboarding Estruturado Brownfield (`mapear-brownfield` / `/mapear-projeto`):**
  - Nova pergunta `repositorio_existente` (`bool`, padrão `false`) em `copier.yml`, marcando `openspec/project.md` com `Status: Aguardando Onboarding Brownfield` quando `true`.
  - Nova skill [mapear-brownfield/SKILL.md](template/.agents/skills/mapear-brownfield/SKILL.md) e trava firme na Seção 2 de `AGENTS.md` congelando alterações até concluir varredura read-only, check-up de saúde do legado, preenchimento dos documentos vivos (`AGENTS.md`, `docs/arquitetura.md`, `docs/catalogo-reuso.md`, `docs/particularidades.md`, `.env.example`, `openspec/project.md`, `openspec/specs/` e `openspec/roadmap.md`) e **Gate de Onboarding**.
  - Suíte `tests/onboarding-brownfield.test.mjs` com 3 novos testes automatizados elevando a suíte para 85 testes verdes.
- **Confirmação Explícita no Linear MCP (`linear-mcp.md.jinja` / `AGENTS.md` / `ciclo-especificacao`):**
  - Exigência de confirmação humana prévia antes de criar, editar ou mover issues e publicar *Project Updates* no Linear, com pergunta ao final do ciclo sobre novas tarefas ou edições a registrar.

### Modificado
- **Renomeação do Repositório para `governanca-agentica` e Limpeza de Identidade `-v2`:**
  - Atualização das URLs oficiais do Copier (`gh:MRodrigoRS/governanca-agentica`) em `copier.yml`, `README.md`, `docs/runbook.md` e `00_INDICE_E_DECISOES.md`.
  - Inclusão de nota preventiva de migração de `_src_path` em `template/.agents/skills/atualizar-governanca/SKILL.md` orientando projetos consumidores antigos antes de executar `uvx copier update`.
  - Atualização da identidade interna do projeto (`package.json`, `AGENTS.md`, `.agents/rules/`, `docs/`, `openspec/`) e renomeação do projeto Linear `P-RR-2` para `Governança Agêntica`.
- **Auditoria Sob Demanda de UX & Analytics (`auditoria-ux-analytics` / `/auditar-ux`):**
  - Inclusão da skill opcional para integração LGPD/CSP de PostHog/Microsoft Clarity e auditoria contínua de UX orientada a dados reais de uso.
- **Hardening AppSec, Linguagem Humana na UI e Auditoria de Segurança (`/auditar-seguranca`):**
  - Artigo 6.8 na Constituição (`template/constitution.md`) e Seção 9 em `web-ui-pwa.md.jinja` proibindo jargões técnicos/entidades de banco em textos exibidos ao usuário final, com prevenção de XSS.
  - Reforço Zero-Trust no backend (`backend-seguranca-dados.md.jinja` + `constitution.md` Artigo 7): IDOR/BOLA, RBAC, Anti-Mass Assignment, webhooks HMAC/idempotência, cookies HttpOnly/Secure/SameSite, Argon2id/bcrypt, validação de magic bytes, anti-SSRF e bloqueio determinístico em `verificar-governanca.mjs` para credenciais privadas sob prefixos públicos (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `REACT_APP_`, `PUBLIC_`).
  - Inclusão da skill `auditoria-seguranca` (`/auditar-seguranca`) com varredura paralela read-only (3 subagentes em legado/projeto ou 1 focado) e encaminhamento proporcional para `Via 1a`, `Via 1.5` ou `Via 2`.
- **Runbook Dedicado, Handoff fora do OpenSpec, Mapa Físico e Integridade Referencial:**
  - Inclusão de `template/docs/runbook.md` protegido no `copier.yml` (`_skip_if_exists`), com aviso determinístico não-bloqueante em `verificar-governanca.mjs` ao alterar deploy/infra ou `.env.example`.
  - Protocolo de handoff efêmero `.agents/handoff.md` (no `.gitignore`) injetado no `SessionStart` (`hook-agente.mjs`) fora de deltas OpenSpec, com aviso local anti-handoff zumbi em commits locais.
  - Seção 5 (`Mapa Físico de Módulos`) em `docs/arquitetura.md` protegida por sensor anti-apodrecimento unificado com `docs/catalogo-reuso.md`.
  - Tabela completa em `template/README.md.jinja` e teste bidirecional de integridade referencial em `tests/template-docs.test.mjs` elevando a suíte para 94 testes verdes.

### Corrigido
- Correção do glob de `npm test` em `package.json` (`tests/*.test.mjs`) para compatibilidade com `/bin/sh` e Node 20 no GitHub Actions (`ubuntu-latest`).
- Remoção de referências legadas a `.cursor/mcp.json` e `.vscode/mcp.json` em `catalogo-stacks.md` após a consolidação no Padrão Universal Puro (`fatia-12`).
- Padronização do frontmatter YAML (`globs`) nas rules em `template/.agents/rules/*.md.jinja` e correção de referência legada `openspec/roadmap/` → `openspec/roadmap.md` em `explorar-produto/SKILL.md`.

---

## [4.0.0] - 2026-11-11

### Adicionado
- **Consolidação no Padrão Universal Puro (`AGENTS.md` + `.agents/`) e Fechamento Fino da Auditoria v4.0.0 (`fatia-12`):**
  - **Padrão Universal Puro (D40):** Eliminação dos 51 arquivos de wrappers proprietários redundantes (`template/CLAUDE.md`, `template/GEMINI.md`, `template/.claude/`, `template/.cursor/`, `template/.vscode/`, `template/.github/copilot-instructions.md`, `template/.github/agents/`, `template/.github/instructions/`, `template/.github/prompts/`), mantendo exclusivamente a estrutura universal agnóstica (`template/AGENTS.md`, `template/.agents/rules/`, `template/.agents/skills/`, `template/.agents/hooks.json` e `template/.mcp.json.jinja`).
  - **Fechamento das 6 Pendências da Auditoria v4.0.0:** Assert real de versão `v4.0.0` nos cabeçalhos e templates (`project.md.jinja`, `catalogo-stacks.md`), execução rápida poliglota no `pre-commit` de `template/lefthook.yml` (Node, Python `pytest -m "not slow"`, Rust `cargo test --lib`), contrato `@axe-core/playwright` em `catalogo-stacks.md`, cláusula explícita de auditoria de persistência real (SQLite/PGlite) e válvula `governanca:mock-banco-justificado` em `revisar-fatia/SKILL.md`, e validação de migrações (`prisma migrate status` / `alembic`) + `pip-audit`/`cargo audit` em `template/.github/workflows/ci.yml`.
- **Pirâmide Moderna de Testes (Testing Trophy), Anti-Mock de Banco, CI Poliglota e Graduação v4.0.0 Estável (`fatia-11`):**
  - **Testing Trophy e Anti-Mock de Banco Próprio:** Inclusão no Artigo 2 da Constituição (`template/constitution.md`) e em `template/.agents/rules/backend-seguranca-dados.md.jinja` das 3 camadas (Unitário Puro < 50ms, Integração Real contra SQLite in-memory/PGlite/banco real, e Smoke E2E Crítico + Acessibilidade). Proibição de mockar ou espionar o próprio cliente de banco/ORM (`prisma`, `drizzle`, `db`, `session`, `repository`), com sensor determinístico em `template/scripts/verificar-governanca.mjs` e válvula formal `governanca:mock-banco-justificado:`. Falsos positivos em clientes externos (`requests.Session`, `stripe`) rigorosamente prevenidos.
  - **Fechamento do Furo no Lefthook (`pre-commit` Rápido + `pre-push` Poliglota Completo):** Execução de testes unitários rápidos no `pre-commit` (garantindo o Artigo 4 antes do commit no Marco 2) e suíte poliglota completa no `pre-push` (Node/TS, Python pytest, Rust cargo test, .NET dotnet test e Godot 4 GUT headless com fallback seguro e amigável caso o binário não esteja no PATH local).
  - **CI Poliglota Íntegro e Lockfile Obrigatório:** Eliminação do fallback inseguro `npm ci || npm install` no CI (falha com erro explícito se nenhum lockfile for versionado), execução de `validar-commit-msg.mjs` no GitHub Actions, suporte nativo a Godot 4 GUT, .NET (`dotnet test`), Python uv e Rust no template do CI, e dogfooding completo de todos os artefatos da v4 no workflow de CI da Governança.
  - **Contrato Oficial de Smoke Test Web Real (Playwright + Axe):** Padrão oficial em `template/.agents/rules/web-ui-pwa.md.jinja` com `@axe-core/playwright`, ausência de overflow horizontal em 320px e monitoramento de `pageerror`/console.
  - **Desburocratização dos Subagentes (Eficiência de Tokens e Tempo):** Formalização na Constituição (Artigos 8 e 12), `AGENTS.md` e skills de que a auditoria cega por subagente é um recurso opcional sob demanda (acionável a qualquer momento via `/revisar`), tornando a entrega do Gate 2 direta, ágil e respaldada por testes reais determinísticos e roteiro prático.
  - **Graduação para Release Estável `v4.0.0`:** Bump final de `4.0.0-alpha.1` para `4.0.0` em `package.json`, cabeçalhos `governanca:inicio` e documentação oficial.
  - **Suíte `tests/piramide-testes-e-ci-poliglota.test.mjs`:** 4 novos testes automatizados elevando a suíte para 80 testes verdes (zero falhas).
- **Governança de Reúso, Tokens de Movimento, Component-as-Asset e Anti-Monólito (`fatia-10`):**
  - **Artigo 14 na Constituição (`template/constitution.md`):** Instituição de *Reuse-Before-Create* como extensão do Artigo 1.2, exigência de Tokens Base (cores, tipografia, durações de 150ms/250ms e curvas canônicas de animação) na Fatia 01 (Fundação), e padrão *Component-as-Asset* em `template/.agents/rules/` (`web-ui-pwa.md.jinja` e `jogos-engines.md.jinja`).
  - **Catálogo Vivo de Reúso (`template/docs/catalogo-reuso.md`):** Inventário enxuto de 1 linha por item em 4 tabelas canônicas (Tokens, Primitivos de UI, Prefabs/Cenas de Jogos, Hooks/Módulos de Domínio), protegido em `_skip_if_exists` no `copier.yml`.
  - **Sensor Anti-Apodrecimento de Catálogo em `verificar-governanca.mjs`:** Bloqueio determinístico de remoção/renomeação de arquivos catalogados sem atualização do índice e rejeição de ponteiros inexistentes no disco.
  - **Sensor Anti-Monólito com Catraca (> 350 Linhas Úteis):** Teto de 350 linhas úteis para código de produção com suporte a GDScript (`.gd`), descarte de comentários por sintaxe de linguagem (preservando atributos em Rust e diretivas em C#), mecanismo de catraca para arquivos legados (permite correções se linhas úteis não aumentarem) e válvula formal `governanca:arquivo-extenso-justificado: <motivo >= 15 chars>`.
  - **Skill e Comando `/auditar-reuso`:** Nova skill `template/.agents/skills/reuso-e-modularizacao/` com modos preventivo e corretivo (Web e Engines: Godot 4, Phaser 3, Three.js, Bevy) e wrappers nos 3 harnesses (`template/.claude/commands/`, `template/.github/prompts/`, `template/.cursor/commands/`).
  - **Paridade Tripla no Inspetor Forense:** Atualização de `.claude/agents/inspetor-forense.md`, `.github/agents/inspetor-forense.agent.md` e `revisar-fatia/SKILL.md` para auditar reúso, catraca e válvulas de arquivo extenso.
  - **Suíte `tests/reuso-e-modularizacao.test.mjs`:** 7 novos testes automatizados elevando a suíte para 76 testes verdes.
- **Apresentação por Artefatos e Higiene de Contexto no Chat (`fatia-09b`):**
  - Instituição da apresentação obrigatória por artefatos dedicados em harnesses que suportam artefatos nativos (ex.: Antigravity): `plano-fatia-XX.md` com `RequestFeedback: true` (botão interativo de ação) para Gate 1, e `entrega-fatia-XX.md` e `parecer-forense.md` para Gate 2.
  - Teto estrito de mensagem de chat (≤ 20 linhas) nos Gates 1 e 2, preservando a higiene de contexto, prevenindo Context Rot e poluição por dumps longos de texto.
  - Em harnesses CLI (Claude Code, Cursor CLI), resumo conciso em ≤ 20 linhas apontando diretamente para os arquivos físicos do delta em disco.
  - Atualização dos Artigos 8.5 e 12.5 na `template/constitution.md`, Gate 1 e Gate 2 em `template/AGENTS.md`, e skills `template/.agents/skills/ciclo-especificacao/` e `template/.agents/skills/revisar-fatia/`.
  - Suíte `tests/artefatos-e-higiene-chat.test.mjs` com 3 novos testes automatizados, elevando o repositório para 69 testes verdes.
- **Comandos de Atalho Multi-Harness com Paridade Total (`fatia-09a`):**
  - Criação de wrappers finos (≤ 20 linhas) nos 3 harnesses: Claude Code (`template/.claude/commands/`), GitHub Copilot (`template/.github/prompts/`) e Cursor (`template/.cursor/commands/`) cobrindo `/fix`, `/proxima-fatia`, `/retomar`, `/revisar`, `/grill-me`, `/refinar`, `/explorar`, `/aprendizado`, `/atualizar-governanca` e `/linear-inbox` (condicional a `integrar_linear: true`).
  - Tabela canônica de comandos de atalho documentada em `template/AGENTS.md`.
- **Handoff Determinístico de Sessão e Trava Anti-Arquivamento (`fatia-09a`):**
  - Seção obrigatória `## Notas de Sessão` em `tasks.md` contendo decisões fora do plano, bloqueios e próximo passo acionável.
  - Injeção contextual no evento `SessionStart` do `hook-agente.mjs` apresentando progresso (`X/Y tarefas`), próxima tarefa pendente e próximo passo (teto de 600 caracteres).
  - Trava determinística em `verificar-governanca.mjs` bloqueando commits que arquivam deltas com tarefas `- [ ]` abertas sem justificativa `(adiada: ...)` ou `(cancelada: ...)`.
- **Template de Pull Request e Configuração `fluxo_git` (`fatia-09a`):**
  - `template/.github/pull_request_template.md` espelhando estruturalmente as 5 seções do Gate 2.
  - Pergunta `fluxo_git` no `copier.yml` (`trunk` ou `branch-por-fatia`) com instruções para `gh pr create` na skill `ciclo-especificacao`.
  - Suíte de testes `tests/comandos-e-handoff.test.mjs` com 4 novos testes automatizados, elevando o repositório para 66 testes verdes.
- **Regras Modulares em Fonte Única e Wrappers Anti-Ponto-Cego (`template/.agents/rules/`):**
  - Pergunta `perfis_projeto` no `copier.yml` e módulos condicionais (`web-ui-pwa.md`, `backend-seguranca-dados.md`, `jogos-engines.md`, `linear-mcp.md`) com frontmatter nativo Antigravity (`trigger: glob`/`model_decision`).
  - Wrappers finos (< 15 linhas) em `template/.claude/rules/`, `template/.cursor/rules/`, `template/.github/instructions/`.
  - Matriz Universal de Leitura Pré-Edição e seção `## Comandos do Projeto` em `template/AGENTS.md`.
- **Kit de Documentação Viva e Sensor de Variáveis de Ambiente:**
  - `template/docs/arquitetura.md` (C4 Nível 1/2 em Mermaid + `erDiagram` + Glossário de Domínio) protegido no Copier, com gatilho determinístico que bloqueia commits de banco sem atualização da arquitetura.
  - `template/README.md.jinja`, `template/.env.example` e `template/.gitignore` protegidos no Copier.
  - Sensor determinístico `.env.example` em `verificar-governanca.mjs` bloqueando variáveis de produção staged ausentes e rejeitando segredos reais no example.
  - Bloqueio determinístico nos hooks de agente (`hook-agente.mjs` e `.claude/settings.json`) contra leitura de `.env*` por agentes.
  - Ritual de release documentado em `CONTRIBUTING.md`.
  - Suíte `tests/regras-modulares-e-docs-mercado.test.mjs` com 6 novos testes automatizados, elevando o repositório para 62 testes verdes.
- **Planejamento Rolling Wave e Mapa Macro em Arquivo Único (`openspec/roadmap.md`):**
  - Criação de `template/openspec/roadmap.md.jinja` consolidando Invariantes Globais de Arquitetura no Gate 0 e blocos enxutos por onda (Onda 1 Imediata detalhada, Onda 2 Planejada, Onda 3 Futura).
  - Proteção de `openspec/roadmap.md` em `_skip_if_exists` no `copier.yml`.
- **Módulos Especializados de Classificação e Cerimônia (`template/scripts/lib/`):**
  - `classificar-arquivos.mjs`: classificação determinística de testes (incluindo `tests/` e `test/` na raiz do projeto, `test_*.py` e `*_test.py`), arquivos de produção, banco, manifestos de dependência e restrição da isenção de `scripts/` apenas a scripts oficiais de governança.
  - `classificar-cerimonia.mjs`: implementação pura das Vias de cerimônia: Via 1a (`fix` com teste), Via 1b (`style` cosmético anti-contrabando), Via 1.5 (Manutenção Estrutural aprovando `refactor`/`perf`/`style`/`chore`/`build` com >3 arquivos ou bump de dependência existente) e Via 2 (Feature com delta completo).
- **Suíte de Testes da Governança v4:**
  - Criação de `tests/desburocratizacao-sdd-v4.test.mjs` com 8 novos testes automatizados cobrindo os cenários de cabeçalhos OpenSpec, preservação retroativa v3, blocos de roadmap, cerimônias Via 1a, 1b e 1.5, elevando a suíte para 56 testes verdes.

### Modificado
- **Alinhamento Integral das 7 Skills ao Padrão Universal e Âncoras v4 (`template/.agents/skills/`):**
  - `inicializar-stack/SKILL.md`: comando `openspec init` ajustado para `--tools antigravity,agents` (evitando recriar pastas proprietárias legadas), instrução de preenchimento de `## Comandos do Projeto` em `AGENTS.md`, `docs/arquitetura.md` e Tokens Base em `docs/catalogo-reuso.md` na Fatia 01.
  - `refinar-ideia/SKILL.md` e `explorar-produto/SKILL.md`: exemplos de blocos de fatia sincronizados com as 4 âncoras obrigatórias auditadas (`Depende de`, `Objetivo de Valor`, `O que ENTRA`, `O que FICA DE FORA`).
  - `ciclo-especificacao/SKILL.md`: consulta explícita a `docs/catalogo-reuso.md` na Via 1a (`/fix`) e na matriz `Reutilizar vs. Extrair Novo` do `design.md` (Gate 1).
- **Reparo de Tags Históricas e SemVer:**
  - Reparo das tags históricas `v3.4.0` a `v3.7.0` no Git.
  - Bump de versão para `4.0.0-alpha.1` no `package.json` e sincronização dos cabeçalhos `governanca:inicio`.
  - Atualização dos links em `00_INDICE_E_DECISOES.md` apontando para `docs/historico/`.
- **Desburocratização SDD nos Deltas do OpenSpec (`openspec/`):**
  - `template/openspec/config.yaml.jinja` e `openspec/config.yaml`: substituição de checklists duplicados por validação determinística de cabeçalhos nos 4 pilares (`proposal.md`, `specs/`, `design.md`, `tasks.md`), contagem mínima de linhas e proibição de placeholders lazy.
  - `template/openspec/project.md.jinja`: Seção 3 convertida em ponteiro canônico para `openspec/roadmap.md`.
- **Emenda Constitucional por Re-mapeamento (`template/constitution.md`):**
  - Re-mapeamento dos artigos 8.3, 8.5, 11.2, 12.2–12.4 para espelhar o `openspec/roadmap.md` e os 4 pilares de delta do OpenSpec, preservando 100% dos exemplos concretos de domínio e o hook de autorização humana `force_ask`.
- **Cartão de Invariantes em `template/AGENTS.md`:**
  - Inclusão do Cartão de Invariantes conciso (≤ 15 linhas) para máxima adesão de contexto pelos agentes, com cravação do item 9 (Interrogatório grill-me Mandatório e congelamento de código).
- **Blindagem Constitucional do Protocolo grill-me (`template/constitution.md`, `template/AGENTS.md`, `ciclo-especificacao`):**
  - Cravação pétrea nos Artigos 8.2 e 8.4 proibindo aceitação de ideias cruas e impondo rodadas sucessivas de interrogatório técnico (`➡️`), congelamento imediato de código em novas ideias e esclarecimento exaustivo antes do desenho técnico no Gate 1.
- **Auditoria de Governança e Validação de Commits (`template/scripts/`):**
  - `verificar-governanca.mjs`: auditoria estrutural do `openspec/roadmap.md`, auditoria de deltas por cabeçalhos e postergação da Via 1.5 para o estágio `commit-msg`.
  - `validar-commit-msg.mjs`: validação determinística da Via 1.5, bloqueio de commits `fix` em código de produção sem teste staged e inspeção anti-contrabando de lógica em `style`.
  - `hook-agente.mjs`: bloqueio de escrita com placeholders preguiçosos expandido para `openspec/roadmap.md` e `openspec/changes/`.
- **Atualização de Skills e Subagentes:**
  - Atualização de `inicializar-stack`, `ciclo-especificacao`, `refinar-ideia`, `explorar-produto`, `revisar-fatia`, `atualizar-governanca` e perfis de agente de `inspetor-forense`.

### Removido
- **Faxina Histórica da Raiz:**
  - Movimentação dos 8 arquivos históricos de transição v1→v2 da raiz para `docs/historico/` via `git mv`.
- **Template Físico Legado:**
  - Remoção de `template/openspec/roadmap/_template-fatia.md` em prol do template único de roadmap `template/openspec/roadmap.md.jinja`.

---

## [3.7.0] - 2026-11-03

### Adicionado
- **Protocolo de Handshake Pré-Operação e Tríade de Âncora Linear (`Artigo 13` / Issue `RR-9`):**
  - **Constituição (`template/constitution.md`):** Criação do Artigo 13 estabelecendo a Tríade de Âncora obrigatória (`Workspace`, `Equipe`, `Projeto`), a obrigatoriedade de handshake prévio com `whoami` antes de qualquer leitura ou escrita no Linear MCP, bloqueio imediato com alerta se o workspace divergir, e a proibição absoluta de fallback silencioso.
  - **Instruções de Agente (`template/AGENTS.md`):** Especificação operacional do handshake com `whoami` e Tríade de Âncora na Seção 6 de ferramentas e MCPs.
  - **Template Jinja (`template/openspec/project.md.jinja`):** Renderização canônica da Tríade de Âncora e das regras de isolamento quando `integrar_linear: true`.
  - **Questionário Copier (`copier.yml`):** Adição das perguntas condicionais `linear_workspace_slug` e `linear_team_key` ativadas quando `integrar_linear: true`.
  - **Âncora do Repositório Atual (`openspec/project.md`):** Atualização da Seção 3 com os dados imutáveis do projeto (`rr-diario-agents`, `RR_DIARIO_AGENTS`, `GOV-AGENTS-V2 / P-RR-2`).
- **Suíte de Testes Automatizados:**
  - Criação de `tests/template-linear.test.mjs` com 6 novos testes unitários automatizados cobrindo Copier, Jinja, Constituição e AGENTS.md, elevando a suíte para 48 testes verdes.

---

## [3.6.0] - 2026-11-03

### Adicionado
- **Documentos Canônicos de Memória de Projeto (`template/docs/`):**
  - `particularidades.md`: repositório estruturado para restrições de infraestrutura, portas, banco de dados (RLS, pooler), webhooks e regras não-óbvias de domínio, com diretriz estrita de Zero Segredos.
  - `aprendizados.md`: diário empírico com modelo padronizado para registro de cicatrizes de produção, causas raízes, armadilhas mentais e regras inegociáveis decorrentes.
- **Blindagem Determinística no Copier (`copier.yml`):**
  - Inclusão de `"docs/particularidades.md"` e `"docs/aprendizados.md"` em `_skip_if_exists`, garantindo proteção contra sobrescrita durante atualizações com `uvx copier update`.
- **Higiene de Contexto e Amarração no `template/AGENTS.md`:**
  - Inclusão de ponteiros explícitos de leitura sob demanda na Seção 6 de ferramentas e recursos.
- **Suíte de Testes Expandida:**
  - Criação de `tests/template-docs.test.mjs` com 4 novos testes unitários automatizados, elevando a suíte para 42 testes verdes.

---

## [3.5.0] - 2026-11-01

### Adicionado
- **Catálogo Oficial de Jogos, Simulações e Gráficos Interativos (`catalogo-stacks.md`):**
  - Inclusão da Seção 10 cobrindo quatro vertentes canônicas de Game Dev:
    * **Web 2D:** Phaser 3 + TypeScript (`strict`) + Vite + Vitest.
    * **Web 3D / WebGL:** Three.js / React Three Fiber + TypeScript + Vite.
    * **Desktop Nativo Indie:** Godot Engine 4 (C# ou GDScript) com testes headless via GUT (*Godot Unit Testing*).
    * **Desktop Nativo Baixo Nível / Ultra-Performance:** Rust + Bevy (ECS) ou Raylib com `cargo test`.
  - Regra de Ouro de Desacoplamento Arquitetural: a lógica matemática, estados, colisões, inventário e regras do jogo são isoladas da renderização gráfica, viabilizando execução de testes no pre-commit e CI em < 50ms.
- **Auditoria Determinística de Manifestos de Jogos (`verificar-governanca.mjs`):**
  - Monitoramento de `project.godot` e arquivos de configuração de engines como manifestos de dependência protegidos, exigindo formalização de Nível 2 antes de qualquer alteração de dependências.
- **Suíte de Testes Expandida:** Novo teste automatizado adicionado em `tests/verificar-governanca.test.mjs`, elevando a suíte para 37 testes verdes.

---

## [3.4.0] - 2026-11-01

### Adicionado
- **Blindagem de Hooks de Agente e Paridade Multi-IDE (`hook-agente.mjs`):**
  - Bloqueio determinístico do bypass curto `git commit -n` e flags combinadas (ex.: `-am "..." -n`), com desconsideração de literais entre aspas para evitar falsos positivos em mensagens de commit.
  - Interceptação de comandos destrutivos (`git clean -fd`, `git restore .`, `prisma migrate reset`) exigindo confirmação humana prévia (`force_ask` no Antigravity e `permissionDecision: "ask"` no Claude Code).
  - Paridade completa para Claude Code: suporte aos hooks `pre-tool-claude`, `session-start-claude` e `post-tool-claude` com injeção automática de contexto de mudanças ativas do OpenSpec e bloqueio sintático imediato.
  - Interceptação prévia de ferramentas de escrita/edição (`write_file`/`edit_file` no Antigravity e `PostToolUse` no Claude Code) bloqueando instantaneamente violações de `location.reload`, `.only(`, testes ocos e placeholders preguiçosos no roadmap.
  - Correção do caminho relativo de execução em `template/.agents/hooks.json` (`node ../scripts/hook-agente.mjs`) respeitando o CWD da IDE Antigravity.
- **Vínculo Físico Obrigatório Roadmap ↔ OpenSpec (`verificar-governanca.mjs`):**
  - Validador determinístico rejeita deltas ativos ou arquivados (`fatia-*`) em `openspec/changes/` que não possuam arquivo correspondente com as 7 seções completas em `openspec/roadmap/fatia-*.md`.
  - Extração e auditoria cirúrgica de pastas arquivadas em staged (`openspec/changes/archive/`).
- **Engenharia de Contexto, Subagentes e Teto de MCPs:**
  - Diretrizes em `template/AGENTS.md` e `catalogo-stacks.md` para delegação de varreduras exploratórias amplas a subagentes efêmeros *read-only*, prevenindo *context rot* na sessão principal.
  - Priorização do padrão `/llms.txt` para consulta enxuta de documentações externas e preferência pela CLI oficial `gh` sobre MCPs pesados.
  - Teto de higiene de MCPs limitando a 3–5 servidores ativos simultâneos por projeto e imposição de credenciais *read-only* em servidores MCP de banco relacional.
  - Diretriz de antifragilidade na skill `ciclo-especificacao`: conversão de erros recorrentes em regras determinísticas no linter/validador durante o `/fix` com suporte a regras escopadas por padrão *glob*.
- **Suíte de Testes Expandida:** 11 novos testes automatizados adicionados (`tests/hook-agente.test.mjs` e `tests/verificar-governanca.test.mjs`), totalizando 36 testes verdes cobrindo 100% dos novos comportamentos.

---

## [3.3.0] - 2026-10-30

### Adicionado
- **Rigor TDD (Faça Funcionar → Faça Direito / D31):**
  - Artigo 2 da Constituição e Seção 5 de `ciclo-especificacao` atualizados com o ciclo em 3 etapas explícitas: (1) Vermelho com asserções reais, (2) Verde com o código mais direto possível e (3) Refatoração obrigatória antes do Gate 2 aplicando *early returns* para podar aninhamentos e eliminando duplicações estruturais (DRY).
- **Prova de Mutação Mental e Auditoria de Testes no Inspetor Forense:**
  - O Subagente Inspetor Forense (`revisar-fatia/SKILL.md`, `.claude/agents/` e `.github/agents/`) agora audita ativamente a substância dos testes de staged, eliminando o "teatro de testes": verifica se mutações óbvias de cálculo quebram a suíte e aponta funções com excesso de caminhos ramificados sem testes proporcionais.
- **Trava Determinística Local Anti-Teatro de Testes (`verificar-governanca.mjs`):**
  - Bloqueio automático de commits com arquivos de teste contendo foco exclusivo esquecido (`.only(`), que ignorariam silenciosamente o restante da suíte.
  - Bloqueio automático de arquivos de teste ocos sem marcadores de asserção real (`expect`, `assert`, etc.).
- **Zero Overengineering e Zero Custo Extra de Tokens:**
  - Proibição formal em `catalogo-stacks.md` contra o uso de frameworks pesados de mutação física ou relatórios massivos (`matrix/`) no fluxo padrão, delegando o controle de complexidade exclusivamente a regras nativas dos linters da stack (Biome, ESLint, Ruff) em < 50ms.
- **Suíte de Testes Expandida:** 3 novos testes unitários adicionados a `tests/verificar-governanca.test.mjs`, elevando a suíte para 25 testes verdes.

---

## [3.2.0] - 2026-10-30

### Adicionado
- **Inbox Móvel de Ideias (Mobile-to-Agent):**
  - Skill `refinar-ideia` enriquecida com o **Passo 0 (Captura do Inbox Linear)**: o agente consulta notas e tarefas anotadas pelo usuário no celular pelo app do Linear (`Backlog`, `Triage`, `Todo`), apresenta um menu de seleção e carrega o escopo bruto para o raio-X e poda construtiva.
  - Suporte a gatilhos em linguagem natural: *"veja o que tem no Linear"*, *"puxe as ideias do celular"*, *"quais tarefas novas tem no Linear?"*, `/linear-inbox`.
- **Suporte Híbrido a Identificador e URL do Linear:**
  - `copier.yml` e `project.md.jinja` atualizados para aceitar tanto o Identificador único copiado via *"Copiar documento de identidade"* no Linear (ex: `P-RR-2`) quanto a URL completa do projeto.
- **Auto-Governança Deste Repositório (Dogfooding Limpo):**
  - O próprio repositório da governança passa a ser gerido sob seu protocolo, ancorado no projeto `P-RR-2` (`GOV-AGENTS-V2`) do Linear.
  - Blindagem total via `_subdirectory: template`: os arquivos de governança interna da raiz (`openspec/`, `.mcp.json`) não vazam para projetos criados ou atualizados via Copier.

---

## [3.1.0] - 2026-10-30

### Adicionado
- **Integração Oficial com Linear MCP & Diário de Bordo da Equipe (D29):**
  - Pergunta opcional no `copier.yml` (`integrar_linear: bool`, default `false`) e captura de âncora de projeto (`linear_project_url: str`).
  - **Isolamento Estrito de Projetos e Equipes:** Registro da URL do projeto em `openspec/project.md`, garantindo que o agente opere exclusivamente dentro do escopo do projeto selecionado, prevenindo poluição cruzada em organizações com múltiplas equipes.
  - Templates Jinja para MCP (`template/.mcp.json.jinja`, `template/.cursor/mcp.json.jinja`, `template/.vscode/mcp.json.jinja`) conectando diretamente ao Hosted Remote MCP Server oficial da Linear (`https://mcp.linear.app/mcp`) via conector `mcp-remote`.
  - Diretrizes operacionais em `AGENTS.md` e na skill `ciclo-especificacao`:
    * **Gate 1:** Vínculo automático da fatia à issue correspondente no Linear (`[LIN-XXX] fatia-XXa-...`) e transição para *In Progress*.
    * **Gate 2 (Diário de Bordo):** Publicação oficial de *Project Update* no mural do projeto com resumo funcional e roteiro prático, movendo a issue para *Done*.
    * **Skill `refinar-ideia`:** Ideias podadas ou despriorizadas são enviadas para o Backlog do mesmo projeto no Linear para acompanhamento futuro da equipe.
  - Documentação do Linear MCP adicionada ao catálogo de ferramentas de infraestrutura e stacks em `catalogo-stacks.md`.

---

## [3.0.0] - 2026-10-29

### Adicionado
- **Suíte de Testes Automatizados da Governança (`tests/`):** 16 testes unitários e de integração cobrindo `validar-commit-msg.mjs`, `hook-agente.mjs` e `verificar-governanca.mjs` (com repositório git temporário e cenários de borda). Integrado ao `npm test`, Lefthook e GitHub Actions CI da governança.
- **Lifecycle Hooks Nativos de Agentes (`PreToolUse`, `SessionStart`):** Configurações prontas para Antigravity (`template/.agents/hooks.json`) e Claude Code (`template/.claude/settings.json`), bloqueando execuções de bypass (`--no-verify`, `-n`, git add blanket perigoso) e forçando confirmação explícita (`ask_question`/prompt) antes de commits no Gate 2.
- **Subagentes Oficiais de Auditoria Factual (`inspetor-forense`):** Arquivos declarativos prontos para Claude Code (`template/.claude/agents/inspetor-forense.md`) e GitHub Copilot (`template/.github/agents/inspetor-forense.agent.md`), com ferramentas estritamente read-only (`git diff`, `git status`, busca de arquivos) sem permissão de mutação ou acesso antecipado ao roadmap.
- **Integração Real com Ecossistema de MCPs Oficiais:** Configuração nativa de Context7 MCP em `template/.mcp.json`, `template/.cursor/mcp.json` e `template/.vscode/mcp.json` para consulta oficial de documentações atualizadas (Next.js, Tailwind, Shadcn, Supabase, Playwright).
- **Skill `inicializar-stack` com Ferramental Oficial:** Integração com `openspec init --tools`, comando padrão da indústria `npx skills add` e MCPs oficiais.
- **Configuração Raiz do OpenSpec (`openspec/config.yaml.jinja`):** Adicionada com `schema: spec-driven` e regras por artefato, garantindo que `openspec doctor` retorne `OpenSpec root: ok`.

### Alterado
- **Transição de Subfatias Decimais para Alfanuméricas (D28):** Substituição do padrão `fatia-02.1` por `fatia-02a-<slug>`, compatibilizando o refinamento de escopo pendente com as regras estritas de nomenclatura do OpenSpec CLI (`lowercase letters, numbers, and hyphens`), Git branches e Conventional Commits.
- **Injeção Ativa de Contexto por Diretivas de Importação:** Adoção de `@[constitution.md](constitution.md)` para Antigravity e `@constitution.md` para Claude Code em `AGENTS.md`, `CLAUDE.md` e `GEMINI.md`, eliminando a perda de diretrizes por link estático markdown.
- **`lefthook.yml` e CI com Validação Inteligente:** Comandos do OpenSpec atualizados para `openspec validate --all --no-interactive` com verificação prévia de existência de specs, prevenindo quebras em fases iniciais (Gate 0) ou sem TTY.
- **Regras Cursor MDC Limpas:** Removidos campos legados `version` e `scope` de `template/.cursor/rules/governanca.mdc`, mantendo `alwaysApply: true`.

### Corrigido
- **Correção de Comandos Alucinados do OpenSpec CLI:** Substituído o comando inexistente `openspec new <nome>` pelo comando oficial `openspec new change <nome>` em todas as skills, templates e documentações.
- **Correção da Remoção de Changes Concluídas:** Substituído `rm -rf openspec/changes/<fatia>` por `openspec archive <fatia> -y`, preservando histórico em `openspec/archive/`.
- **Validação de Mensagens de Commit (`validar-commit-msg.mjs`):** Correção do regex para permitir subfatias alfanuméricas, escopos com pontos e hífens, além de ignorar commits nativos do Git (`Merge`, `Revert`).
- **Detecção Rigorosa de `location.reload()` em `verificar-governanca.mjs`:** Verificação estrita que bloqueia o uso de recarregamento forçado de página no frontend em favor de reatividade pura (signals, stores, router, optimistic UI).
- **Detecção de Dependências e Bancos Desconectados:** `verificar-governanca.mjs` agora audita se alterações em manifestos (`package.json`, etc.) ou scripts de banco ocorrem isoladamente sem especificação associada.
- **URL do Repositório Template no Copier:** Atualizada para `gh:MRodrigoRS/governan-a-de-agentes-v2` em `copier.yml` e `README.md`.

---

## [2.6.0] - 2026-10-29

### Adicionado
- **Feedback Reativo (Toasts) e Modais de Confirmação no Frontend (D27):** Inclusão formal no Artigo 6 (Item 7) da Constituição. Toda mutação física de dados no banco (criação, edição, exclusão) deve disparar uma notificação Toast temporária e reativa (sucesso verde ou erro vermelho amigável). Ações destrutivas ou críticas (deleções, arquivamentos, desativações) exigem obrigatoriamente um Modal/Dialog de confirmação detalhando o impacto antes da execução.
- **Campos de Toasts e Modais no Template de Fatia:** Seções 4 e 7.1 de `_template-fatia.md` atualizadas para documentar e auditar os Toasts e Modais de cada entrega.
- **Inspeção Forense:** Skill `revisar-fatia` atualizada para verificar a presença de Toasts de mutação e Modais de segurança.

---

## [2.5.0] - 2026-10-29

### Adicionado
- **Auditoria Factual Cega Pré-Gate 2 (D26):** Reformulação da skill `.agents/skills/revisar-fatia/SKILL.md` dividindo a revisão em dois papéis complementares: (1) o Subagente Inspetor Forense analisa cegamente o `git diff` (sem ler o roadmap) gerando um relatório descritivo factual ("o que o código realmente faz e omite"), e (2) o Agente Principal confronta esse relatório ponto a ponto contra o arquivo físico `openspec/roadmap/fatia-XX-*.md` (Duelo de Conformidade), corrigindo divergências antes de apresentar o Gate 2 ao humano.
- **Constituição e Instruções:** Artigo 8, Artigo 12, `AGENTS.md` e `ciclo-especificacao` atualizados com o protocolo de auditoria factual cega.

---

## [2.4.0] - 2026-10-29

### Adicionado
- **Nova Skill `refinar-ideia` (D25):** Intervenção ativa quando surgem ideias no meio do desenvolvimento. Realiza raio-X de complexidade oculta, poda construtiva ("entra vs. sai"), análise de afinidade no roadmap e decisão de encaixe.
- **Subfatias Decimais Hierárquicas (ex.: `fatia-02.1`):** Suporte nativo para desdobramentos de fatias pendentes, aproveitando o contexto de código fresco sem reordenar as fatias posteriores.
- **Auditoria de Fatias Decimais:** `verificar-governanca.mjs` atualizado para validar a correspondência e as 7 seções completas de fatias decimais.

---

## [2.3.0] - 2026-10-29

### Adicionado
- **Artigo 12 na Constituição — Cláusula Pétrea "Proibido Deduzir de Cabeça" (D23):** É expressamente proibido presumir ou deduzir de memória o escopo de fatias. Leitura física em `openspec/roadmap/fatia-XX-*.md` mandatória nos 4 marcos: (1) resumir ao humano, (2) abrir delta, (3) plano no Gate 1 e (4) antes de escrever qualquer linha de teste ou código.
- **Agente Revisor Independente Pré-Gate 2 (D24):** Nova skill `.agents/skills/revisar-fatia/SKILL.md` instituindo auditoria independente e imparcial em 5 pilares (fidelidade ao roadmap, testes substanciais, conformidade constitucional, escopo fechado e roteiro prático) antes de solicitar aprovação de commit ao humano.
- **Prevenção Ativa de Context Rot:** Orientação formal no Gate 2 para renovação de sessão (`/compact` ou nova conversa limpa) antes de puxar a próxima fatia do roadmap.
- **Auditoria Determinística de Vínculo de Roadmap:** `verificar-governanca.mjs` atualizado para checar se todo delta `fatia-XX-*` possui correspondência física no diretório `openspec/roadmap/`.

---

## [2.2.0] - 2026-10-28

### Adicionado
- **Roteiro Mandatório de Teste Prático e Apresentação no Gate 2 (D22):** Inclusão formal nos Artigos 2 e 8 da Constituição, em `AGENTS.md` e em `ciclo-especificacao`. É proibido ao agente encerrar o Gate 2 apenas despejando logs de terminal. A apresentação da entrega passa a exigir obrigatoriamente: (1) o que foi entregue, (2) rota ou tela de acesso, (3) passo a passo de teste com dados de exemplo prontos para copiar e colar, (4) comportamento visual esperado na interface e (5) teste de borda prático simulando erro.
- **Roteiro de Validação Humana no Roadmap:** Subseção 7.2 adicionada a `_template-fatia.md`, estruturando previamente o roteiro que o agente deve apresentar ao final de cada fatia.

---

## [2.1.0] - 2026-10-28

### Adicionado
- **Artigo 11 na Constituição:** Rotina de commits cadenciada por autorização humana em dois marcos exclusivos — Marco 1 (Fundação e Sedimentação Inicial, Gate 0) e Marco 2 (Fechamento de Fatia ou Fix, Gate 2).
- **Artigo 6 (Item 6):** Padrão inato de responsividade móvel (mobile-first 320px+) e portabilidade como PWA instalável (`manifest.json`, viewport, cores de tema, ícones adaptativos e service worker) para todo desenvolvimento web.
- **Campos de PWA e Responsividade em Fatias:** Seções 4 e 7 do `_template-fatia.md` atualizadas com requisitos e checklist de aceitação determinístico para web responsiva e PWA.
- **Decisões D20 e D21:** Registradas formalmente no índice de decisões e no README.

### Modificado
- `verificar-governanca.mjs` atualizado para reconhecer determinísticamente o Marco 1 (Commit de Fundação) e Marco 2 (Fatia recém-arquivada no OpenSpec), eliminando falsos positivos na auditoria de commits.
- Instruções de `AGENTS.md`, `ciclo-especificacao` e `inicializar-stack` atualizadas com a rotina de autorização humana antes de qualquer commit.

---

## [2.0.0] - 2026-10-27

### Adicionado
- Lançamento inicial da Governança v2 como protocolo agêntico aberto via Copier.
- 10 artigos pétreos na Constituição e integração com OpenSpec (`openspec/specs/`, `openspec/changes/`, `openspec/roadmap/`).
- Hooks determinísticos com Lefthook, Gitleaks, `verificar-governanca.mjs` e `validar-commit-msg.mjs`.
- Modo estratégico `explorar-produto` e Radar de Oportunidades.
- Catálogo oficial de stacks robustas, infraestrutura VPS e MCPs assistidos.
