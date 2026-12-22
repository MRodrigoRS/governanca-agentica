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

O comando `/auditar-reuso` pode ser acionado a qualquer momento pelo usuário ou pelo agente para diagnosticar dívida técnica e deriva visual:

### 3.1. Roteiro de Varredura
1. **Auditoria de Deriva Estética e Cinética:**
   - Varre arquivos em busca de cores hexadecimais arbitrariamente inseridas fora dos tokens.
   - Identifica animações inline com durações discrepantes (ex.: 300ms, 500ms aleatórios) em vez dos tokens padronizados.
2. **Auditoria de Monólitos e Cenas Gigantes:**
   - Execute `node scripts/painel-projeto.mjs --json` (ou varra `.tsx`, `.ts`, `.vue`, `.svelte`, `.gd`, `.rs`, `.cs` pelo algoritmo determinístico) para listar arquivos que excedem 350 linhas úteis ou estejam no limiar de risco.
3. **Auditoria por Engine / Stack:**
   - **Web / Apps:** detecta botões, dialogs ou skeletons clonados entre rotas sem consumo do catálogo.
   - **Godot 4:** detecta scripts `.gd` de cenas principais contendo mecânicas de inimigos ou física que deveriam ser Cenas atômicas compostas por nós e `Resource` customizados.
   - **Phaser 3 / Three.js / R3F / Bevy:** detecta malhas, geometrias ou sistemas sem reaproveitamento e shaders não modulados.

### 3.2. Saída do `/auditar-reuso`
O agente DEVE apresentar o relatório diagnóstico contendo:
- Tabela de arquivos com risco de monólito (> 350 linhas úteis);
- Lista de primitivos duplicados com sugestão de unificação;
- Proposta de fatias de refatoração estrutural no Nível 1.5 (Via 1.5: `refactor` sem quebra de contratos).
- **Regra de Ouro:** O agente NUNCA deve sair refatorando arquivos diretamente após o `/auditar-reuso`. Ele apresenta o relatório e aguarda o direcionamento humano.
