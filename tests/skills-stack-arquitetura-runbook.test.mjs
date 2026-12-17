import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function ler(caminhoRelativo) {
  return readFileSync(join(raiz, caminhoRelativo), 'utf8');
}

describe('Fatia 47: Skills Seletivas de Stack, Arquitetura Proporcional e Reforço do Runbook (v4.33.0 / D75)', () => {
  test('inicializar-stack/SKILL.md deve orientar instalação seletiva (--skill), skills-lock.json, precedência da governança e caráter evolutivo', () => {
    const skill = ler('template/.agents/skills/inicializar-stack/SKILL.md');

    assert.match(skill, /--skill\s+vercel-react-best-practices/, 'deve instalar vercel-react-best-practices seletivamente');
    assert.match(skill, /--skill\s+supabase-postgres-best-practices/, 'deve instalar supabase-postgres-best-practices seletivamente');
    assert.match(skill, /--skill\s+supabase\b/, 'deve instalar supabase seletivamente apenas quando usar a plataforma');
    assert.match(skill, /affaan-m\/ecc\s+--skill\s+hexagonal-architecture/, 'deve prever hexagonal-architecture sob demanda');
    assert.doesNotMatch(
      skill,
      /npx\s+--yes\s+skills\s+add\s+vercel-labs\/agent-skills\s+-y/,
      'não deve mais instalar o pacote inteiro vercel-labs/agent-skills sem --skill'
    );
    assert.match(skill, /skills-lock\.json/, 'deve orientar versionamento do skills-lock.json nativo');
    assert.match(skill, /skills check/i, 'deve documentar verificação deliberada via skills check');
    assert.match(skill, /--frozen-lockfile/, 'deve documentar restauração determinística via --frozen-lockfile');
    assert.match(skill, /preced[eê]ncia/i, 'deve explicitar precedência da governança sobre skills externas');
    assert.match(skill, /evolutiv/i, 'deve deixar explícito o caráter evolutivo (sem obrigar tudo no dia 1)');
  });

  test('catalogo-stacks.md §9B deve definir perfis condicionais, fronteira Postgres/Supabase, precedência e exclusão de pacotes concorrentes', () => {
    const catalogo = ler('template/.agents/skills/inicializar-stack/references/catalogo-stacks.md');

    assert.match(catalogo, /supabase-postgres-best-practices/, 'deve listar skill de Postgres puro');
    assert.match(catalogo, /supabase\/agent-skills\s+--skill\s+supabase\b/, 'deve listar skill de plataforma Supabase');
    assert.match(catalogo, /vercel-labs\/agent-skills\s+--skill\s+vercel-react-best-practices/, 'deve listar skill seletiva React/Next');
    assert.match(catalogo, /affaan-m\/ecc\s+--skill\s+hexagonal-architecture/, 'deve listar hexagonal-architecture sob demanda');
    assert.match(catalogo, /skills-lock\.json/, 'deve documentar uso do skills-lock.json nativo');
    assert.match(catalogo, /Google Apps Script|GAS/i, 'deve declarar lacuna de GAS como regra interna');
    assert.match(catalogo, /auditoria-seguranca/i, 'deve confirmar segurança como autoridade única interna');
    assert.match(catalogo, /Artigo 2\.6/i, 'deve explicitar compatibilização de fakes unitários com testes reais de banco (Artigo 2.6)');
    assert.match(catalogo, /Arquitetura Proporcional/i, 'deve conter régua objetiva de Arquitetura Proporcional');
  });

  test('template/openspec/project.md.jinja deve conter subbloco para registro de Skills Externas Instaladas', () => {
    const projectTemplate = ler('template/openspec/project.md.jinja');

    assert.match(projectTemplate, /Skills Externas Instaladas/i, 'project.md.jinja deve ter registro de skills externas');
    assert.match(projectTemplate, /skills-lock\.json/, 'project.md.jinja deve referenciar skills-lock.json');
  });

  test('template/docs/arquitetura.md deve preservar §§1-5 e adicionar §6 com fronteiras, régua proporcional e portabilidade', () => {
    const arq = ler('template/docs/arquitetura.md');

    assert.match(arq, /## 5\. Mapa Físico de Módulos/, 'deve preservar Seção 5');
    assert.match(arq, /## 6\. Fronteiras, Isolamento de Fornecedores e Portabilidade/, 'deve adicionar Seção 6');
    assert.match(arq, /CRUD simples/i, 'deve distinguir CRUD simples sem overengineering');
    assert.match(arq, /Portas.*Adaptadores|Adaptadores/i, 'deve orientar isolamento de fornecedores atrás de adaptadores');
    assert.match(arq, /hexagonal-architecture/i, 'deve citar hexagonal-architecture sob demanda');
    assert.match(arq, /portabilidade/i, 'deve registrar portabilidade aberta dos artefatos fora de um harness único');
  });

  test('template/docs/runbook.md deve preservar §§1-5 e adicionar §6 com restore testado, plano de saída, DNS e custos', () => {
    const runbook = ler('template/docs/runbook.md');

    for (const secao of [
      '## 1. Deploy e Publicação',
      '## 2. Verificação Pós-Deploy',
      '## 3. Migrations e Rollback Seguro',
      '## 4. Logs, Filas e Observabilidade',
      '## 5. Checklist de Pré-Release',
      '## 6. Continuidade, Anti-Lock-In Operacional e Custos'
    ]) {
      assert.ok(runbook.includes(secao), `runbook.md deve conter '${secao}'`);
    }

    assert.match(runbook, /Restaura[cç][aã]o Testada|teste.*restaura[cç][aã]o/i, 'deve cobrir teste real de restauração de backup');
    assert.match(runbook, /Plano de Sa[ií]da de Fornecedores|Exit Strategy/i, 'deve cobrir plano de saída de fornecedores');
    assert.match(runbook, /Dom[ií]nio.*DNS|DNS/i, 'deve cobrir propriedade de domínio e DNS');
    assert.match(runbook, /Custos.*Alertas|teto mensal|limites de custo/i, 'deve cobrir custos, quotas e alertas');
  });

  test('sincronia SemVer v4.33.0 e Decisão D75 na matriz e no template', () => {
    const pkg = JSON.parse(ler('package.json'));
    const [major, minor] = pkg.version.split('.').map(Number);
    assert.ok(major > 4 || (major === 4 && minor >= 33), `package.json deve estar >= 4.33.0 (atual: ${pkg.version})`);

    for (const arquivo of [
      'template/AGENTS.md',
      'template/constitution.md',
      'template/openspec/project.md.jinja',
      'template/.agents/skills/inicializar-stack/references/catalogo-stacks.md',
      'AGENTS.md',
      'README.md'
    ]) {
      assert.match(ler(arquivo), new RegExp(`v${pkg.version.replaceAll('.', '\\.')}`), `${arquivo} deve estar sincronizado com v${pkg.version}`);
    }

    const decisoes = ler('00_INDICE_E_DECISOES.md');
    assert.match(decisoes, /\|\s*D75\s*\|/, '00_INDICE_E_DECISOES.md deve registrar Decisão D75');

    const changelog = ler('CHANGELOG.md');
    assert.match(changelog, /4\.33\.0/, 'CHANGELOG.md deve registrar 4.33.0');
  });
});
