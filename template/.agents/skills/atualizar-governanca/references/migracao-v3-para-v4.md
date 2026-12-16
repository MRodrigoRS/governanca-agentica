# Referência — Roteiro de Migração Governança v3 → v4 (`atualizar-governanca`)

> Carregue esta referência apenas quando o projeto consumidor estiver migrando da Governança v3 para a v4 (Rolling Wave).

1. **Criação de `openspec/roadmap.md`:**
   - Crie `openspec/roadmap.md` com as 3 seções atuais (D44): `## 1. Invariantes Globais do Gate 0`, `## 2. Mapa Macro de Capacidades` e `## 3. Fila Executável de Fatias (Rolling Wave Cirúrgico)`.
2. **Preservação de Fatias Legadas:**
   - Arquivos legados `openspec/roadmap/fatia-*.md` já existentes continuam protegidos pela regra de retrocompatibilidade v3. Não é necessário apagá-los nem reescrevê-los.
3. **Registro de Fatias Pendentes em Blocos:**
   - Para cada fatia pendente futura, crie um bloco `### [ ] fatia-XX-<slug>` em `openspec/roadmap.md` com as 4 âncoras obrigatórias: `Depende de`, `Objetivo de Valor`, `O que ENTRA` e `O que FICA DE FORA`.
4. **Simplificação de `openspec/project.md`:**
   - Na Seção 3 de `openspec/project.md`, remova a tabela estática redundante e aponte para `openspec/roadmap.md`.
5. **Aproveitamento da Via 1.5:**
   - Refatorações e bumps de versões já presentes em `package.json` agora podem ser comitados sem delta artificial usando os tipos convencionais `refactor`, `perf`, `style`, `chore` e `build`.
6. **Instalação das Agent Skills Upstream (`grill-me` / `grilling`):**
   - Caso `.agents/skills/grill-me/` ainda não exista no repositório alvo após a atualização, instale o pacote canônico via `skills.sh`:
     ```bash
     npx --yes skills add mattpocock/skills --skill grill-me grilling -y
     ```
