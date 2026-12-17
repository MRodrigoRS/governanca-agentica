# Preferências do Mantenedor — `governanca-agentica`

> **Papel:** Preferências operacionais e técnicas do mantenedor deste repositório matriz (teto recomendado ≤ 50 linhas úteis; atualizado via `/preferencia` sempre com confirmação humana).

## Comunicação e Revisão
- Seja direto e fiel em avaliações técnicas: discorde abertamente quando uma ideia for over-engineering ou teatro visual.
- Em decisões não triviais, exponha trade-offs de forma concisa e recomende 1 opção clara.

## Arquitetura e Stack
- Priorize soluções locais, portáteis (Windows PowerShell 5.1 + Linux/CI) e zero dependências externas nos scripts da matriz.
- Prefira simplicidade determinística e módulos abaixo de 350 linhas úteis (Catraca Anti-Monólito).

## Interface e Ergonomia
- Em ferramentas visuais locais (como o Painel Vivo), priorize densidade compacta, feedback em tempo real, animações com propósito e controles interativos claros.

## Fluxo e Autonomia
- Respeite rigorosamente os Gates 1 e 2 e nunca execute `git commit`, `git push` ou `git tag` sem autorização explícita.
