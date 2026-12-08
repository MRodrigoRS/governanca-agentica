import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 33: Granularidade Atômica de Tarefas no Gate 1 (v4.19.0 / D61)', () => {
  test('1_ciclo_especificacao_e_constituicao_exigem_4_a_8_tarefas_atomicas_onde_o_que_como_provar', () => {
    const ciclo = readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'), 'utf8');
    assert.match(ciclo, /4 a 8 tarefas/i, 'ciclo-especificacao/SKILL.md deve orientar 4 a 8 tarefas por fatia');
    assert.match(ciclo, /atômicas/i, 'ciclo-especificacao/SKILL.md deve exigir tarefas atômicas');
    assert.match(ciclo, /onde.*o quê.*como provar/i, 'ciclo-especificacao/SKILL.md deve definir o formato onde + o quê + como provar');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /4 a 8 tarefas/i, 'template/constitution.md deve registrar 4 a 8 tarefas atômicas no Artigo 8 §3');
    assert.match(constituicao, /onde.*o quê.*como provar/i, 'template/constitution.md deve exigir onde + o quê + como provar');
  });

  test('2_sincronia_semver_4_19_0_e_d61', () => {
    const semverAtualOuMaior = /^4\.(?:19|[2-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.19.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:19|[2-9]\d)\.\d+/, 'constitution.md deve ter cabeçalho v4.19.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:19|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.19.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:19|[2-9]\d)\.\d+/, 'project.md.jinja deve citar Governança v4.19.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:19|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.19.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D61\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D61');
    assert.ok(decisoes.includes('v4.19.0'), '00_INDICE_E_DECISOES.md deve citar v4.19.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:19|[2-9]\d)\.\d+/, 'README.md deve refletir 4.19.0+');
    assert.match(readme, /D(?:6[1-9]|[7-9]\d)/, 'README.md deve citar D61+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:19|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.19.0+)');
    assert.match(changelog, /## \[4\.19\.0\]/, 'CHANGELOG.md deve conter seção ## [4.19.0]');
  });
});
