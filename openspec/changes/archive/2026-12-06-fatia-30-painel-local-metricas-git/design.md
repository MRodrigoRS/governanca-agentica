# Design Técnico: Fatia 30 — Painel Web Local de Métricas Git

## Contratos, Dados e Schemas

- **Módulo de Coleta (`template/scripts/lib/metricas-git.mjs`, < 350 linhas):**
  - Exporta `estimarTokens(conteudo)` (heurística calibrada `Math.ceil(conteudo.length / 4)` sobre texto normalizado), `ehArquivoIgnorado(caminho)` (ignora `node_modules/`, `.git/`, `dist/`, `build/`, `.next/`, lockfiles `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `Cargo.lock`, `poetry.lock` e extensões binárias) e `coletarMetricasProjeto(cwd)`.
  - Usa `execFileSync('git', [...], { cwd })` (sem shell injection) para:
    - `git rev-parse --show-toplevel` e `git rev-parse --abbrev-ref HEAD`
    - `git log --no-merges --numstat --format=@@@%H|%aI|%an|%s` (limitado por padrão aos últimos 500 commits para manter resposta < 200ms)
    - `git ls-files -z` para ler apenas arquivos rastreados no `HEAD` (ou working tree se houver) e calcular linhas úteis, tokens estimados e categoria (`classificar-arquivos.mjs`: `testes`, `documentacao`, `producao`).
  - Contrato JSON de saída (`GET /api/metricas`):
    ```json
    {
      "geradoEm": "ISO-8601",
      "projeto": { "nome": "string", "raiz": "string", "branch": "string" },
      "resumo": { "totalCommits": 0, "totalAutores": 0, "totalArquivos": 0, "linhasUteis": 0, "tokensEstimados": 0, "adicoesTotais": 0, "remocoesTotais": 0 },
      "categorias": { "producao": { "arquivos": 0, "linhas": 0, "tokens": 0 }, "testes": { ... }, "documentacao": { ... } },
      "serieTemporal": [{ "data": "YYYY-MM-DD", "commits": 0, "adicoes": 0, "remocoes": 0, "saldo": 0 }],
      "topArquivos": [{ "caminho": "string", "categoria": "string", "linhasUteis": 0, "tokensEstimados": 0, "acimaLimite350": false }],
      "hotspots": [{ "caminho": "string", "alteracoes": 0, "adicoes": 0, "remocoes": 0 }],
      "commitsRecentes": [{ "hash": "string", "data": "ISO-8601", "autor": "string", "mensagem": "string", "adicoes": 0, "remocoes": 0 }]
    }
    ```
- **Servidor & CLI (`template/scripts/painel-projeto.mjs`, < 350 linhas):**
  - Flags: `--no-open`, `--port=<n>`, `--json`, `--cwd=<caminho>`.
  - `node:http` escutando estritamente em `127.0.0.1` (porta `0` ou informada).
  - Abertura automática de browser: `cmd /c start "" <url>` (win32), `open <url>` (darwin), `xdg-open <url>` (linux).
- **Atalho Windows (`template/abrir-painel.bat` e `abrir-painel.bat`):**
  - Verifica se Node.js está no `PATH`; resolve `%~dp0scripts\painel-projeto.mjs` (ou `%~dp0template\scripts\painel-projeto.mjs` na matriz) e executa mantendo a janela informativa enquanto o servidor estiver ativo.

## Interface e Estados Assíncronos

- **Exceção Técnica ao Artigo 1 (Ferramenta de Diagnóstico CLI Read-Only):** Conforme os invariantes da matriz, scripts sob `template/scripts/` são 100% zero-dependências externas para operar em qualquer stack (Python, Rust, Godot, Node). Por isso, `painel-html.mjs` gera HTML5 semântico + CSS moderno (responsivo, tema escuro/claro limpo, contraste adequado) e gráficos SVG puros sem frameworks externos.
- **Estados Assíncronos (Artigo 6):**
  - `loading`: skeletons/indicador enquanto `fetch('/api/metricas')` carrega;
  - `empty`: mensagem orientando caso o repositório ainda não tenha commits;
  - `error`: banner legível em português humano com botão "Tentar novamente";
  - `success`: cards de resumo, gráfico SVG de adições/remoções por dia, barras de proporção Produção/Testes/Docs, tabela de Top Arquivos (destacando `> 350` linhas), tabela de Hotspots e lista de commits recentes, além de botões "Atualizar agora" (equivalente a F5) e "Encerrar servidor".

## Regras de Negócio e Segurança

- **Zero Shell Injection:** Todos os comandos `git` e abertura de navegador usam `execFileSync`/`spawn` com array de argumentos (`shell: false` no POSIX; URL validada `http://127.0.0.1:<porta>` no `start` do Windows).
- **Binding Local Estrito:** Servidor aceita conexões apenas em `127.0.0.1` (sem exposição em `0.0.0.0`).
- **Higiene de Git e Copier:** Nenhum arquivo de cache é gravado no repositório; `template/abrir-painel.bat` tem `eol=crlf` garantido em `.gitattributes` e é propagado pelo Copier para projetos consumidores.
- **Fontes Consultadas:** Documentação nativa do Node.js ESM (`node:http`, `node:child_process`) e código real da matriz (`template/scripts/lib/classificar-arquivos.mjs`, `template/scripts/verificar-governanca.mjs`, `docs/arquitetura.md`).
