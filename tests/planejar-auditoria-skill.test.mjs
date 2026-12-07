import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const caminhoSkill = join(dirTemplate, '.agents', 'skills', 'planejar-auditoria', 'SKILL.md');

describe('Fatia 31: Skill Universal planejar-auditoria Pós-Auditoria (v4.17.0 / D59)', () => {
  test('1_skill_planejar_auditoria_existe_congelamento_e_descoberta_em_duas_camadas', () => {
    assert.ok(existsSync(caminhoSkill), 'template/.agents/skills/planejar-auditoria/SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.match(conteudo, /^---\s*\r?\nname:\s*planejar-auditoria\b/m, 'Frontmatter YAML deve declarar name: planejar-auditoria');
    assert.match(conteudo, /^description:\s*.+/m, 'Frontmatter YAML deve declarar description');

    assert.ok(conteudo.includes('/planejar-auditoria'), 'Skill deve documentar /planejar-auditoria');
    assert.ok(conteudo.includes('/absorver-auditoria'), 'Skill deve documentar /absorver-auditoria');
    assert.match(conteudo, /congelamento/i, 'Skill deve exigir congelamento estrito de código durante a triagem');

    assert.ok(conteudo.includes('docs/relatorios/'), 'Skill deve ingerir relatórios em docs/relatorios/');
    assert.ok(conteudo.includes('vistoria-ui'), 'Skill deve cobrir relatórios de vistoria-ui');
    assert.ok(conteudo.includes('auditoria-produto'), 'Skill deve cobrir relatórios de auditoria-produto');
    assert.ok(conteudo.includes('auditoria-seguranca'), 'Skill deve cobrir relatórios de auditoria-seguranca');
    assert.ok(conteudo.includes('auditoria-ux'), 'Skill deve cobrir relatórios de auditoria-ux');
    assert.ok(conteudo.includes('00-resumo-executivo.md'), 'Skill deve priorizar 00-resumo-executivo.md contra estouro de contexto');
  });

  test('2_skill_delega_subagente_readonly_dois_trilhos_anti_prefabricacao_e_grill_me', () => {
    assert.ok(existsSync(caminhoSkill), 'SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.match(conteudo, /Planejador Pós-Auditoria/i, 'Skill deve definir o papel Planejador Pós-Auditoria');
    assert.match(conteudo, /read-only/i, 'Subagente deve atuar em modo read-only');
    assert.match(conteudo, /fallback/i, 'Skill deve prever fallback sequencial em CLIs sem subagentes');
    assert.ok(conteudo.includes('openspec/roadmap.md'), 'Skill deve cruzar com openspec/roadmap.md');
    assert.ok(conteudo.includes('openspec/matriz-requisitos.md'), 'Skill deve considerar openspec/matriz-requisitos.md');

    assert.match(conteudo, /Trilho Rápido/i, 'Skill deve separar achados em Trilho Rápido');
    assert.ok(conteudo.includes('Via 1b'), 'Trilho Rápido deve cobrir Via 1b');
    assert.ok(conteudo.includes('/fix'), 'Trilho Rápido deve cobrir Via 1a (/fix)');
    assert.ok(conteudo.includes('Via 1.5'), 'Trilho Rápido deve cobrir Via 1.5');

    assert.match(conteudo, /Trilho Evolutivo/i, 'Skill deve separar capacidades novas em Trilho Evolutivo');
    assert.ok(conteudo.includes('Via 2'), 'Trilho Evolutivo deve cobrir Via 2');
    assert.match(conteudo, /Mapa Macro/i, 'Trilho Evolutivo deve promover capacidades ao Mapa Macro');
    assert.match(conteudo, /próxima fatia|fatia imediata|subfatia/i, 'Deve materializar apenas a próxima fatia imediata ou subfatia');
    assert.match(conteudo, /pré-fabricar|proibido/i, 'Deve proibir pré-fabricação de múltiplas fatias futuras no escuro');
    assert.ok(conteudo.includes('openspec/radar-oportunidades.md'), 'Deve enviar apostas V2 para openspec/radar-oportunidades.md');
    assert.match(conteudo, /grill-me/i, 'Skill deve aplicar alinhamento grill-me antes de gravar');
  });

  test('3_encadeamento_guia_vivo_indices_ci_e_teto_anti_diluicao', () => {
    const vistoriaSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md'), 'utf8');
    assert.ok(vistoriaSkill.includes('/planejar-auditoria'), 'vistoria-ui/SKILL.md deve apontar para /planejar-auditoria');

    const produtoSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'auditoria-produto', 'SKILL.md'), 'utf8');
    assert.ok(produtoSkill.includes('/planejar-auditoria'), 'auditoria-produto/SKILL.md deve apontar para /planejar-auditoria');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('planejar-auditoria'), 'guia-skills-e-documentos.md deve documentar planejar-auditoria');
    assert.ok(guia.includes('/planejar-auditoria'), 'guia-skills-e-documentos.md deve documentar /planejar-auditoria');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(templateAgents.includes('planejar-auditoria'), 'template/AGENTS.md deve listar planejar-auditoria');
    assert.ok(templateAgents.includes('/planejar-auditoria'), 'template/AGENTS.md deve listar /planejar-auditoria');

    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    assert.ok(inicio !== -1 && fim > inicio, 'Bloco gerenciado deve existir em template/AGENTS.md');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 130, `Bloco gerenciado de template/AGENTS.md deve manter <= 130 linhas (atual: ${linhasBloco})`);

    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(raizAgents.includes('planejar-auditoria'), 'AGENTS.md da raiz deve referenciar planejar-auditoria');

    const templateReadme = readFileSync(join(dirTemplate, 'README.md.jinja'), 'utf8');
    assert.ok(templateReadme.includes('/planejar-auditoria'), 'template/README.md.jinja deve citar /planejar-auditoria');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(
      ci.includes('test -f /tmp/teste-governanca/.agents/skills/planejar-auditoria/SKILL.md'),
      '.github/workflows/ci.yml deve verificar planejar-auditoria/SKILL.md no job Copier'
    );
  });

  test('4_sincronia_semver_4_17_0_e_d59', () => {
    const semverAtualOuMaior = /^4\.(?:1[7-9]|[2-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.17.0 ou superior');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:1[7-9]|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.17.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:1[7-9]|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.17.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:1[7-9]|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.17.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:1[7-9]|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.17.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D59\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D59');
    assert.ok(decisoes.includes('v4.17.0'), '00_INDICE_E_DECISOES.md deve citar v4.17.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:1[7-9]|[2-9]\d)\.\d+/, 'README.md deve refletir 4.17.0+');
    assert.ok(readme.includes('planejar-auditoria'), 'README.md deve listar planejar-auditoria');
    assert.match(readme, /D(?:59|[6-9]\d)/, 'README.md deve citar D59 ou superior');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:1[7-9]|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.17.0+)');
    assert.match(changelog, /## \[4\.17\.0\]/, 'CHANGELOG.md deve conter seção ## [4.17.0]');
  });
});
