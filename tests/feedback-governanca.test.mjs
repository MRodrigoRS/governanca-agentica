import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 29: Feedback Empírico Automático para a Governança (v4.15.0 / D57)', () => {
  test('1_regra_feedback_sem_interrupcao_no_gate2', () => {
    const ciclo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
      'utf8'
    );
    assert.match(ciclo, /feedback-governanca/i, 'ciclo-especificacao/SKILL.md deve documentar docs/relatorios/feedback-governanca/');
    assert.match(ciclo, /sem interromper/i, 'Regra deve garantir que o feedback não interrompa a tarefa local');
    assert.match(ciclo, /contorn|resolvid/i, 'Relatório deve registrar como o problema foi resolvido/contornado localmente');
    assert.match(ciclo, /sugestão/i, 'Relatório deve incluir sugestão de correção definitiva para a matriz');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /feedback-governanca/i, 'Artigo 8 §6 de constitution.md deve citar docs/relatorios/feedback-governanca/');
  });

  test('2_guia_vivo_cataloga_relatorio_feedback_governanca', () => {
    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(
      guia.includes('docs/relatorios/feedback-governanca/'),
      'guia-skills-e-documentos.md deve catalogar docs/relatorios/feedback-governanca/'
    );
  });

  test('3_sincronia_semver_4_15_0_e_d57', () => {
    const semverValido = /^4\.(1[5-9]|[2-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverValido, 'package.json deve estar em 4.15.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(1[5-9]|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.15.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(1[5-9]|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.15.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(1[5-9]|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.15.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(1[5-9]|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.15.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D57\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D57');
    assert.ok(decisoes.includes('v4.15.0'), '00_INDICE_E_DECISOES.md deve citar v4.15.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /4\.(1[5-9]|[2-9]\d)\.\d+/, 'README.md deve refletir 4.15.0+');
    assert.ok(readme.includes('D57') || readme.includes('D58'), 'README.md deve citar D57+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(1[5-9]|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.15.0+)');
    assert.match(changelog, /## \[4\.15\.0\]/, 'CHANGELOG.md deve conter seção ## [4.15.0]');
  });
});
