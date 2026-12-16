# Entrega — Fatia 42: Abertura Mais Leve, Skills Modulares e Padrões 2026 (`v4.28.0`)

## O que mudou na prática
- **Abertura de sessão muito mais enxuta sem perder nenhuma regra:** o arquivo principal de instruções e a Constituição continuam sendo carregados juntos na abertura (garantindo que o agente nunca esqueça as regras), mas toda prosa repetida foi condensada para cláusulas diretas — reduzindo o tamanho da Constituição em mais de 54% mantendo todos os 14 Artigos e limites numéricos intactos.
- **Skills organizadas sob demanda:** as 4 skills mais longas do protocolo (ciclo de desenvolvimento, revisão forense, mesa de descoberta e atualização via Copier) agora ficam curtas e objetivas, carregando seus moldes e checklists completos apenas na hora em que são realmente necessários.
- **Disparo mais preciso e seguro das 20 skills:** todas as skills agora informam claramente quando usar e quando **não** usar, e as 10 skills estritamente manuais (como auditorias e atualizações) ficam protegidas contra disparo automático acidental.
- **Alinhamento ao ecossistema atual:** o protocolo passou a usar os comandos modernos do OpenSpec v2 e a priorizar navegação via linha de comando enxuta (`@playwright/cli` / `agent-browser`) antes do Playwright MCP para economizar tokens em verificações visuais.

## Onde encontrar e como usar
- **Instruções e Constituição atualizadas:** `template/AGENTS.md` e `template/constitution.md` (propagados automaticamente para projetos consumidores via `uvx copier update`).
- **Referências sob demanda das skills:** novas pastas `references/` dentro de `template/.agents/skills/ciclo-especificacao/`, `revisar-fatia/`, `mesa-de-descoberta/` e `atualizar-governanca/`.
- **Registro da decisão e versão:** `00_INDICE_E_DECISOES.md` (`D70`), `CHANGELOG.md` (`4.28.0`) e `package.json`.

## Como testar na prática
1. Na raiz do repositório, execute `node --test tests/anti-diluicao-skills-e-openspec-v2.test.mjs` para confirmar que todas as 5 garantias novas passam.
2. Execute `npm test` para validar toda a suíte automatizada da matriz (`254` testes sem regressões).
3. Abra `template/AGENTS.md` e `template/constitution.md` para conferir que ambos permanecem vinculados na abertura, mais leves e com todos os 14 Artigos preservados.
