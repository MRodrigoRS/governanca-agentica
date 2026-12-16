import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 36: Paridade De-Para, Anti-Downgrade e Prova Visual de Modais (v4.22.0 / D64)', () => {
  test('1_constituicao_artigo_2_e_artigo_6_exigem_anti_downgrade_e_prints_locais', () => {
    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /Cláusula Anti-Downgrade/i, 'Artigo 6 deve conter Cláusula Anti-Downgrade');
    assert.match(constituicao, /densidade informacional/i, 'Artigo 6.9 deve proibir perda silenciosa de densidade informacional');
    assert.match(constituicao, /docs\/relatorios\/entregas\/.*prints/i, 'Artigo 2.7 deve exigir salvamento local de prints em docs/relatorios/entregas/<fatia>/prints/');
    assert.match(constituicao, /modal|drawer/i, 'Artigo 2.7 deve exigir captura de cada modal/drawer alterado');
  });

  test('2_regra_web_ui_pwa_exige_conferencia_de_modais_e_anti_downgrade', () => {
    const regra = readFileSync(join(dirTemplate, '.agents', 'rules', 'web-ui-pwa.md.jinja'), 'utf8');
    assert.match(regra, /Cláusula Anti-Downgrade/i, 'web-ui-pwa.md.jinja deve conter Cláusula Anti-Downgrade');
    assert.match(regra, /Legado\s*→\s*Novo/i, 'web-ui-pwa.md.jinja deve citar conferência contra tabela Legado -> Novo');
    assert.match(regra, /docs\/relatorios\/entregas\/.*prints/i, 'web-ui-pwa.md.jinja deve exigir prints salvos em docs/relatorios/entregas/<fatia>/prints/');
  });

  test('3_ciclo_especificacao_exige_de_para_no_design_e_prints_no_gate2_sem_isencao_e2e', () => {
    const ciclo = readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'), 'utf8')
      + '\n' + readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'), 'utf8');
    assert.match(ciclo, /Legado\s*→\s*Novo/i, 'ciclo-especificacao/SKILL.md §2 deve exigir tabela Legado -> Novo no design.md');
    assert.match(ciclo, /não.*dispensa.*inspeção visual/i, 'ciclo-especificacao/SKILL.md §6.4 deve deixar explícito que E2E não dispensa inspeção visual');
    assert.match(ciclo, /docs\/relatorios\/entregas\/.*prints/i, 'ciclo-especificacao/SKILL.md §6.4 deve exigir listagem dos prints salvos no relatório de Gate 2');
  });

  test('4_vistoria_ui_exige_prints_de_todos_os_modais_e_checagem_anti_downgrade', () => {
    const vistoria = readFileSync(join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md'), 'utf8');
    assert.doesNotMatch(vistoria, /somente de modais ou estados com defeito/i, 'vistoria-ui/SKILL.md não deve limitar prints de modais apenas aos com defeito');
    assert.match(vistoria, /cada modal|todos os modais/i, 'vistoria-ui/SKILL.md deve exigir prints de cada modal/drawer inspecionado');
    assert.match(vistoria, /Anti-Downgrade|paridade/i, 'vistoria-ui/SKILL.md deve incluir checagem Anti-Downgrade/paridade no Papel 2');
  });

  test('5_gitignore_e_guia_vivo_cobrem_prints_de_entregas', () => {
    const gitignore = readFileSync(join(dirTemplate, '.gitignore'), 'utf8');
    assert.match(gitignore, /docs\/relatorios\/entregas\/\*\*\/prints\//, 'template/.gitignore deve ignorar docs/relatorios/entregas/**/prints/');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.match(guia, /docs\/relatorios\/entregas\/.*prints/i, 'guia-skills-e-documentos.md deve documentar os prints locais de entrega');
  });

  test('6_sincronia_semver_4_22_0_e_d64', () => {
    const semverAtualOuMaior = /^4\.(?:2[2-9]|[3-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.22.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:2[2-9]|[3-9]\d)\.\d+/, 'constitution.md deve ter cabeçalho v4.22.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:2[2-9]|[3-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.22.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:2[2-9]|[3-9]\d)\.\d+/, 'project.md.jinja deve citar Governança v4.22.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:2[2-9]|[3-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.22.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D64\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D64');
    assert.ok(decisoes.includes('v4.22.0'), '00_INDICE_E_DECISOES.md deve citar v4.22.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:2[2-9]|[3-9]\d)\.\d+/, 'README.md deve refletir 4.22.0+');
    assert.match(readme, /D(?:6[4-9]|[7-9]\d)/, 'README.md deve citar D64+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:2[2-9]|[3-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.22.0+)');
    assert.match(changelog, /## \[4\.22\.0\]/, 'CHANGELOG.md deve conter seção ## [4.22.0]');
  });
});
