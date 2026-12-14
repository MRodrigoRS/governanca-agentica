import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 38: Lançador abrir-sistema.bat por Dois Cliques (v4.24.0 / D66)', () => {
  test('1_inicializar_stack_e_mapear_brownfield_exigem_abrir_sistema_bat_idempotente', () => {
    const initStack = readFileSync(join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'SKILL.md'), 'utf8');
    assert.match(initStack, /abrir-sistema\.bat/, 'inicializar-stack deve exigir abrir-sistema.bat');
    assert.match(initStack, /abrir-sistema\.sh/, 'inicializar-stack deve citar abrir-sistema.sh quando multi-OS');
    assert.match(initStack, /\.env\.example/, 'inicializar-stack deve prever cópia de .env.example se faltar .env');
    assert.match(initStack, /pause/i, 'inicializar-stack deve exigir pause em caso de erro');

    const brownfield = readFileSync(join(dirTemplate, '.agents', 'skills', 'mapear-brownfield', 'SKILL.md'), 'utf8');
    assert.match(brownfield, /abrir-sistema\.bat/, 'mapear-brownfield deve exigir abrir-sistema.bat');
    assert.match(brownfield, /abrir-sistema\.sh/, 'mapear-brownfield deve citar abrir-sistema.sh quando multi-OS');
  });

  test('2_ciclo_especificacao_e_guia_vivo_orientam_manutencao_e_uso_no_gate2', () => {
    const ciclo = readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'), 'utf8');
    assert.match(ciclo, /abrir-sistema\.bat/, 'ciclo-especificacao §6 deve orientar atualização e uso do abrir-sistema.bat');
    assert.match(ciclo, /Roteiro de Teste Prático/i);

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.match(guia, /abrir-sistema\.bat/, 'guia-skills-e-documentos.md deve documentar abrir-sistema.bat');
  });

  test('3_sincronia_semver_4_24_0_e_d66', () => {
    const semverAtualOuMaior = /^4\.(?:2[4-9]|[3-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.24.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:2[4-9]|[3-9]\d)\.\d+/);

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:2[4-9]|[3-9]\d)\.\d+/);

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:2[4-9]|[3-9]\d)\.\d+/);

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:2[4-9]|[3-9]\d)\.\d+/);

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D66\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D66');
    assert.ok(decisoes.includes('v4.24.0'), '00_INDICE_E_DECISOES.md deve citar v4.24.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:2[4-9]|[3-9]\d)\.\d+/);
    assert.match(readme, /D(?:6[6-9]|[7-9]\d)/);

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:2[4-9]|[3-9]\d)\.\d+\)/);
    assert.match(changelog, /## \[4\.24\.0\]/);
  });
});
