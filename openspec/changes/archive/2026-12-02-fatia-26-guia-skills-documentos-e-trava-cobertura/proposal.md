# Proposta: Guia Vivo de Skills e Documentos com Trava Bidirecional (`guia-skills-e-documentos`)

## Por que

Com **16 skills** e mais de uma dezena de arquivos distribuídos entre `openspec/`, `docs/`, `.agents/`, raiz e artefatos de conversa, o usuário humano precisa de um guia único, claro e sempre atualizado explicando para que serve cada comando, quando usá-lo, o que cada arquivo guarda e quem o mantém. Além disso, sem uma trava automatizada por código, novas skills ou documentos criados no futuro podem ficar esquecidos ou virar ponteiros mortos no guia.

## O que muda

- Criação do guia em fonte única `template/docs/guia-skills-e-documentos.md` (sem duplicação na raiz, seguindo o padrão de `template/constitution.md`, e mantido **fora** de `_skip_if_exists` no `copier.yml` para atualizar via `copier update`).
- Estrutura em 4 blocos práticos: (1) Cola Rápida ("Quero fazer X → Qual comando usar?"), (2) Fluxograma Visual Mermaid da esteira completa, (3) Catálogo das 16 skills agrupadas por fase (comando, o que faz, quando usar, quando não usar, o que lê, o que gera), (4) Mapa completo de documentos e artefatos (`openspec/`, `docs/`, `.agents/rules/`, `.agents/`, raiz, relatórios sob demanda e artefatos efêmeros da conversa).
- **Trava Bidirecional Determinística (`tests/guia-skills-e-documentos.test.mjs`):** varre fisicamente o `template/` e **falha** no `npm test`/CI/Lefthook caso exista skill, rule ou documento órfão fora do guia OU caso o guia cite qualquer item inexistente, validando também a ausência em `_skip_if_exists` no `copier.yml`.
- Registro em `template/AGENTS.md` (`<= 130` linhas no bloco gerenciado), `template/README.md.jinja`, `README.md`, `AGENTS.md` (raiz) e verificação no job Copier de `.github/workflows/ci.yml`.
- Sincronia SemVer `v4.12.0` (`D54`) e flexibilização SemVer em `tests/auditoria-produto-skill.test.mjs`.

## Fica de Fora

- Novos sensores em `template/scripts/verificar-governanca.mjs` (o enforcement determinístico na matriz ocorre via suíte `tests/` executada no Lefthook e CI).
- Duplicação manual do guia em `docs/` na raiz da matriz.
- Alteração de lógica ou prompts das 16 skills existentes.
