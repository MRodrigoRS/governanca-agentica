# Proposta: Skill Universal de Auditoria de Produto com Viés de Mercado (`auditoria-produto`)

## Por que

A Governança v4 já audita a qualidade do que existe na tela (`/vistoria-ui`), o uso real com analytics (`/auditar-ux`) e propõe inovação divergente a partir de docs e código (`/explorar`). Falta um diagnóstico **exaustivo e baseado em evidências** do produto como um todo, com viés de mercado: o que falta frente a concorrentes, onde cada aba/menu estaria melhor posicionado, quais fluxos e relatórios estão ausentes, quais dados não são registrados e quais valores/ações já gravados não viram contagens ou métricas.

## O que muda

- Criação da skill universal `template/.agents/skills/auditoria-produto/SKILL.md` (`/auditar-produto`) com congelamento estrito de código, **Fase 0** (alinhamento rápido de persona, modelo de negócio, métrica-norte, maturidade MVP vs. escala e 2–5 concorrentes), reúso do dossiê de `docs/relatorios/vistoria-ui/` (ou navegação leve), leitura de schemas/models e **Painel de 4 Papéis Especialistas *read-only* em paralelo** (com fallback sequencial).
- Navegação acionável em `01-mapa-de-navegacao.md` com árvore Mermaid atual vs. proposta, tabela `De → Para → Por quê`, separação Operacional vs. Configuracional vs. Analítico e checagem de clareza de Dia 1 e mobile.
- **Inventário de Dados em 3 Eixos** (dados gravados e ociosos, ações/transições sem rastro histórico e cruzamentos derivados entre entidades) + plano de eventos encadeado com `/auditar-ux`.
- **Placar de Maturidade do Produto (`0–10` por pilar)**, resolução explícita de tensões entre papéis e relatórios em `docs/relatorios/auditoria-produto/AAAA-MM-DD/` com teto de 10 propostas em 3 faixas (`Ouro Barato`, `Lacunas Críticas`, `Apostas V2`) roteadas para `openspec/radar-oportunidades.md`, `/refinar` ou `/fatiar`.
- Blindagem de prints no modo standalone em `template/.gitignore` (`docs/relatorios/auditoria-produto/**/prints/`, preservando `docs/relatorios/vistoria-ui/**/prints/`).
- Ponteiros de encadeamento em `vistoria-ui` e `explorar-produto` (esteira `/vistoria-ui` → `/auditar-produto` → `/explorar` → `/fatiar`).
- Registro em `template/AGENTS.md` (`<= 130` linhas no bloco gerenciado), `AGENTS.md`, `template/README.md.jinja` e job Copier do CI.
- Sincronia SemVer `v4.11.0` (`D53`) e suíte Test-First `tests/auditoria-produto-skill.test.mjs`.

## Fica de Fora

- Novos scripts determinísticos em `template/scripts/` ou alterações no motor `verificar-governanca.mjs`.
- Consulta automática a bancos de produção (somente com autorização humana explícita).
- Instalação de ferramentas de analytics (permanece em `/auditar-ux`).
- Fusão ou remoção das skills `explorar-produto` e `auditoria-ux-analytics`.
