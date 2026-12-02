# Design Técnico — Fatia 24 (`vistoria-ui`, `v4.10.0`)

## Contratos, Dados e Schemas

### 1. Contrato da Skill Universal (`template/.agents/skills/vistoria-ui/SKILL.md`)
- **Frontmatter YAML obrigatório:** `name: vistoria-ui` e `description` objetiva cobrindo `/vistoria-ui` e `/auditar-ui`.
- **Estrutura de Diretórios de Saída (no projeto consumidor):**
  ```text
  docs/relatorios/vistoria-ui/AAAA-MM-DD/
  ├── 00-resumo-executivo.md
  ├── 01-mapa-de-rotas.md
  ├── paginas/
  │   └── NN-slug.md
  └── prints/                # Ignorado por template/.gitignore (docs/relatorios/vistoria-ui/**/prints/)
  ```
- **Tabela de Papéis do Painel Especialista (`Coleta Única → Análise Paralela`):**

| Papel | Foco Exclusivo | Saída por Página |
|---|---|---|
| `Diretor de Design & Anti-AI-Slop (Distill)` | Clichês de IA, excesso de cards/gradientes, hierarquia, poluição visual e uniformidade | Achados visuais + seção obrigatória `O que cortar / simplificar` |
| `Auditor de QA Funcional & Copy/UX` | Botões mortos/sem função, modais/abas, redundâncias, validações e linguagem humana | Achados de interação, console/rede e revisão de textos |
| `Auditor de Segurança de UI & Acessibilidade` | Vazamento de dados/stack traces, ações destrutivas sem confirmação, perfil, `320px+`, `Escape` e contraste | Achados de risco visível e barreiras de acessibilidade/responsivo |

- **Contrato de Driver de Navegação (Ordem de Precedência Agnóstica):**
  1. Subagente ou ferramenta nativa de navegador do harness;
  2. Servidor MCP Playwright configurado sob demanda;
  3. Script ou CLI local do Playwright (ex.: `npx playwright`) com fallback manual guiado caso não haja browser headless disponível.

## Interface e Estados Assíncronos

Não se aplica: projeto sem interface gráfica de usuário (matriz `cli-biblioteca`). O artefato entregue é documentação operacional de skill em Markdown distribuída pelo Copier para projetos consumidores com interface web.

## Regras de Negócio e Segurança

1. **Congelamento Estrito de Código:** Durante a execução de `/vistoria-ui`, nenhum arquivo de código-fonte pode ser alterado. Toda correção posterior deve ser encaminhada via `Via 1a (/fix)`, `Via 1b (style)`, `Via 1.5` ou `Via 2`.
2. **Regra Anti-Destrutivo:** Modais, drawers e menus de ações críticas ou irreversíveis (excluir, cancelar, cobrar, publicar) devem ser abertos para inspeção visual, de texto e fechamento por `Escape`, porém nunca confirmados; a vistoria exige ambiente local ou de homologação com dados de teste.
3. **Proteção de Credenciais e Binários:** Credenciais de perfis de teste ficam restritas a `.env.local` (nunca transcritas nos relatórios `.md`), e capturas de tela ficam em `prints/` fora do controle de versão via `template/.gitignore`.
4. **Compatibilidade de Versionamento nos Testes da Matriz:** Os testes `hierarquia-e-maturidade.test.mjs`, `hardening-producao.test.mjs` e `calibracao-empirica.test.mjs` usavam regex de dígito único (`4.[789]` / literal `4.9.0`) incompatíveis com minor `4.10.0`; serão atualizados para aceitar `4.(7|8|9|10+)` mantendo a verificação da versão mínima de cada fatia.
5. **Integridade Referencial e Anti-Diluição:** `tests/template-docs.test.mjs` passará a reconhecer `docs/relatorios/` na lista de prefixos dinâmicos gerados sob demanda, e `template/AGENTS.md` permanecerá com no máximo `130` linhas no bloco gerenciado (`governanca:inicio`..`governanca:fim`).
