# Design Técnico — Fatia 26 (`guia-skills-e-documentos`, `v4.12.0`)

## Contratos, Dados e Schemas

### 1. Estrutura do Guia (`template/docs/guia-skills-e-documentos.md`)
1. **Cola Rápida ("Quero fazer X → Qual comando usar?"):** tabela direta orientada à intenção do usuário humano.
2. **Fluxograma Visual (`mermaid`):** diagrama `flowchart TD` / `LR` mostrando como descoberta, especificação, execução, auditorias e manutenção se conectam.
3. **Catálogo das 16 Skills (agrupadas por fase):**
   - *Início & Descoberta:* `mesa-de-descoberta`, `inicializar-stack`, `mapear-brownfield`, `sintetizar-conhecimento`
   - *Planejamento & Refinamento:* `planejar-proxima-fatia`, `refinar-ideia`, `explorar-produto`
   - *Execução, Depuração & Qualidade:* `ciclo-especificacao`, `depuracao-sistematica`, `revisar-fatia`, `reuso-e-modularizacao`
   - *Vistoria & Auditorias:* `vistoria-ui`, `auditoria-produto`, `auditoria-ux-analytics`, `auditoria-seguranca`
   - *Manutenção:* `atualizar-governanca`
   - Cada entrada informa: **Comando**, **O que faz**, **Quando usar**, **Quando não usar**, **O que lê** e **O que gera**.
4. **Mapa Completo de Documentos e Artefatos:** para cada item informa **Para que serve**, **Quem atualiza**, **Quando você precisa ler** e **Vai para o Git?**:
   - *Núcleo Constitucional & Regras:* `AGENTS.md`, `constitution.md`, `CHANGELOG.md`, `.agents/hooks.json`, `.mcp.json`, e as 4 rules (`.agents/rules/web-ui-pwa.md`, `backend-seguranca-dados.md`, `jogos-engines.md`, `linear-mcp.md`).
   - *OpenSpec (`openspec/`):* `config.yaml`, `project.md`, `roadmap.md`, `matriz-requisitos.md`, `radar-oportunidades.md`, `specs/`, `changes/`.
   - *Documentação Viva (`docs/`):* `arquitetura.md`, `catalogo-reuso.md`, `particularidades.md`, `runbook.md`, `aprendizados.md`, `guia-skills-e-documentos.md`, `adr/0000-usar-madr.md`, `adr/template.md`, `conhecimento/INDICE.md`, `conhecimento/materiais/`.
   - *Efêmeros e Sob Demanda:* `.agents/handoff.md`, `docs/relatorios/vistoria-ui/`, `docs/relatorios/auditoria-produto/`, e artefatos da conversa (`plano-fatia-XX.md`, `entrega-fatia-XX.md`, `exploracao-produto-*.md`).

### 2. Política `copier.yml` e Fonte Única
- `template/docs/guia-skills-e-documentos.md` é fonte única (sem cópia na raiz `docs/`, espelhando `template/constitution.md`).
- **Fora** de `_skip_if_exists` em `copier.yml` para que `copier update` sobrescreva automaticamente com novas skills/documentos nas próximas versões.

### 3. Algoritmo da Trava Bidirecional (`tests/guia-skills-e-documentos.test.mjs`)
- **Varredura Física Automática (Zero Órfãos):**
  1. Lista todas as pastas em `template/.agents/skills/` → cada slug deve aparecer no guia.
  2. Lista todos os arquivos em `template/.agents/rules/` (removendo `.jinja`) → cada caminho `.agents/rules/<nome>` deve aparecer no guia.
  3. Lista todos os arquivos `.md` em `template/docs/` (recursivo, ignorando `.gitkeep`) → cada caminho relativo `docs/...` deve aparecer no guia.
  4. Lista todos os arquivos em `template/openspec/` (recursivo, removendo `.jinja`, ignorando `.gitkeep`) → cada caminho relativo `openspec/...` deve aparecer no guia.
  5. Verifica presença obrigatória dos arquivos-chave da raiz do template (`AGENTS.md`, `constitution.md`, `CHANGELOG.md`, `.agents/hooks.json`, `.mcp.json`).
- **Detecção de Ponteiros Mortos (Zero Fantasmas):**
  - Extrai caminhos citados em crases no guia (`docs/...`, `openspec/...`, `.agents/...`) aplicando a lista de **isenções dinâmicas** (`docs/relatorios/`, `docs/adr/`, `openspec/specs/`, `openspec/changes/`, `.agents/handoff.md`, `plano-fatia-`, `entrega-fatia-`, `exploracao-produto-`) e valida que todo caminho restante existe fisicamente em `template/` (aceitando sufixo `.jinja`).
- **Validação `copier.yml`:** garante que `docs/guia-skills-e-documentos.md` **não** consta em `_skip_if_exists`.
