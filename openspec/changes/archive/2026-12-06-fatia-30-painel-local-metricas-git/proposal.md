# Proposta: Fatia 30 — Painel Web Local de Métricas Git e Tokens (`painel-projeto`)

## Por que

Projetos desenvolvidos com agentes de IA dependem criticamente de visibilidade sobre o tamanho real do código, orçamento de contexto (estimativa de tokens) e áreas de alta rotatividade (*churn*). Embora `verificar-governanca.mjs` já aplique travas determinísticas no commit, não existe hoje uma ferramenta visual sob demanda que permita ao desenvolvedor humano inspecionar a evolução dos commits, adições/remoções de linhas, peso em tokens por arquivo e saúde estrutural (`> 350` linhas úteis) tanto na própria matriz `governanca-agentica` quanto em qualquer projeto gerado pelo Copier.

## O que muda

- Cria o motor zero-dependências [`template/scripts/lib/metricas-git.mjs`](../../../template/scripts/lib/metricas-git.mjs) para extrair métricas do repositório Git atual (`git log --numstat`, `git ls-files`, branch, autores, linhas úteis, estimativa de tokens, divisão Produção/Testes/Docs, hotspots de churn e alertas de arquivos > 350 linhas).
- Cria o renderizador [`template/scripts/lib/painel-html.mjs`](../../../template/scripts/lib/painel-html.mjs) e o servidor HTTP local efêmero [`template/scripts/painel-projeto.mjs`](../../../template/scripts/painel-projeto.mjs) (`127.0.0.1`, porta livre automática, `GET /api/metricas` vivo a cada F5/botão Atualizar, `POST /api/encerrar` e flags `--no-open`, `--port`, `--json`).
- Disponibiliza o atalho Windows [`template/abrir-painel.bat`](../../../template/abrir-painel.bat) (para projetos consumidores) e [`abrir-painel.bat`](../../../abrir-painel.bat) (na raiz da matriz), além de `npm run painel`.
- Atualiza [`template/scripts/lib/classificar-arquivos.mjs`](../../../template/scripts/lib/classificar-arquivos.mjs), [`docs/arquitetura.md`](../../../docs/arquitetura.md), [`template/docs/guia-skills-e-documentos.md`](../../../template/docs/guia-skills-e-documentos.md), [`AGENTS.md`](../../../AGENTS.md), [`template/AGENTS.md`](../../../template/AGENTS.md), [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) e sincroniza SemVer para `v4.16.0` (`D58`).

## Fica de Fora

- Instalação de pacotes externos (`tiktoken`, `express`, bundlers ou bibliotecas de gráficos).
- Persistência em banco de dados ou armazenamento de histórico em arquivos dentro do repositório.
- Execução como daemon permanente em segundo plano ou novos bloqueios em `verificar-governanca.mjs`.
