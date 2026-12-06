# Desenho Técnico — Fatia 29: Feedback Empírico Automático (`v4.15.0`)

## Contratos, Dados e Schemas
- **Contrato em `template/constitution.md` (Artigo 8 §6 — Gate 2):** Incluir menção concisa ao registro opcional `docs/relatorios/feedback-governanca/` apenas quando houver atrito/erro causado pela própria governança.
- **Contrato em `template/.agents/skills/ciclo-especificacao/SKILL.md` (§6 Gate 2):**
  - Passo condicional após resolver a tarefa local (sem interromper o fluxo): se houve erro, falso positivo ou ambiguidade causada pela governança, gerar `docs/relatorios/feedback-governanca/AAAA-MM-DD-<slug>.md` (e artefato de conversa quando suportado) com: (1) versão da governança + perfil, (2) o que aconteceu (arquivo/regra/script), (3) como foi contornado/corrigido localmente, e (4) sugestão objetiva de correção na matriz `governanca-agentica`.
  - Citar o caminho em 1 linha no `entrega-fatia-XX.md` (em fatias normais sem atrito, nada é gerado).
- **Mapa do Guia Vivo (`template/docs/guia-skills-e-documentos.md` §4.4):** Adicionar `docs/relatorios/feedback-governanca/` na tabela de relatórios sob demanda.

## Interface e Estados Assíncronos
- Não se aplica: fatia documental/normativa do protocolo `governanca-agentica` (perfil `cli-biblioteca`).

## Regras de Negócio e Segurança
- **Zero Ruído:** Proibido gerar relatório de feedback quando o problema for exclusivamente do código do projeto e não da governança.
- **Zero Interrupção:** O agente não deve parar o desenvolvimento no meio da tarefa para discutir melhoria de governança; primeiro entrega a tarefa, depois emite o artefato no Gate 2.
- **Sincronia SemVer `v4.15.0` (`D57`):** Atualizar `package.json`, `template/constitution.md`, `template/AGENTS.md`, `template/openspec/project.md.jinja`, `catalogo-stacks.md`, `00_INDICE_E_DECISOES.md`, `README.md`, `CHANGELOG.md` e flexibilizar `4.14+` em `tests/revisar-conhecimento-skill.test.mjs`.
- **Fontes consultadas:** Leitura física de `template/.agents/skills/ciclo-especificacao/SKILL.md`, `template/constitution.md` e `template/docs/guia-skills-e-documentos.md`.
