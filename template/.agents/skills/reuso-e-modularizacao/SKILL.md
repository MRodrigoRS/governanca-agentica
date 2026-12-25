---
name: reuso-e-modularizacao
description: Use quando invocar /auditar-reuso ou revisar reúso de componentes (docs/catalogo-reuso.md), tokens de movimento, Component-as-Asset e arquivos acima do teto anti-monólito de 350 linhas (Artigo 14). Não use para refatorar código diretamente sem aprovação humana nem para vistoria visual no navegador (/vistoria-ui).
---

# Skill: Governança de Reúso, Tokens de Movimento e Component-as-Asset

Esta skill orienta o agente na prevenção de deriva estética/cinética e na eliminação de arquivos monolíticos, aplicando o **Artigo 14 da Constituição** em aplicações Web, Desktop, Mobile e Jogos/Simulações.

---

## 1. Modos de Atuação da Governança de Reúso

```mermaid
flowchart TD
    A["Desenvolvimento de Software"] --> B{"Momento da Ação"}
    B -->|Planejamento / Codificação| C["Modo Preventivo (Artigo 14)"]
    B -->|Higienização / Revisão| D["Modo Corretivo (/auditar-reuso)"]

    C --> C1["Gate 0: Tokens Base na Fatia 01"]
    C --> C2["Gate 1: Matriz Reutilizar vs. Extrair"]
    C --> C3["Refatorar: Componentes <= 350 linhas"]

    D --> D1["Varredura de Deriva e Monólitos"]
    D --> D2["Gera Proposta de Refatoração Via 1.5"]
    D --> D3["Nunca refatora direto sem Gate"]
```

---

## 2. Modo Preventivo (Resumo do Artigo 14 da Constituição)
Consulte o **Artigo 14 de `constitution.md`** para as cláusulas completas e aplique nos marcos:
- **Gate 0 (Fatia 01):** traduzir os Tokens Base de `docs/identidade-visual.md` (paleta, tipografia, durações `150ms`/`260ms`/`480ms` e curvas canônicas) para a stack do projeto e inicializar `docs/catalogo-reuso.md`.
- **Gate 1 e `/fix`:** ler `docs/identidade-visual.md` e `docs/catalogo-reuso.md` e declarar no plano **o que será reutilizado** vs. **o que será extraído e catalogado**.
- **Refatoração:** 1ª ocorrência para primitivos/animações/prefabs, 2ª ocorrência para blocos repetidos de tela, teto de **350 linhas úteis** (catraca para legados).

---

## 3. Modo Corretivo: O Comando `/auditar-reuso`

O comando `/auditar-reuso` aciona uma **auditoria estrutural direto no código-fonte** (sem navegador) para reduzir código, uniformizar padrões e convergir implementações dispersas.

> **CONGELAMENTO ESTRITO DE CÓDIGO (REGRA DE OURO):**
> Durante o `/auditar-reuso`, é **proibido** refatorar ou editar arquivos de produção. Delegue a varredura pesada a um **subagente *read-only*** (em CLIs sem subagentes, execute em fallback sequencial) consultando `docs/relatorios/decisoes-triagem.md` (se existir) para não ressuscitar falsos positivos já julgados.

### 3.1. Roteiro de Varredura (5 Frentes)
1. **Deriva Estética, Estilos Desalinhados e Tokens Cinéticos:**
   - Varre arquivos em busca de cores hexadecimais, classes de cor, espaçamentos/bordas ou durações de animação arbitrárias (ex.: `300ms`, `500ms`) fora de `docs/identidade-visual.md` e `docs/catalogo-reuso.md`.
2. **Convergência para o Componente Mais Robusto (Reúso Perdido):**
   - Compara componentes e blocos semelhantes entre rotas (botões, modais, tabelas, filtros, formulários, cards, skeletons), elege o **componente mais completo e robusto** já existente no projeto e lista quais telas artesanais ou antigas devem migrar para ele.
3. **Duplicação de Lógica, Hooks, Serviços e Helpers (Frontend + Backend):**
   - Detecta validações, formatadores, cálculos de domínio, chamadas HTTP/queries, hooks e middlewares repetidos em pastas distintas que podem ser consolidados em 1 módulo compartilhado.
4. **Código Morto, Órfão e Redução Líquida de Linhas:**
   - Identifica arquivos, componentes, funções, tipos ou estilos não importados/sem uso e wrappers redundantes, estimando a redução líquida de linhas ao consolidar/remover.
5. **Monólitos (> 350 linhas úteis) e Particularidades por Engine:**
   - Executa `node scripts/painel-projeto.mjs --json` (ou varre `.tsx`, `.ts`, `.vue`, `.svelte`, `.gd`, `.rs`, `.cs`) listando arquivos acima ou próximos do teto de 350 linhas úteis.
   - **Jogos (Godot 4 / Phaser / Three.js / Bevy):** detecta lógica de cena principal que deveria ser Prefab/Cena atômica (`.tscn`), `Resource` customizado ou shader/geometria compartilhada.

### 3.2. Persistência do Relatório e Roteamento
- Salve o diagnóstico consolidado em **`docs/relatorios/auditoria-reuso/<AAAA-MM-DD>/00-resumo-executivo.md`** contendo:
  - Tabela de arquivos com risco de monólito (`> 350` linhas úteis);
  - Mapa de convergência (`Implementação artesanal/duplicada → Componente/Helper mais robusto alvo`);
  - Lista de estilos desalinhados, lógica duplicada e **código morto/órfão** com estimativa de redução de linhas;
  - Proposta de lotes em `Via 1.5` (`refactor` sem quebra de contratos) e atualização prevista de `docs/catalogo-reuso.md`.
- Apresente um resumo curto no chat (≤ 20 linhas) e ofereça **`/planejar-auditoria`** (para absorver o lote junto a outras auditorias) ou execução direta após aprovação explícita humana.
