# Design Técnico — Fatia 49: Aba `Skills` no Painel Vivo

## Contratos, Dados e Schemas

### 1. Reúso em `template/scripts/lib/sensores-maturidade.mjs`
- Alterar `const SKILLS_NATIVAS_GOVERNANCA = new Set([...])` para `export const SKILLS_NATIVAS_GOVERNANCA = new Set([...])`.
- Nenhuma alteração comportamental nos avisos `[AVISO MATURIDADE]`.

### 2. Novo módulo `template/scripts/lib/skills-projeto.mjs` (ESM zero-deps, ≤ 220 linhas úteis)
- **Diretórios escaneados (ordem de prioridade):**
  1. `.agents/skills/` (se existir) — cobre projetos consumidores e a skill exclusiva da matriz (`auditar-governanca`).
  2. `template/.agents/skills/` (se existir) — cobre dogfooding da matriz `governanca-agentica` onde as 20 skills distribuídas vivem em `template/`.
  - Deduplicação por slug (diretório com `SKILL.md`): se o mesmo slug existir em ambos, prevalece `.agents/skills/<slug>/SKILL.md`.
- **Parse leve de frontmatter YAML (`parsearFrontmatterSkill(conteudo)`):**
  - Extrai o bloco inicial `---\n...\n---` (tolerando `\r\n` e `\n`).
  - Lê chaves simples (`name`, `description`, `disable-model-invocation`), aceitando valores com aspas simples/duplas, blocos dobrados (`>`/`|`) ou texto simples de 1 linha.
  - Converte `disable-model-invocation` para booleano (`true` se literal `true`, senão `false`).
  - Se faltar `name`, usa o slug da pasta; se faltar `description`, retorna string vazia.
- **Classificação (`classificarGrupoSkill(slug)`):**
  - `SKILLS_NATIVAS_GOVERNANCA.has(slug)` → `'nativa'`
  - `slug.startsWith('openspec-')` → `'openspec'`
  - caso contrário → `'externa'`
- **Leitura tolerante de `skills-lock.json` (`lerLockfileSkills(cwd)`):**
  - Lê `join(cwd, 'skills-lock.json')` se existir e faz `JSON.parse` dentro de `try/catch`.
  - Suporta dois formatos conhecidos do ecossistema `skills.sh`:
    - `{ skills: { "<slug>": { source, sourceType, commit, computedHash, ... } } }`
    - `{ "<slug>": { source, commit, computedHash, ... } }` (mapa direto caso não haja wrapper `skills`).
  - Normaliza cada entrada para `{ source: string | null, commit: string | null, computedHash: string | null }`.
  - Nota: se o JSON estiver corrompido ou ilegível, retorna `possuiLockfile: false` e `erroLockfile: true` sem quebrar a listagem.
- **Contrato de `listarSkillsProjeto(cwd = process.cwd())`:**
  ```js
  {
    possuiLockfile: boolean,
    erroLockfile: boolean,
    resumo: {
      total: number,
      nativas: number,
      openspec: number,
      externas: number,
      semLockfile: number,
    },
    skills: Array<{
      slug: string,
      nome: string,
      descricao: string,
      grupo: 'nativa' | 'openspec' | 'externa',
      manual: boolean,
      caminho: string, // relativo normalizado com '/', ex.: '.agents/skills/ciclo-especificacao/SKILL.md'
      linhas: number,
      tokens: number,
      lockfile: { source: string | null, commit: string | null, computedHash: string | null } | null,
      semLockfile: boolean,
    }>,
  }
  ```
  - Ordenação determinística: primeiro por grupo (`nativa` → `openspec` → `externa`), depois alfabética por `slug`.
  - Estimativa de tokens consistente com o painel (`Math.ceil(conteudo.length / 4)`).
- **Contrato de `lerSkillSegura(cwd = process.cwd(), nome = '')`:**
  - Valida `nome` como slug exato (sem `/`, `\`, `..`, nulo ou vazio) e compara por igualdade estrita contra o índice retornado por `listarSkillsProjeto(cwd)`.
  - Lê o arquivo real correspondente e retorna `{ ...metadadosSkill, conteudo }`, ou `null` se não encontrado / inválido.

### 3. Endpoints em `template/scripts/painel-projeto.mjs`
- `GET /api/skills` → HTTP `200` com resultado de `listarSkillsProjeto(cwd)` (ou HTTP `500` em falha inesperada).
- `GET /api/skill?nome=<slug>` → HTTP `200` com resultado de `lerSkillSegura(cwd, nome)` ou HTTP `400` `{ erro: 'Skill inválida ou fora da whitelist.' }`.

## Interface e Estados Assíncronos

- **Reutilizar vs. Extrair Novo:**
  - **Reutilizar:** `.tabs-bar`, `.tab-btn`, `.painel`, `.grid-cards`, `.card`, `.docs-toolbar`, `.select-filtro`, `.input-busca`, `.docs-grid`, `.doc-item`, `.badge` (`ok`, `ativo`, `alerta`, `critico`), modal compartilhada `#modal-etapa` e `definirTextoModal` / `btn-copiar-modal`.
  - **Extrair novo:** `template/scripts/lib/painel-script-skills.mjs` (mesmo padrão modular de `painel-script-docs.mjs`, `painel-script-git.mjs` e `painel-script-segredos.mjs`), mantendo `painel-script.mjs` com 311 linhas úteis (apenas 1 linha adicionada em `renderizarAbaAtual`).
  - **CSS mínimo em `painel-estilos.mjs`:** classes compactas `.skill-card-topo`, `.skill-badges`, `.skill-desc`, `.skill-meta-lock` (apenas ~15–20 linhas úteis, ficando bem abaixo de 350 linhas úteis).
- **Intenção Visual (aba `Skills`):**
  - **Hierarquia:** faixa de 4 KPIs compactos no topo (Total, Nativas, OpenSpec, Externas — com destaque `alerta` no card de Externas se `semLockfile > 0`, ou banner discreto se houver skills externas sem `skills-lock.json`); painel principal abaixo com toolbar (combobox de grupo + busca por nome/descrição) e grade de cards agrupados (`Nativas da Governança`, `OpenSpec`, `Externas (skills.sh)`).
  - **Ações primárias:** clique no card abre o `SKILL.md` completo na modal `#modal-etapa` com botão primário **Copiar texto** e fechamento via `Fechar (Esc)` ou clique fora. Sem ações destrutivas ou menus redundantes.
  - **Anti-AI-Slop:** mesma paleta `Compact Console Vivo` (`--surface`, `--surface-low`, `--border`, `--accent`, `--green`, `--purple`, `--amber`), zero emojis soltos, tipografia `Space Grotesk` + `Space Mono`, alinhamento uniforme dos cards e densidade compacta.
- **Estados assíncronos:**
  - `loading`: card centralizado `"Indexando skills do projeto"` enquanto `GET /api/skills` carrega.
  - `empty`: mensagem clara quando não houver skills no projeto (`"Nenhuma skill encontrada em .agents/skills/"`) ou para o filtro/busca atual.
  - `error`: mensagem informativa se `GET /api/skills` ou `GET /api/skill` falhar, sem travar as outras abas.
  - `success`: renderização agrupada com preservação de foco/cursor na busca (`setSelectionRange`).
- **Tabela Legado → Novo:** Não se aplica: trata-se de uma nova 4ª aba (`Skills`), sem substituição ou refatoração de tela ou modal existente.

## Regras de Negócio e Segurança

- **Anti-Path-Traversal:** `lerSkillSegura(cwd, nome)` jamais interpola `nome` diretamente em `join()` antes de validar igualdade exata contra os slugs indexados em disco. Tentativas como `../../.env`, `.env`, `a/b` ou slugs inexistentes retornam `null` → HTTP `400`.
- **Somente-Leitura e Offline:** Nenhum endpoint executa escrita, `child_process` ou requisição de rede.
- **Anti-XSS:** Todo texto vindo de `SKILL.md` e `skills-lock.json` passa por `escaparHtml(...)` antes de ser inserido no DOM.
- **Check-up Arquitetural (executado antes do plano):**
  - Identificado que `template/scripts/lib/painel-script.mjs` está com **310 linhas úteis** (349 linhas físicas) e `painel-estilos.mjs` com **302 linhas úteis** (312 físicas). Por isso toda a lógica cliente da aba `Skills` nasce em módulo separado (`painel-script-skills.mjs`).
  - Identificado que `SKILLS_NATIVAS_GOVERNANCA` já existia em `sensores-maturidade.mjs` (não exportada) — será exportada e reutilizada como fonte única.
- **Fontes consultadas (ambiente local):** leitura física de `template/scripts/painel-projeto.mjs`, `template/scripts/lib/painel-html.mjs`, `template/scripts/lib/painel-script.mjs`, `template/scripts/lib/painel-estilos.mjs`, `template/scripts/lib/painel-script-docs.mjs`, `template/scripts/lib/painel-script-segredos.mjs` e `template/scripts/lib/sensores-maturidade.mjs`.
