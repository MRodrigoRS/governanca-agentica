---
trigger: glob
globs: "template/**, tests/**, copier.yml, lefthook.yml, .github/**"
description: "Regras específicas do repositório matriz governanca-agentica (Copier, scripts ESM, testes e Padrão Universal)"
---

# Regras da Matriz — `governanca-agentica`

> **Escopo:** Evolução do template Copier (`template/`), scripts determinísticos (`template/scripts/`) e suíte de testes (`tests/`).

---

## 1. Isolamento Copier e Padrão Universal Puro (D40)
- Tudo o que é distribuído aos projetos consumidores vive estritamente dentro de `template/` (configurado em `copier.yml` via `_subdirectory: template`).
- Arquivos editáveis pelo projeto consumidor devem estar protegidos em `_skip_if_exists` no `copier.yml` ou isolados com marcadores `governanca:inicio` / `governanca:fim`.
- **Proibido wrappers proprietários:** Nunca crie `.claude/`, `.cursor/`, `.vscode/`, `CLAUDE.md`, `GEMINI.md` ou `.github/prompts|instructions|agents` nem na raiz nem em `template/`.

---

## 2. Scripts Determinísticos e Catraca Anti-Monólito
- Todos os arquivos em `template/scripts/` e `tests/` devem usar JavaScript ESM puro sem dependências externas de `npm`.
- `template/scripts/*.mjs` são classificados como código de produção nesta matriz (`classificar-arquivos.mjs`).
- Todos os scripts em `template/scripts/` e `template/scripts/lib/` devem permanecer abaixo do teto de 350 linhas úteis (Artigo 14); novos sensores e guardas devem nascer em módulos dedicados sob `template/scripts/lib/`.
- Variáveis exclusivas de ambiente/harness (como `CLAUDE_PROJECT_DIR`, `CI`, `PATH`) que não pertencem a `.env.example` devem estar em `variaveisIgnoradas` no verificador.

---

## 3. Sincronia SemVer, Integridade Referencial e Paridade com `template/README.md.jinja`
- Alterações em cabeçalhos `governanca:inicio` ou templates versionados devem manter sincronia exata com a versão em `package.json`.
- Sempre que adicionar novo documento em `template/docs/`, skill em `template/.agents/skills/` ou regra em `template/.agents/rules/`, atualize `template/AGENTS.md` e `template/README.md.jinja` para manter verde o teste de integridade referencial bidirecional em `tests/template-docs.test.mjs`.
- Da mesma forma, toda alteração estrutural de pastas/arquivos principais desta matriz deve atualizar `docs/arquitetura.md` (§5 Mapa Físico de Módulos).

---

## 4. Checklist Anti-Contradição (Ao Criar ou Alterar Regras/Skills)
- **Par Oposto:** regra de backend com efeito visual exige checar `web-ui-pwa.md.jinja` (e vice-versa); mudança de fluxo ou Gate em skill exige checar `template/constitution.md` e `template/AGENTS.md`.
- **Revisão de `glob`:** confirme que os `globs` da regra realmente cobrem todas as pastas onde o agente aplicará o novo padrão.
- **Fonte Única sem Eco:** evite duplicar números, contagens ou tokens mutáveis fora do documento dono; quando inevitável (ex.: comandos `/`, scripts nativos, contagem de controles), trave a paridade por teste em `tests/guia-skills-e-documentos.test.mjs`.
- **Rede Extra:** após ciclos densos de evolução da matriz, execute `/auditar-governanca` para detectar contradições semânticas sutis.
