# Entrega — Fatia 46: Evolução de Linhas por Commit, Filtro por Autor, Paginação 20x, Copiar na Modal e Modo `--lan` (`v4.32.0`)

## O que mudou na prática

- **Gráfico de Linha Interativo por Commit (Histórico Completo Paginado):** substituiu o recorte fixo de 30 dias por um gráfico de linha SVG puro (25 commits por página, desde o commit `#1`, com botões `Anterior` / `Próxima`) onde cada bolinha representa um commit posicionado no total acumulado de linhas — subindo em verde (`#38d97c`) quando o saldo é positivo e descendo em vermelho (`#ef4444`) quando há redução líquida. Clicar em qualquer bolinha destaca o ponto e exibe logo abaixo a legenda completa do commit (`#índice`, data, autor, `+adições / -remoções`, saldo, total de linhas e mensagem).
- **Filtro por Autor de Commit (`GET /api/metricas?autor=...`):** combobox no topo da aba **Métricas Git & Código** listando todos os autores com contagem de commits e recalculando KPIs de histórico, gráfico, Hotspots e tabela de commits para o autor selecionado.
- **Paginação de 20 em 20 no Histórico Completo de Commits:** a tabela **Commits Recentes** exibe todos os commits desde o início do repositório, paginados de 20 em 20 (`Anterior` / `Próxima`).
- **Botão `Copiar texto` na Modal Compartilhada (`#modal-etapa`):** disponível em todas as leituras de texto (cards do pipeline OpenSpec e documentos da aba `Documentos & Prints`), oculto automaticamente ao visualizar imagens/prints.
- **Acesso Opcional na Rede Local (`--lan` / `npm run painel:lan`):** bind opcional em `0.0.0.0` exibindo o endereço Wi-Fi local para visualização no celular, mantendo o padrão `127.0.0.1` e bloqueando `POST /api/encerrar` (HTTP 403) para IPs remotos.
- **Modularidade (Artigo 14):** extração de `template/scripts/lib/painel-script-git.mjs`, mantendo todos os módulos abaixo de 350 linhas úteis e zero dependências externas.

## Onde encontrar e como usar

- **Abrir localmente:** `npm run painel` (ou dois cliques em `abrir-painel.bat` no Windows).
- **Abrir para a rede Wi-Fi local (celular):** `npm run painel:lan` (ou `abrir-painel.bat --lan`).
- **Módulos principais:** `template/scripts/lib/metricas-git.mjs`, `template/scripts/lib/painel-script-git.mjs`, `template/scripts/painel-projeto.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-estilos.mjs`, `template/scripts/lib/painel-script.mjs` e `template/scripts/lib/painel-script-docs.mjs`.

## Como testar na prática

1. Execute `npm run painel` (ou `npm run painel:lan` para testar também no celular pela mesma rede Wi-Fi).
2. Abra a aba **Métricas Git & Código**, clique em diferentes bolinhas do gráfico **Evolução de Linhas por Commit** para conferir a legenda do commit e navegue com `Anterior` / `Próxima` até o início do histórico.
3. Selecione um autor no filtro **Filtrar por autor** e navegue pelas páginas de 20 em 20 em **Commits Recentes**.
4. Abra qualquer card do pipeline ou documento na aba **Documentos & Prints** e clique em **Copiar texto** na modal.
