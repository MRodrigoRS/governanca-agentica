import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

describe('Fatia 28: Skill Universal revisar-conhecimento (v4.14.0 / D56)', () => {
  test('1_skill_revisar_conhecimento_existe_e_recomenda_modelo_capaz_e_congelamento', () => {
    const caminhoSkill = join(dirTemplate, '.agents', 'skills', 'revisar-conhecimento', 'SKILL.md');
    assert.ok(existsSync(caminhoSkill), 'template/.agents/skills/revisar-conhecimento/SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.match(conteudo, /name:\s*revisar-conhecimento/, 'Frontmatter deve declarar name: revisar-conhecimento');
    assert.match(conteudo, /\/revisar-conhecimento/, 'Skill deve documentar gatilho /revisar-conhecimento');
    assert.match(conteudo, /pro|frontier|mais capaz/i, 'Skill deve recomendar modelo mais capaz (pro / frontier)');
    assert.match(conteudo, /congelamento/i, 'Skill deve impor congelamento durante a auditoria');
  });

  test('2_painel_3_subagentes_read_only_viabilidade_concorrencia_e_permissao_humana', () => {
    const conteudo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'revisar-conhecimento', 'SKILL.md'),
      'utf8'
    );

    assert.match(conteudo, /Estrategista de Mercado/i, 'Painel deve incluir Estrategista de Mercado & Concorrência');
    assert.match(conteudo, /pesquisa web viva/i, 'Estrategista deve usar pesquisa web viva para concorrência');
    assert.match(conteudo, /Arquiteto Crítico/i, 'Painel deve incluir Arquiteto Crítico');
    assert.match(conteudo, /vícios leigos/i, 'Arquiteto Crítico deve atacar vícios leigos');
    assert.match(conteudo, /Auditor de Coerência/i, 'Painel deve incluir Auditor de Coerência & Contradições');
    assert.match(conteudo, /Map/i, 'Skill deve prever particionamento Map para corpus extenso');
    assert.match(conteudo, /sequencial/i, 'Skill deve prever fallback sequencial para CLIs');
    assert.match(conteudo, /docs\/relatorios\/revisao-conhecimento\//, 'Skill deve gravar parecer em docs/relatorios/revisao-conhecimento/');
    assert.match(conteudo, /01-parecer-mercado-concorrencia\.md/, 'Skill deve persistir parecer do Estrategista de Mercado');
    assert.match(conteudo, /02-parecer-arquiteto-critico\.md/, 'Skill deve persistir parecer do Arquiteto Crítico');
    assert.match(conteudo, /03-parecer-coerencia-contradicoes\.md/, 'Skill deve persistir parecer do Auditor de Coerência');
    assert.match(conteudo, /permissão humana|aprovação/i, 'Aplicação no livro exige permissão humana');
    assert.match(conteudo, /docs\/arquitetura\.md/i, 'Fase 0 deve ler docs/arquitetura.md e schemas/código quando o projeto já tiver começado');
    assert.match(conteudo, /Consertos Emergentes/i, 'Parecer deve incluir seção de Impacto no Código Existente & Consertos Emergentes');
  });

  test('3_ponteiro_sintetizar_guia_indices_e_ci_copier', () => {
    const sintetizar = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'sintetizar-conhecimento', 'SKILL.md'),
      'utf8'
    );
    assert.match(sintetizar, /revisar-conhecimento/i, 'sintetizar-conhecimento deve apontar para /revisar-conhecimento');
    assert.match(sintetizar, /AVISO DE CAPACIDADE/i, 'sintetizar-conhecimento deve conter Aviso de Capacidade de modelo');

    const fatiar = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'planejar-proxima-fatia', 'SKILL.md'),
      'utf8'
    );
    assert.match(fatiar, /AVISO DE CAPACIDADE/i, 'planejar-proxima-fatia deve conter Aviso de Capacidade de modelo');
    assert.match(fatiar, /Profundidade Integral/i, 'planejar-proxima-fatia deve reforçar Profundidade Integral');
    assert.match(sintetizar, /Profundidade Integral/i, 'sintetizar-conhecimento deve reforçar Profundidade Integral');

    const ciclo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
      'utf8'
    ) + '\n' + readFileSync(
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'),
      'utf8'
    );
    assert.match(ciclo, /Profundidade Integral/i, 'ciclo-especificacao deve reforçar Profundidade Integral nos artefatos de planejamento');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('revisar-conhecimento'), 'guia-skills-e-documentos.md deve catalogar revisar-conhecimento');
    assert.ok(guia.includes('docs/relatorios/revisao-conhecimento/'), 'guia-skills-e-documentos.md deve documentar relatórios de revisao-conhecimento');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(templateAgents.includes('/revisar-conhecimento'), 'template/AGENTS.md deve listar /revisar-conhecimento');
    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 130, `Bloco gerenciado de template/AGENTS.md deve manter <= 130 linhas (atual: ${linhasBloco})`);

    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(raizAgents.includes('revisar-conhecimento/SKILL.md'), 'AGENTS.md da raiz deve referenciar revisar-conhecimento/SKILL.md');

    const templateReadme = readFileSync(join(dirTemplate, 'README.md.jinja'), 'utf8');
    assert.ok(templateReadme.includes('revisar-conhecimento'), 'template/README.md.jinja deve referenciar revisar-conhecimento');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(
      ci.includes('revisar-conhecimento/SKILL.md'),
      '.github/workflows/ci.yml deve verificar revisar-conhecimento/SKILL.md no job Copier'
    );
  });

  test('4_sincronia_semver_4_14_0_e_d56', () => {
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(1[4-9]|[2-9]\d)\.\d+$/, 'package.json deve estar em 4.14.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(1[4-9]|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.14.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(1[4-9]|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.14.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(1[4-9]|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.14.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(1[4-9]|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.14.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D56\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D56');
    assert.ok(decisoes.includes('v4.14.0'), '00_INDICE_E_DECISOES.md deve citar v4.14.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /4\.(1[4-9]|[2-9]\d)\.\d+/, 'README.md deve refletir 4.14.0+');
    assert.match(readme, /D(?:5[6-9]|[6-9]\d)/, 'README.md deve citar D56+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(1[4-9]|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.14.0+)');
    assert.match(changelog, /## \[4\.14\.0\]/, 'CHANGELOG.md deve conter seção ## [4.14.0]');
  });
});
