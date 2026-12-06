# Proposta — Fatia 29: Feedback Empírico Automático para a Governança (`v4.15.0`)

## Por que
Nos projetos consumidores da governança, agentes frequentemente esbarram em falsos positivos de scripts (`verificar-governanca.mjs`), ambiguidades em regras/skills ou pequenos erros de template, contornando-os localmente para concluir a entrega. Sem um registro estruturado ao final da tarefa, essas correções nunca retornam para o repositório matriz (`governanca-agentica`).

## O que muda
1. **Regra de Feedback Empírico Sem Interrupção (`ciclo-especificacao/SKILL.md` §6 e `template/constitution.md` Artigo 8 §6):**
   - Dispara **somente** quando ocorrer erro, falso positivo ou ambiguidade causada pela própria governança (regras, skills, OpenSpec ou `scripts/`).
   - O agente resolve/contorna localmente sem interromper o fluxo de entrega e, ao final (no **Gate 2**), gera `docs/relatorios/feedback-governanca/AAAA-MM-DD-<slug>.md` (e artefato de conversa quando suportado), citando-o em 1 linha no `entrega-fatia-XX.md`.
2. **Estrutura do Relatório:** Versão da governança + perfil, problema literal encontrado, como foi resolvido/contornado localmente e sugestão objetiva de correção definitiva para a matriz `governanca-agentica`.
3. **Guia Vivo, SemVer `v4.15.0` (`D57`) e Test-First:** Registra `docs/relatorios/feedback-governanca/` em `guia-skills-e-documentos.md`, sincroniza `v4.15.0` (`D57`) e cria `tests/feedback-governanca.test.mjs`.

## Fica de Fora
- Abertura automática de issues ou PRs no GitHub da matriz.
- Geração de relatório quando não houver atrito causado pela governança.
- Novos sensores em `template/scripts/verificar-governanca.mjs`.
