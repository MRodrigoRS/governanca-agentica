import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const caminhoSkillRaiz = join(raiz, '.agents', 'skills', 'auditar-governanca', 'SKILL.md');
const caminhoSkillTemplate = join(raiz, 'template', '.agents', 'skills', 'auditar-governanca');

describe('Fatia 34: Skill Exclusiva da Matriz auditar-governanca (v4.20.0 / D62)', () => {
  test('1_skill_existe_na_raiz_e_nao_vaza_para_template', () => {
    assert.ok(existsSync(caminhoSkillRaiz), '.agents/skills/auditar-governanca/SKILL.md deve existir na raiz da matriz');
    assert.equal(existsSync(caminhoSkillTemplate), false, 'auditar-governanca NÃO deve existir em template/.agents/skills/');

    const conteudo = readFileSync(caminhoSkillRaiz, 'utf8');
    assert.match(conteudo, /^---\s*\r?\nname:\s*auditar-governanca\b/m, 'Frontmatter YAML deve declarar name: auditar-governanca');
    assert.ok(conteudo.includes('/auditar-governanca'), 'Skill deve documentar /auditar-governanca');
    assert.ok(conteudo.includes('/evoluir-governanca'), 'Skill deve documentar /evoluir-governanca');
    assert.match(conteudo, /pro\b|fronteira/i, 'Skill deve recomendar modelo de fronteira (pro)');
    assert.match(conteudo, /congelamento/i, 'Skill deve exigir congelamento de código durante a auditoria');
  });

  test('2_skill_define_3_subagentes_qualidade_skills_e_conversao_em_fatias', () => {
    const conteudo = readFileSync(caminhoSkillRaiz, 'utf8');

    assert.match(conteudo, /Pesquisador de Padrões & Ecossistema/i, 'Deve incluir Subagente 1');
    assert.match(conteudo, /pesquisa web viva/i, 'Subagente 1 deve exigir pesquisa web viva');
    assert.match(conteudo, /Auditor de Coerência.*Qualidade de Skills.*Redundância/i, 'Deve incluir Subagente 2 com qualidade de skills');
    assert.match(conteudo, /progressive disclosure/i, 'Subagente 2 deve auditar progressive disclosure');
    assert.match(conteudo, /Auditor Motor × Regra/i, 'Deve incluir Subagente 3');
    assert.match(conteudo, /read-only/i, 'Subagentes devem ser read-only');
    assert.match(conteudo, /fallback/i, 'Deve prever fallback sequencial em CLIs');

    assert.ok(conteudo.includes('docs/relatorios/auditoria-governanca/'), 'Deve definir relatório em docs/relatorios/auditoria-governanca/');
    assert.ok(conteudo.includes('00-parecer-evolucao.md'), 'Deve gerar 00-parecer-evolucao.md');
    assert.ok(conteudo.includes('openspec/roadmap.md'), 'Deve rotear fatias aprovadas para openspec/roadmap.md');
    assert.ok(conteudo.includes('openspec/radar-oportunidades.md'), 'Deve rotear ideias V2 para openspec/radar-oportunidades.md');
  });

  test('3_indices_matriz_semver_4_20_0_e_d62', () => {
    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(raizAgents.includes('/auditar-governanca'), 'AGENTS.md da raiz deve listar /auditar-governanca');

    const arq = readFileSync(join(raiz, 'docs', 'arquitetura.md'), 'utf8');
    assert.ok(arq.includes('.agents/skills/auditar-governanca/'), 'docs/arquitetura.md §5 deve mapear .agents/skills/auditar-governanca/');

    const semverAtualOuMaior = /^4\.(?:[2-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.20.0+');

    const constituicao = readFileSync(join(raiz, 'template', 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:[2-9]\d)\.\d+/, 'constitution.md deve ter cabeçalho v4.20.0+');

    const templateAgents = readFileSync(join(raiz, 'template', 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.20.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D62\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D62');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:[2-9]\d)\.\d+/, 'README.md deve refletir 4.20.0+');
    assert.match(readme, /D(?:6[2-9]|[7-9]\d)/, 'README.md deve citar D62+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.20.0+)');
    assert.match(changelog, /## \[4\.20\.0\]/, 'CHANGELOG.md deve conter seção ## [4.20.0]');
  });
});
