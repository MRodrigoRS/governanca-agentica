# Desenho Técnico — Fatia 44: Memória Enxuta de Preferências do Mantenedor

## Contratos, Dados e Schemas

### 1. Estrutura de `template/docs/preferencias.md` (e `docs/preferencias.md` na matriz)
- Arquivo Markdown enxuto (teto recomendado **≤ 50 linhas úteis**), protegido em `_skip_if_exists` no `copier.yml`.
- 4 seções fixas e diretas:
  1. `## Comunicação e Revisão`
  2. `## Arquitetura e Stack`
  3. `## Interface e Ergonomia`
  4. `## Fluxo e Autonomia`
- Inclui bloco curto de protocolo para o atalho **`/preferencia`**:
  - **1º uso (arquivo vazio/sem itens ativos):** conduzir micro-entrevista opcional de 4–5 perguntas rápidas (1 por bloco) e propor o preenchimento;
  - **Uso contínuo:** quando o mantenedor corrigir o estilo/decisão do agente ou invocar `/preferencia <regra>`, sugerir 1 linha curta e observável (nunca vaga) e gravar **somente após confirmação humana**, respeitando o teto de 50 linhas úteis.

### 2. Módulo Puro `template/scripts/lib/preferencias-mantenedor.mjs` (ESM zero-deps, ≤ 150 linhas)
- Exporta:
  - `LIMITE_LINHAS_PREFERENCIAS = 50`
  - `analisarPreferenciasMantenedor(cwd = process.cwd())` →
    ```js
    {
      existe: boolean,
      caminho: 'docs/preferencias.md',
      linhasUteis: number,
      itensAtivos: number,
      acimaLimite50: boolean
    }
    ```
    - `itensAtivos` conta bullets `- ...` fora de comentários HTML (`<!-- ... -->`) e sem marcadores de exemplo do modelo (`_(ex.:`).
  - `formatarResumoPreferenciasSessao(cwd = process.cwd())` → retorna `""` quando `!existe || itensAtivos === 0`; caso contrário retorna:
    - `' Preferências ativas em docs/preferencias.md (N itens; consulte no Gate 0/1).'` (ou acrescenta `' [AVISO: > 50 linhas]'` quando `acimaLimite50 === true`).

### 3. Integração em `hook-agente.mjs` e `metricas-governanca.mjs`
- `template/scripts/hook-agente.mjs`: importa `formatarResumoPreferenciasSessao` e adiciona 1 linha em `obterMensagemSessao` logo após a telemetria de matriz (mantendo `hook-agente.mjs` abaixo de 350 linhas úteis e respeitando o corte de 600 caracteres).
- `template/scripts/lib/metricas-governanca.mjs`:
  - Adiciona `docs/preferencias.md` aos candidatos de `coletarContextoAbertura(raiz)` quando existir;
  - Adiciona `saude.preferencias` com o retorno de `analisarPreferenciasMantenedor(raiz)`.

---

## Interface e Estados Assíncronos

- **Cards clicáveis do Pipeline (6 etapas):** cada nó do pipeline (`Roadmap`, `Proposal`, `Design`, `Specs`, `Tasks`, `Gate 2`) vira um `<button type="button" class="no-stage" data-etapa="...">` com cursor pointer, foco visível e elevação sutil no hover.
- **Modal de Leitura (`#modal-etapa`):** ao clicar em qualquer card do pipeline, chama `GET /api/etapa?nome=<etapa>` exibindo estado `loading`, conteúdo formatado seguro via `escaparHtml` (`success`), estado vazio amigável quando o arquivo da etapa ainda não foi criado (`empty`, ex.: `Gate 2` antes do fechamento) ou erro inline (`error`). Fecha com tecla `Escape`, clique no backdrop ou botão `Fechar` (`aria-label`).
- **Whitelist estrita no servidor:** `lerConteudoEtapaPipeline(cwd, nome)` em `metricas-governanca.mjs` aceita somente `roadmap | proposal | design | specs | tasks | gate2` (HTTP 400 para qualquer outro valor, zero path traversal).
- **Reutilizar vs. Extrair Novo:** reutiliza os tokens CSS e `escaparHtml` existentes em `painel-estilos.mjs` e `painel-script.mjs`, mantendo todos os módulos abaixo de 350 linhas úteis.

---

## Regras de Negócio e Segurança

- **Consentimento humano obrigatório:** o agente nunca escreve em `docs/preferencias.md` silenciosamente; toda inclusão ou poda via `/preferencia` exige confirmação explícita.
- **Anti-diluição (Fatia 42):** teto operacional de 50 linhas úteis em `docs/preferencias.md`, alerta não-bloqueante no `SessionStart`, zero nova pasta de skill (mantendo 19 skills no template) e bloco gerenciado de `template/AGENTS.md` estritamente `<= 85` linhas / `<= 9.500` chars.
- **Zero segredos:** `docs/preferencias.md` guarda exclusivamente estilo operacional/técnico, jamais credenciais ou tokens.
- **Fontes consultadas:** arquitetura verificada fisicamente em `copier.yml`, `template/AGENTS.md`, `template/scripts/hook-agente.mjs`, `template/scripts/lib/metricas-governanca.mjs`, `tests/anti-diluicao-skills-e-openspec-v2.test.mjs`, `tests/contratos-auditorias-e-coerencia.test.mjs` e `tests/guia-skills-e-documentos.test.mjs`.
