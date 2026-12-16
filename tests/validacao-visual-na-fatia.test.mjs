import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 27: Validação Visual e Interativa Preventiva na Fatia (v4.13.0 / D55)', () => {
  test('1_gate1_exige_intencao_visual_em_design_md_para_ui', () => {
    const ciclo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
      'utf8'
    ) + '\n' + readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'),
      'utf8'
    );
    assert.match(ciclo, /Intenção Visual/i, 'ciclo-especificacao/SKILL.md deve exigir Intenção Visual no Gate 1 (design.md)');
    assert.match(ciclo, /anti-AI-slop/i, 'ciclo-especificacao/SKILL.md deve mencionar diretriz anti-AI-slop no design.md');
  });

  test('2_prova_runtime_pre_gate2_exige_inspecao_visual_e_interativa_cirurgica', () => {
    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(
      constituicao,
      /inspeção visual/i,
      'Artigo 2 §7 de constitution.md deve exigir inspeção visual real para web-ui além do E2E headless'
    );
    assert.match(
      constituicao,
      /320px/i,
      'Artigo 2 §7 de constitution.md deve cobrir viewport mobile (320px)'
    );
    assert.match(
      constituicao,
      /botões|interativ/i,
      'Artigo 2 §7 de constitution.md deve exigir exercício interativo de botões/controles da fatia'
    );

    const ciclo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
      'utf8'
    ) + '\n' + readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'),
      'utf8'
    );
    assert.match(ciclo, /Prova de Runtime Visual/i, 'ciclo-especificacao/SKILL.md deve detalhar Prova de Runtime Visual + Interativa');
    assert.match(ciclo, /Chrome/i, 'ciclo-especificacao/SKILL.md deve priorizar Chrome/Chromium local quando disponível');
    assert.match(ciclo, /configurar/i, 'ciclo-especificacao/SKILL.md deve orientar a pedir configuração ao usuário quando não conseguir abrir o navegador');

    const webUiRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'web-ui-pwa.md.jinja'), 'utf8');
    assert.match(webUiRule, /Pré-Gate 2/i, 'web-ui-pwa.md.jinja deve registrar o contrato visual + interativo pré-Gate 2');
    assert.match(webUiRule, /anti-AI-slop|AI slop/i, 'web-ui-pwa.md.jinja deve cobrar checagem anti-AI-slop antes do Gate 2');
  });

  test('3_escopo_cirurgico_isencao_via1b_e_paridade_revisar_guia', () => {
    const ciclo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
      'utf8'
    ) + '\n' + readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'),
      'utf8'
    );
    assert.match(ciclo, /Via 1b[\s\S]*isento/i, 'Via 1b deve permanecer isenta do Gate 1');

    const revisar = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'revisar-fatia', 'SKILL.md'),
      'utf8'
    );
    assert.match(revisar, /inspeção visual/i, 'revisar-fatia/SKILL.md deve auditar evidência de inspeção visual');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.match(guia, /visual e interativa/i, 'guia-skills-e-documentos.md deve refletir a trava visual e interativa no fluxo');
  });

  test('4_sincronia_semver_4_13_0_e_d55', () => {
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(1[3-9]|[2-9]\d)\.\d+$/, 'package.json deve estar em 4.13.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(1[3-9]|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.13.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(1[3-9]|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.13.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(1[3-9]|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.13.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(1[3-9]|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.13.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D55\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D55');
    assert.ok(decisoes.includes('v4.13.0'), '00_INDICE_E_DECISOES.md deve citar v4.13.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /4\.(1[3-9]|[2-9]\d)\.\d+/, 'README.md deve refletir 4.13.0+');
    assert.match(readme, /D(?:5[5-9]|[6-9]\d)/, 'README.md deve citar D55+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(1[3-9]|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.13.0+)');
    assert.match(changelog, /## \[4\.13\.0\]/, 'CHANGELOG.md deve conter seção ## [4.13.0]');
  });
});
