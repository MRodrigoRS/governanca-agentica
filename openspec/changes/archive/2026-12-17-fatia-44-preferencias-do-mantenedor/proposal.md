# Proposta — Fatia 44: Memória Enxuta de Preferências do Mantenedor

## Por que

Hoje o ecossistema da governança separa bem o domínio do produto (`docs/conhecimento/`), cicatrizes técnicas (`docs/aprendizados.md`) e peculiaridades de SO/ambiente (`docs/particularidades.md`), mas não oferece um espaço curto e padronizado para as **preferências operacionais e estéticas recorrentes do mantenedor** (como estilo de revisão, densidade visual, aversões técnicas e postura de autonomia). Sem isso, o dono do projeto repete as mesmas correções a cada sessão ou quando alterna entre Antigravity, Claude Code, Codex e Cursor.

Instituir `docs/preferencias.md` — versionado no Git, protegido em `_skip_if_exists` no Copier, com teto enxuto de ≤ 50 linhas úteis, preenchível via `/preferencia` e sinalizado automaticamente no `SessionStart` e no Painel Vivo — entrega portabilidade real de estilo entre harnesses sem reintroduzir diluição de contexto.

## O que muda

1. **Modelo `template/docs/preferencias.md` (e `docs/preferencias.md` na matriz) + `_skip_if_exists` no `copier.yml`:**
   - Organizado em 4 blocos curtos (Comunicação & Revisão, Arquitetura & Stack, Interface & Ergonomia, Fluxo & Autonomia);
   - Regra anti-lixo explícita (somente preferências curtas, binárias e observáveis; teto ≤ 50 linhas úteis) e roteiro embutido da micro-entrevista opcional de 4–5 perguntas para `/preferencia`.
2. **Módulo Puro `template/scripts/lib/preferencias-mantenedor.mjs` (ESM zero-deps, ≤ 150 linhas):**
   - Analisa `docs/preferencias.md`, calcula `existe`, `linhasUteis`, `itensAtivos`, `acimaLimite50` (ignorando placeholders/comentários) e gera o resumo compacto `formatarResumoPreferenciasSessao(raiz)` para o `SessionStart`.
3. **Integração no `SessionStart` (`template/scripts/hook-agente.mjs`) e no Painel Vivo Interativo (`metricas-governanca.mjs`, `painel-projeto.mjs`, `painel-html/estilos/script`):**
   - `SessionStart` injeta aviso compacto quando houver preferências ativas (e sinaliza aviso se exceder 50 linhas úteis), mantendo teto total ≤ 600 caracteres;
   - `metricas-governanca.mjs` contabiliza `docs/preferencias.md` no `contextoAbertura`, expõe `saude.preferencias` e lê o conteúdo seguro das 6 etapas do pipeline (`roadmap | proposal | design | specs | tasks | gate2`);
   - `painel-projeto.mjs` expõe `GET /api/etapa?nome=...` (whitelist estrita, zero path traversal) e os 6 cards do pipeline passam a ser clicáveis, abrindo um modal de leitura (com `Escape`, clique fora e botão Fechar).
4. **Atalho `/preferencia`, Integridade Referencial, CI/Lefthook, SemVer `v4.30.0` (`D72`) e Suíte Test-First (`tests/preferencias-mantenedor.test.mjs`).**

## Fica de Fora

- Nova pasta de skill em `template/.agents/skills/` (preservando a contagem enxuta de 19 skills no template);
- Banco vetorial, grafo neural ou persistência fora do Git;
- Escrita automática de preferências sem confirmação humana explícita;
- Bloqueio `exit 1` em `template/scripts/verificar-governanca.mjs` por excesso de linhas em `docs/preferencias.md` (alerta informativo).
