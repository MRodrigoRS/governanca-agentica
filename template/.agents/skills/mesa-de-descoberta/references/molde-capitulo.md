# Referência — Molde Padronizado de Capítulo (`mesa-de-descoberta`)

> Compatível com **NotebookLM**, **Obsidian** (frontmatter + links relativos) e **Mermaid**. Grave somente após **permissão explícita** do humano.

```markdown
---
id: "<NN>-<slug>"
tema: "<Título claro do tema>"
especialidade: ["Produto", "Arquitetura"]
status: rascunho # rascunho | consolidado | promovido
relacionados: ["<XX>-<outro-slug>"]
---

# <NN> — <Título do Capítulo>

## Contexto e Pergunta Central
Qual problema, dúvida ou cenário motivou esta reflexão e quais premissas foram assumidas.

## Conclusões e Regras de Negócio
Lista objetiva das decisões, invariantes, exceções e exemplos concretos acordados na mesa.

## Trade-offs e Alternativas Descartadas
O que foi considerado e rejeitado, com o porquê (evita rediscutir o mesmo caminho no futuro).

## Conexões e Fios em Aberto
- Relacionado a: [Título do Capítulo Relacionado](./<NN>-<slug>.md)
- Perguntas pendentes para sessões futuras:
  - [ ] <Fio em aberto 1>
```
