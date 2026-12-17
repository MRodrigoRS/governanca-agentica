# skills-stack-arquitetura-runbook Specification

## Purpose

TBD - created by archiving change fatia-47-skills-stack-seletivas-arquitetura-e-runbook. Update Purpose after archive.

## Requirements

### Requirement: Instalação seletiva, condicional e evolutiva de skills oficiais via skills.sh
O template da governança SHALL instruir a instalação de skills externas oficiais de stack exclusivamente de forma seletiva (`--skill`), condicional à tecnologia realmente adotada no projeto (no Gate 0 ou em fatias futuras quando o projeto crescer), versionando o `skills-lock.json` nativo e registrando a decisão em `openspec/project.md`.

#### Scenario: Perfis oficiais seletivos sem pacotes concorrentes
- **WHEN** um projeto escolhe sua stack no Gate 0 ou incorpora uma tecnologia ao crescer
- **THEN** `inicializar-stack/SKILL.md` e `catalogo-stacks.md` orientam o uso de `--skill`:
  - `mattpocock/skills --skill grill-me grilling` (base);
  - `supabase/agent-skills --skill supabase-postgres-best-practices` (qualquer projeto com PostgreSQL, mesmo fora do Supabase);
  - `supabase/agent-skills --skill supabase` (apenas quando usar a plataforma Supabase, com fronteira clara em relação à skill de Postgres);
  - `vercel-labs/agent-skills --skill vercel-react-best-practices` (apenas React/Next.js, sem baixar o pacote inteiro);
  - `affaan-m/ecc --skill hexagonal-architecture` (estritamente sob demanda quando arquitetura hexagonal for aplicável);
- **AND** declaram que Segurança (AppSec) permanece autoridade única interna e Google Apps Script (GAS) permanece interno por ausência de fonte oficial canônica.

#### Scenario: Rastreabilidade nativa, atualização deliberada e precedência da governança
- **WHEN** skills externas são instaladas em um projeto governado
- **THEN** o projeto versiona o `skills-lock.json` gerado pelo CLI `skills` sem criar gerenciador próprio, registra as skills na seção dedicada de `openspec/project.md` e proíbe edições manuais nos arquivos da skill externa ou atualizações silenciosas (`skills check` → revisão → `skills update` / `skills install --frozen-lockfile`);
- **AND** declara precedência absoluta da Governança em caso de conflito (incluindo que fakes unitários de `hexagonal-architecture` nunca substituem testes de integração reais dos adaptadores de banco previstos no Artigo 2.6).

### Requirement: Régua evolutiva de Arquitetura Proporcional e Portas/Adaptadores
A documentação de arquitetura e o catálogo do Gate 0 SHALL definir uma régua objetiva de proporcionalidade em 3 níveis (CRUD simples → Monólito Modular com adaptadores em serviços externos → Hexagonal completa sob demanda fatia a fatia), preservando as seções 1–5 de `template/docs/arquitetura.md` e registrando a portabilidade aberta dos artefatos da governança.

#### Scenario: Escolha proporcional sem overengineering nem vendor lock-in
- **WHEN** um agente projeta ou evolui a arquitetura em `template/docs/arquitetura.md` e `inicializar-stack`
- **THEN** encontra critérios claros distinguindo CRUD simples (sem hexagonal), SaaS com serviços externos (portas/adaptadores nos limites de terceiros) e domínio complexo/múltiplos canais (hexagonal sob demanda com migração incremental);
- **AND** `template/docs/arquitetura.md` mantém intactas as seções 1 a 5 (incluindo `## 5. Mapa Físico de Módulos`) e adiciona a seção `## 6. Fronteiras, Isolamento de Fornecedores e Portabilidade`.

### Requirement: Reforço operacional de continuidade e anti-lock-in no Runbook
O `template/docs/runbook.md` SHALL preservar intactas as 5 seções existentes e adicionar a Seção 6 cobrindo teste real de restauração de backup, plano de saída de fornecedores e propriedade dos dados, domínio/DNS/certificados e limites/alertas de custo, com preenchimento evolutivo até o Go-Live.

#### Scenario: Continuidade operacional e anti-lock-in no template de runbook
- **WHEN** um projeto novo é criado via Copier
- **THEN** `docs/runbook.md` contém todas as 5 seções originais mais `## 6. Continuidade, Anti-Lock-In Operacional e Custos` com itens explícitos para restauração testada de backup, plano de saída de fornecedores, domínio/DNS e tetos/alertas de custo.
