# Proposta — Fatia 39: Notificação Automática de Atualização da Governança

## Por que
Repositórios consumidores que adotam a Governança Agêntica via Copier registram a versão instalada em `.copier-answers.yml` (`_commit` e `_src_path`), mas atualmente não recebem nenhum aviso automático quando uma nova release é publicada na matriz `governanca-agentica`. Como resultado, melhorias críticas de segurança, ergonomia de hooks e correções de protocolo só chegam aos projetos quando o desenvolvedor lembra manualmente de verificar e rodar `uvx copier update`.

## O que muda
1. **Módulo puro `template/scripts/lib/verificar-atualizacao.mjs`:**
   - Lê `.copier-answers.yml` (`_commit` e `_src_path`), normaliza a URL Git de origem (`gh:owner/repo` → `https://github.com/owner/repo.git`, com fallback para a URL oficial da matriz quando `_src_path` for caminho local).
   - Consulta as tags remotas via `git ls-remote --tags` com timeout curto (~2s) e compara versões SemVer (`vX.Y.Z`, tratando sufixos `-N-gHASH` do Copier).
   - Mantém cache local de 24 horas em `.git/governanca-update-cache.json` para não impactar commits seguidos nem falhar em ambiente offline (`exit 0` garantido).
2. **Disparo automático no `post-commit` (Lefthook) e no `SessionStart` (`hook-agente.mjs`):**
   - Adiciona o estágio `post-commit` em `template/lefthook.yml` invocando `node scripts/lib/lefthook-runner.mjs post-commit`.
   - Injeta o aviso de atualização logo no início de `obterMensagemSessao` em `template/scripts/hook-agente.mjs` (antes do resumo de mudanças ativas para não ser truncado pelo teto de 600 caracteres).
3. **Sincronia SemVer `v4.25.0` (`D67`), `docs/arquitetura.md §5` e suíte Test-First `tests/notificacao-atualizacao.test.mjs`.**

## Fica de Fora
- Bloqueio de commit, push ou sessão (`exit 1`) por versão desatualizada.
- Workflows do GitHub Actions abrindo Issues ou PRs automáticos nos repositórios consumidores.
- Notificações pop-up/toast nativas de sistema operacional fora do terminal/sessão do agente.
- Novos sensores dentro de `template/scripts/verificar-governanca.mjs`.
