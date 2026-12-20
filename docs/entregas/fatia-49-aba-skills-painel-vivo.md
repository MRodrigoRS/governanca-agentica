# Entrega — Fatia 49: Aba `Skills` no Painel Vivo (`v4.35.0` / `D77`)

## O que mudou na prática

O Painel Vivo ganhou a **4ª aba `Skills`**, permitindo visualizar rapidamente todas as skills ativas no projeto em modo somente-leitura, offline e sem dependências externas. As skills são automaticamente classificadas em três grupos — **Nativas da Governança**, **OpenSpec (`/openspec-*`)** e **Externas (`skills.sh`)** — sem duplicação entre `.agents/skills/` e `template/.agents/skills/` na matriz.

Quando há skills externas, o painel cruza os metadados com `skills-lock.json` na raiz (`source`, `commit` e `computedHash`) e exibe um alerta visual claro caso alguma skill externa esteja sem registro no lockfile (ou se o JSON estiver inválido). O usuário pode filtrar por grupo, pesquisar por nome ou descrição e abrir o `SKILL.md` completo na modal compartilhada com o botão **Copiar texto**.

## Onde encontrar e como usar

- **Coletor seguro de skills:** `template/scripts/lib/skills-projeto.mjs` (reaproveita `SKILLS_NATIVAS_GOVERNANCA` exportada de `template/scripts/lib/sensores-maturidade.mjs`).
- **Interface da 4ª aba:** `template/scripts/lib/painel-script-skills.mjs`, integrada em `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-script.mjs` e `template/scripts/lib/painel-estilos.mjs`.
- **Rotas HTTP somente-leitura:** `GET /api/skills` e `GET /api/skill?nome=<slug>` em `template/scripts/painel-projeto.mjs` (whitelist estrita anti-path-traversal).
- **Testes automatizados:** `tests/painel-aba-skills.test.mjs`.

Para usar, abra o painel com `npm run painel` (ou dois cliques em `abrir-painel.bat`) e clique na aba **`Skills`**.

## Como testar na prática

1. Execute `npm run painel` (ou `abrir-painel.bat`) na raiz do repositório.
2. Clique na aba **`Skills`** e confira os KPIs (**Total: 20**, **Nativas: 20**, **OpenSpec: 0**, **Externas: 0**).
3. Use o combobox de filtro por grupo e digite parte de um nome ou descrição no campo de busca (o cursor permanece no input).
4. Clique em um card (ex.: `ciclo-especificacao` ou `auditar-governanca`), confira a leitura completa do `SKILL.md`, teste **Copiar texto** e feche com `Esc` ou clique fora.
5. Para validar a proteção contra *path traversal*, acesse `/api/skill?nome=../../.env` e confirme resposta HTTP `400`.
