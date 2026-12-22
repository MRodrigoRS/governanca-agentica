# identidade-visual Specification

## Purpose

TBD - created by archiving change fatia-51-identidade-visual-rr-vector. Update Purpose after archive.

## Requirements

### Requirement: Documento Canônico de Identidade Visual Propagável via Copier
O template Copier DEVE fornecer `template/docs/identidade-visual.md` contendo a assinatura visual oficial **RR Vector**, mantido **fora** de `_skip_if_exists` no `copier.yml` para que `copier update` (`/atualizar-governanca`) propague evoluções da marca a todos os projetos consumidores preservando o bloco de variação local do produto via merge 3-way.

#### Scenario: Novo projeto ou atualização herda o DNA visual RR Vector
- **GIVEN** um projeto criado via `copier copy` ou atualizado via `copier update` a partir do template v4.37.0
- **WHEN** os arquivos do template são materializados no repositório consumidor
- **THEN** `docs/identidade-visual.md` existe no projeto contendo a assinatura **RR Vector**, a paleta Preto Obsidiana (`#08080A`) + Amarelo Soberano (`#FACC15`) com paridade Light Mode, tipografia (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`), coreografia de animações (CSS e Motion/Framer Motion), anti-padrões proibidos e bloco de variação local com flag `assinatura_visivel: rodape-discreto | oculta-white-label`
- **AND** `docs/identidade-visual.md` não aparece em `_skip_if_exists` no `copier.yml`.

### Requirement: Logo Vetorial SVG Imutável e Menção Ultra-Discreta
O documento `template/docs/identidade-visual.md` DEVE registrar o código SVG literal da logo **RR Vector** (estilo Minimalista Futurista: dois `R`s facetados + filete diagonal `#FACC15` no 1º `R`) em versão bicolor oficial e versão monocromática `currentColor`, proibindo explicitamente o redesenho ou reinvenção da logo entre projetos e restringindo sua exibição nos apps a uma menção ultra-discreta no rodapé (desligável em modo *white-label*).

#### Scenario: Agente reutiliza a logo oficial sem redesenhar
- **GIVEN** um projeto com `docs/identidade-visual.md` presente
- **WHEN** o agente precisa renderizar o selo da marca no rodapé da sidebar/footer ou o ícone/favicon padrão
- **THEN** o documento fornece os `<svg>` literais (`viewBox="0 0 118 64"`) para uso idêntico em todos os projetos
- **AND** determina que a marca nunca compete com o cabeçalho do aplicativo (uso padrão: selo monocromático `14px`–`16px` no rodapé com opacidade `0.42` → `0.95` no hover, ou oculto quando `assinatura_visivel: oculta-white-label`).

### Requirement: Integração Obrigatória nas Regras, Skills, Índices e CI
As regras de UI, skills visuais/de planejamento, índices do template e o job Copier do CI DEVEM referenciar e impor a leitura de `docs/identidade-visual.md` mantendo integridade referencial bidirecional e teto de linhas do bloco gerenciado de `template/AGENTS.md`.

#### Scenario: Regras e skills de UI consomem `docs/identidade-visual.md`
- **GIVEN** a árvore `template/` e o workflow `.github/workflows/ci.yml`
- **WHEN** a suíte de testes (`npm test`) é executada
- **THEN** `web-ui-pwa.md.jinja`, `catalogo-reuso.md`, `inicializar-stack/SKILL.md`, `moldes-openspec-e-runtime.md`, `reuso-e-modularizacao/SKILL.md`, `vistoria-ui/SKILL.md`, `preparar-prompt-ui/SKILL.md`, `template/AGENTS.md`, `template/README.md.jinja`, `template/docs/guia-skills-e-documentos.md` e `.github/workflows/ci.yml` referenciam corretamente `docs/identidade-visual.md`
- **AND** `tests/template-docs.test.mjs` e `tests/guia-skills-e-documentos.test.mjs` passam sem docs órfãos nem ponteiros mortos, mantendo o bloco gerenciado de `template/AGENTS.md <= 85` linhas.
