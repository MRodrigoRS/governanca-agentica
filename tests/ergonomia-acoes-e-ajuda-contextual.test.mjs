import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 37: Ergonomia de Ações, Iconografia e Ajuda Contextual (v4.23.0 / D65)', () => {
  test('1_web_ui_pwa_define_secao_12_acoes_iconografia_e_ajuda_contextual', () => {
    const regra = readFileSync(join(dirTemplate, '.agents', 'rules', 'web-ui-pwa.md.jinja'), 'utf8');
    assert.match(regra, /## 12\. Ergonomia de Ações, Iconografia e Ajuda Contextual/i);
    assert.match(regra, /menu recolhível/i, 'Deve orientar menu recolhível (...) para ações secundárias');
    assert.match(regra, /ícones vetoriais/i, 'Deve preferir ícones vetoriais em ações clássicas');
    assert.match(regra, /aria-label/i, 'Deve exigir aria-label em botões apenas icônicos');
    assert.match(regra, /24[x×]24px/i, 'Deve exigir mínimo de 24x24px para ícones no PC/desktop');
    assert.match(regra, /28[x×]28px/i, 'Deve exigir mínimo de 28x28px para ícones no mobile');
    assert.doesNotMatch(regra, /44[x×]44px/i, 'Não deve mais impor mínimo antigo de 44x44px');
    assert.match(regra, /botão discreto.*\?|botão.*\?.*guia/i, 'Deve orientar botão discreto ? com guia rápido da página');
  });

  test('2_vistoria_ui_audita_botoes_empilhados_rotulos_literais_tooltips_e_ajuda', () => {
    const vistoria = readFileSync(join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md'), 'utf8');
    assert.match(vistoria, /botões empilhados/i, 'Papel 1 deve detectar botões empilhados');
    assert.match(vistoria, /rótulos literais/i, 'Papel 1 deve detectar rótulos literais excessivos');
    assert.match(vistoria, /tooltips/i, 'Papel 2 deve checar tooltips em ícones/métricas');
    assert.match(vistoria, /botão.*\?/i, 'Papel 2 deve checar botão discreto ? em telas complexas');
  });

  test('3_ciclo_especificacao_orienta_acoes_icones_e_ajuda_na_intencao_visual', () => {
    const ciclo = readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'), 'utf8')
      + '\n' + readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'), 'utf8');
    assert.match(ciclo, /menu recolhível/i, 'ciclo-especificacao §2 deve citar ações primárias vs. menu recolhível');
    assert.match(ciclo, /ícones clássicos/i, 'ciclo-especificacao §2 deve citar ícones clássicos');
    assert.match(ciclo, /ajuda.*\?/i, 'ciclo-especificacao §2 deve citar ajuda contextual ?');
  });

  test('4_sincronia_semver_4_23_0_e_d65', () => {
    const semverAtualOuMaior = /^4\.(?:2[3-9]|[3-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.23.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:2[3-9]|[3-9]\d)\.\d+/);

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:2[3-9]|[3-9]\d)\.\d+/);

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:2[3-9]|[3-9]\d)\.\d+/);

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:2[3-9]|[3-9]\d)\.\d+/);

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D65\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D65');
    assert.ok(decisoes.includes('v4.23.0'), '00_INDICE_E_DECISOES.md deve citar v4.23.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:2[3-9]|[3-9]\d)\.\d+/);
    assert.match(readme, /D(?:6[5-9]|[7-9]\d)/);

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:2[3-9]|[3-9]\d)\.\d+\)/);
    assert.match(changelog, /## \[4\.23\.0\]/);
  });
});
