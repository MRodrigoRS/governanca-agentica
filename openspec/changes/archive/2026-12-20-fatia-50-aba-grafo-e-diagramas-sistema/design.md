# Design — `fatia-50-aba-grafo-e-diagramas-sistema`

## Contratos, Dados e Schemas

### 1. Módulo `template/scripts/lib/grafo-sistema.mjs` (≤ 300 linhas úteis, zero-deps ESM)

Exporta:
- `coletarGrafoSistema(cwd, opcoes = {})` → objeto JSON determinístico (com cache por `cwd` + assinatura `mtime`):
  ```json
  {
    "assinatura": "string-hash-ou-composicao-mtime",
    "geradoEm": "ISO-8601",
    "resumo": {
      "arquivos": 42,
      "modulos": 6,
      "arestas": 58,
      "arestasModulos": 11,
      "hubs": 5,
      "orfaos": 8,
      "ciclos": 0,
      "diagramas": 3
    },
    "arquivos": [
      {
        "id": "template/scripts/painel-projeto.mjs",
        "nome": "painel-projeto.mjs",
        "pasta": "template/scripts",
        "linguagem": "js",
        "ehTeste": false,
        "inDegree": 0,
        "outDegree": 8,
        "ehHub": false,
        "ehOrfao": true,
        "emCiclo": false,
        "importa": ["template/scripts/lib/grafo-sistema.mjs"],
        "importadoPor": []
      }
    ],
    "arestasArquivos": [
      { "de": "a.mjs", "para": "b.mjs", "emCiclo": false }
    ],
    "modulos": [
      {
        "id": "template/scripts/lib",
        "nome": "template/scripts/lib",
        "arquivos": 20,
        "inDegree": 10,
        "outDegree": 4,
        "ehHub": true,
        "ehOrfao": false,
        "emCiclo": false,
        "importa": [],
        "importadoPor": []
      }
    ],
    "arestasModulos": [
      { "de": "template/scripts", "para": "template/scripts/lib", "peso": 12, "emCiclo": false }
    ],
    "ciclos": [
      ["a.mjs", "b.mjs", "a.mjs"]
    ],
    "diagramas": [
      {
        "id": "docs/arquitetura.md#1",
        "titulo": "1. Visão Geral e Contexto de Negócio (C4 Nível 1 — Contexto)",
        "caminho": "docs/arquitetura.md",
        "tipo": "flowchart",
        "codigo": "flowchart TD\n...",
        "preview": {
          "suportado": true,
          "direcao": "TD",
          "nos": [{ "id": "Humano", "rotulo": "Engenheiro / Mantenedor" }],
          "arestas": [{ "de": "Humano", "para": "Matriz", "rotulo": "Define decisões" }],
          "entidades": []
        }
      }
    ]
  }
  ```
- `obterAssinaturaGrafo(cwd)` → `{ assinatura, arquivos, diagramas }` leve via `statSync` apenas, usado por `GET /api/grafo?apenasAssinatura=1`.

### 2. Regras de Parsing e Resolução de Imports

- **Diretórios ignorados:** `node_modules`, `.git`, `dist`, `build`, `coverage`, `.next`, `.nuxt`, `.venv`, `venv`, `__pycache__`, `target`, `.godot`, `tmp`.
- **Extensões varridas:** `.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.jsx`, `.py`.
- **Imports JS/TS suportados (ignorando linhas de comentário `//` simples):**
  - `import ... from './...'` e `import './...'` (incluindo multilinha com `[\s\S]`)
  - `export ... from './...'`
  - `require('./...')` e `import('./...')`
  - Somente caminhos iniciados por `./` ou `../` (pacotes npm e `node:*` ignorados).
  - Resolução em ordem: caminho exato, +extensão (`.ts`, `.tsx`, `.js`, `.mjs`, `.cjs`, `.jsx`), ou `/index.<ext>`.
- **Imports Python suportados:**
  - `from .<mod> import <nomes>` / `from ..<mod> import <nomes>` / `from . import <nomes>`
  - Resolução relativa ao diretório do arquivo subindo `nivel - 1` diretórios, checando `<mod>.py` ou `<mod>/__init__.py`.
- **Detecção de ciclos:** DFS 3 cores (`0 = nao visitado`, `1 = pilha`, `2 = fechado`) sobre `arestasArquivos` e também sobre `arestasModulos`, registrando nós e arestas em ciclo (`emCiclo: true`) e até 20 ciclos normalizados únicos.
- **Hubs e órfãos:** `ehHub = inDegree >= 2` e entre os maiores (top 5 ou `>= 3` conexões de entrada quando houver grafo maior); `ehOrfao = inDegree === 0`.

### 3. Extração e Preview Offline de Diagramas Mermaid

- Arquivos consultados: `docs/arquitetura.md`, `docs/conhecimento/INDICE.md` e (somente se `docs/conhecimento/INDICE.md` não existir) `template/docs/conhecimento/INDICE.md`.
- Extrai blocos ```` ```mermaid ... ``` ```` com regex segura e associa ao último heading Markdown (`## ...` ou `### ...`) antes do bloco.
- Ignora comentários `%%` ao parsear o preview estruturado.
- Suporta preview SVG offline básico para:
  - `flowchart` / `graph` (`TD`, `TB`, `LR`, `RL`): nós `id["rótulo"]`, `id[rótulo]`, `id(rótulo)`, `id{rótulo}` e arestas `-->`, `-.->`, `==>`, com rótulo opcional `|texto|`.
  - `erDiagram`: blocos `ENTIDADE { ... }` e relações `A ||--o{ B : "rótulo"`.
  - Outros tipos (`sequenceDiagram`, `classDiagram`, etc.): exibe preview estruturado (lista de linhas/participantes) + botão *Copiar Mermaid* + visualização do código bruto na modal `#modal-etapa`.

## Interface e Estados Assíncronos

- **Check-up Arquitetural (Motivo do Novo Módulo de Estilos):**
  - `template/scripts/lib/painel-script.mjs` está em **311 linhas úteis** → receberá apenas **1 linha** (`else if (estado.aba === 'grafo') renderizarAbaGrafo();`).
  - `template/scripts/lib/painel-estilos.mjs` está em **306 linhas úteis** (folga de apenas 44 linhas até a Catraca de 350) → **não será inflado**; os estilos da aba ficam isolados em `template/scripts/lib/painel-estilos-grafo.mjs` (importado em `painel-html.mjs`, que tem 75 linhas úteis).
  - `template/scripts/painel-projeto.mjs` está em **231 linhas úteis** → receberá ~14 linhas para `GET /api/grafo`.
- **Reutilizar vs. Extrair Novo:**
  - Reutilizar: `#modal-etapa` (com *Copiar texto* e `Escape`), `escaparHtml()`, `fmt`, classes `.grid-cards`, `.card`, `.painel`, `.docs-toolbar`, `.filtro-btn`, `.badge`, `.banner-erro`.
  - Extrair novo: `template/scripts/lib/grafo-sistema.mjs`, `template/scripts/lib/painel-script-grafo.mjs`, `template/scripts/lib/painel-estilos-grafo.mjs`.
- **Intenção Visual (Compact Console Vivo):**
  - Mesmo tema escuro (`--bg`, `--surface`, `--accent`, `--red`, `--amber`, `--green`) com densidade compacta e zero ruído.
  - Sub-tabs em pílula: **Grafo do Sistema** | **Diagramas do Sistema**.
  - Canvas SVG ocupa área ampla com fundo sutil pontilhado/grade discreta, botões de zoom (`−`, `+`, `Reset`), pan via drag, destaque de vizinhos no clique/hover e painel lateral responsivo (empilha abaixo em mobile).
  - Cores semânticas de nó: Hub (`--accent` ciano), Ciclo (`--red` vermelho), Órfão (`--amber` âmbar), Padrão (`--purple` / `--border`).
  - Ações primárias visíveis diretamente; detalhes extensos de código Mermaid abrem na modal compartilhada `#modal-etapa`.
- **Estados Assíncronos:**
  - *Loading*: card `.estado` ("Mapeando imports e diagramas...") apenas na primeira visita à aba.
  - *Empty*: mensagens claras quando não houver arquivos JS/TS/Python ou nenhum diagrama Mermaid encontrado.
  - *Error*: card `.estado` com botão *Tentar novamente* caso `GET /api/grafo` falhe.
  - *Success*: renderização instantânea com cache client-side + verificação leve de `assinatura` apenas enquanto `estado.aba === 'grafo' && estado.aoVivo && !document.hidden`.
- **Tabela `Legado → Novo`:** Não se aplica — esta fatia adiciona uma 5ª aba inédita (`Mapa & Grafo`) sem substituir nem refatorar telas ou modais existentes.

## Regras de Negócio e Segurança

- **Somente-leitura e Zero Rede:** Nenhuma escrita em disco, nenhum fetch externo, nenhuma CDN obrigatória.
- **Anti-Path-Traversal:** `GET /api/grafo` não aceita parâmetro de caminho do usuário; lê apenas arquivos dentro de `cwd` ignorando links simbólicos externos e diretórios proibidos.
- **Desempenho e Economia:** Zero varredura de código em background quando o usuário está em outra aba (`governanca`, `documentos`, `skills`, `git`). Cache por assinatura de `mtimeMs`/`size` evita re-parsing repetitivo.
- **Compatibilidade Windows/Linux:** Normaliza todos os IDs e caminhos internos com `/` (`path.posix` / `.replace(/\\/g, '/')`) para consistência entre PowerShell 5.1 e CI Linux.
- **Fontes consultadas:** Leitura física local do repositório (`openspec/roadmap.md`, `docs/arquitetura.md`, `template/docs/conhecimento/INDICE.md`, `template/scripts/painel-projeto.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-script.mjs`, `template/scripts/lib/painel-estilos.mjs`, `template/scripts/lib/painel-script-skills.mjs`). Nenhuma biblioteca externa foi utilizada (Node.js ESM nativo; ambiente offline-safe).
