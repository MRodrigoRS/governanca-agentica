---
name: atualizar-governanca
description: Use quando o humano invocar /atualizar-governanca para atualizar o protocolo de governança via Copier (copier update) preservando customizações locais. Não use para editar a própria matriz governanca-agentica nem para implementar fatias de produto.
disable-model-invocation: true
---

# Skill: Atualizar Governança

Orienta a atualização segura dos arquivos de governança em repositórios consumidores quando novas versões forem lançadas na matriz.

## 1. Pré-Requisitos
1. Árvore de trabalho Git limpa (`git status` sem pendências não-comitadas).
2. `uv` instalado no ambiente.

## 2. Execução da Atualização
```bash
uvx copier update
```
O Copier lê `.copier-answers.yml`, baixa a nova versão e executa *3-way merge* via Git.

> **Nota de migração de origem (`_src_path`):** Se `.copier-answers.yml` ainda apontar para `gh:MRodrigoRS/governan-a-de-agentes-v2`, atualize para `gh:MRodrigoRS/governanca-agentica` antes de rodar `uvx copier update`.

## 3. Migração v3 → v4 (Somente Projetos Legados v3)
Caso o projeto esteja migrando da Governança v3 para a v4 (Rolling Wave), carregue e execute [references/migracao-v3-para-v4.md](references/migracao-v3-para-v4.md).

## 4. Verificação de Propriedade de Arquivos (`git status` / `git diff`)
- **Arquivos da Governança (Substituídos):** `scripts/` (incluindo `scripts/lib/`), `lefthook.yml`, `.github/workflows/ci.yml`, `.gitattributes`, `abrir-painel.bat`, `docs/guia-skills-e-documentos.md`, `.agents/rules/`, `.agents/skills/` e `.agents/hooks.json`. Skills externas instaladas via `skills.sh` em `.agents/skills/` (como `grill-me`) devem ser preservadas após o merge.
- **Arquivos Mistos (Mesclados):** `AGENTS.md` e `constitution.md`. Confirme atualização do bloco `<!-- governanca:inicio ... -->` e preservação de `## Cláusulas Adicionais Deste Projeto` / `## Regras Específicas Deste Projeto`.
- **Arquivos do Projeto (Intocados via `_skip_if_exists`):** `openspec/`, `.mcp.json`, `docs/arquitetura.md`, `docs/catalogo-reuso.md`, `docs/particularidades.md`, `docs/runbook.md`, `docs/aprendizados.md`, `docs/conhecimento/`, `docs/entregas/*.md`, `docs/adr/`, `README.md`, `.env.example`, `.gitignore`, `CHANGELOG.md` e código-fonte.
- **Checagem Não-Destrutiva de Novidades em `_skip_if_exists`:** Após o `copier update`, consulte brevemente o `CHANGELOG` da nova versão da governança para verificar se entraram trechos novos em arquivos protegidos (ex.: novas linhas em `.gitignore`, Seção 6 de `docs/runbook.md`, Seção 6 de `docs/arquitetura.md` ou subbloco em `openspec/project.md`). Se houver novidades relevantes, apresente-as ao humano e ofereça adicionar **somente os trechos novos**, sem sobrescrever o conteúdo existente.

## 5. Prova de Saúde Pós-Atualização
```bash
node scripts/verificar-governanca.mjs
npm test # ou pytest / cargo test
```

## 6. Commit de Atualização (Com Aprovação Humana — Artigo 11)
Apresente o resumo das mudanças ao humano e, **somente após autorização explícita**, execute:
```bash
git add .
git commit -m "chore(governanca): atualiza protocolo para governanca v4"
```
