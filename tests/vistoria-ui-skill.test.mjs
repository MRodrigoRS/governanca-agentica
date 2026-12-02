import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const caminhoSkill = join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md');

describe('Fatia 24: Skill Universal vistoria-ui e Painel Paralelo Anti-AI-Slop (v4.10.0 / D52)', () => {
  test('1_skill_vistoria_ui_existe_e_define_contrato_universal_congelamento_e_driver_agnostico', () => {
    assert.ok(existsSync(caminhoSkill), 'template/.agents/skills/vistoria-ui/SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.match(conteudo, /^---\s*\r?\nname:\s*vistoria-ui\b/m, 'Frontmatter YAML deve declarar name: vistoria-ui');
    assert.match(conteudo, /^description:\s*.+/m, 'Frontmatter YAML deve declarar description');

    assert.ok(conteudo.includes('/vistoria-ui'), 'Skill deve documentar o comando /vistoria-ui');
    assert.ok(conteudo.includes('/auditar-ui'), 'Skill deve documentar o alias /auditar-ui');
    assert.match(conteudo, /congelamento/i, 'Skill deve exigir congelamento estrito de código durante a vistoria');

    assert.match(conteudo, /subagente|ferramenta nativa/i, 'Driver agnóstico deve priorizar ferramenta/subagente nativo');
    assert.match(conteudo, /Playwright MCP/i, 'Driver agnóstico deve prever Playwright MCP');
    assert.match(conteudo, /Playwright|CLI/i, 'Driver agnóstico deve prever Playwright/CLI local');
  });

  test('2_skill_define_3_fases_coleta_unica_painel_3_papeis_anti_slop_e_fallback', () => {
    assert.ok(existsSync(caminhoSkill), 'SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.ok(conteudo.includes('docs/relatorios/vistoria-ui/'), 'Deve definir diretório padrão docs/relatorios/vistoria-ui/');
    assert.ok(conteudo.includes('01-mapa-de-rotas.md'), 'Fase 1 deve gerar 01-mapa-de-rotas.md');
    assert.ok(conteudo.includes('paginas/'), 'Fase 2 deve gravar relatórios incrementais em paginas/');
    assert.ok(conteudo.includes('00-resumo-executivo.md'), 'Fase 3 deve consolidar 00-resumo-executivo.md');

    assert.match(conteudo, /Coleta Única/i, 'Deve definir Coleta Única sequencial por página no navegador');
    assert.match(conteudo, /read-only/i, 'Painel de especialistas deve atuar em modo read-only');
    assert.match(conteudo, /Diretor de Design/i, 'Deve incluir papel Diretor de Design');
    assert.match(conteudo, /Anti-AI-Slop/i, 'Deve incluir rubrica Anti-AI-Slop');
    assert.match(conteudo, /Distill/i, 'Deve incluir seção/ação de corte e simplificação (Distill)');
    assert.match(conteudo, /Auditor de QA Funcional/i, 'Deve incluir papel Auditor de QA Funcional & Copy/UX');
    assert.match(conteudo, /Auditor de Segurança de UI/i, 'Deve incluir papel Auditor de Segurança de UI & Acessibilidade');

    assert.match(conteudo, /fallback|modo enxuto/i, 'Deve prever modo enxuto / fallback sequencial para CLIs');
    assert.match(conteudo, /Abrir sim,\s*confirmar destrutivo não/i, 'Deve exigir regra anti-destrutivo explícita');
    assert.match(conteudo, /\.env\.local/i, 'Deve suportar credenciais locais via .env.local sem gravar nos relatórios');
    assert.match(conteudo, /Qualidade/i, 'Deve definir placar de Qualidade & Clareza');
    assert.match(conteudo, /AI Slop/i, 'Deve definir índice de AI Slop');

    assert.ok(conteudo.includes('Via 1a'), 'Deve rotear correções via Via 1a');
    assert.ok(conteudo.includes('Via 1b'), 'Deve rotear ajustes cosméticos via Via 1b');
    assert.ok(conteudo.includes('Via 1.5'), 'Deve rotear padronizações estruturais via Via 1.5');
    assert.ok(conteudo.includes('Via 2'), 'Deve rotear mudanças estruturais via Via 2');
  });

  test('3_gitignore_indices_ci_e_teto_anti_diluicao', () => {
    const gitignore = readFileSync(join(dirTemplate, '.gitignore'), 'utf8');
    assert.ok(
      gitignore.includes('docs/relatorios/vistoria-ui/**/prints/'),
      'template/.gitignore deve ignorar docs/relatorios/vistoria-ui/**/prints/'
    );

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(templateAgents.includes('vistoria-ui'), 'template/AGENTS.md deve listar vistoria-ui');
    assert.ok(templateAgents.includes('/vistoria-ui'), 'template/AGENTS.md deve listar /vistoria-ui');

    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    assert.ok(inicio !== -1 && fim > inicio, 'Bloco gerenciado deve existir em template/AGENTS.md');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 130, `Bloco gerenciado de template/AGENTS.md deve manter <= 130 linhas (atual: ${linhasBloco})`);

    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(raizAgents.includes('vistoria-ui'), 'AGENTS.md da raiz deve referenciar vistoria-ui');

    const templateReadme = readFileSync(join(dirTemplate, 'README.md.jinja'), 'utf8');
    assert.ok(templateReadme.includes('/vistoria-ui'), 'template/README.md.jinja deve citar /vistoria-ui');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(
      ci.includes('.agents/skills/vistoria-ui/SKILL.md'),
      '.github/workflows/ci.yml deve verificar vistoria-ui/SKILL.md no job Copier'
    );
  });

  test('4_sincronia_semver_4_10_0_e_d52', () => {
    const semverAtualOuMaior = /^4\.(?:1\d|[2-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.10.0 ou superior');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:1\d|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.10.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:1\d|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.10.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:1\d|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.10.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:1\d|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.10.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D52\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D52');
    assert.ok(decisoes.includes('v4.10.0'), '00_INDICE_E_DECISOES.md deve citar v4.10.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:1\d|[2-9]\d)\.\d+/, 'README.md deve refletir 4.10.0+');
    assert.ok(readme.includes('vistoria-ui'), 'README.md deve listar vistoria-ui');
    assert.match(readme, /D(?:5[2-9]|[6-9]\d)/, 'README.md deve citar D52 ou superior');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:1\d|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.10.0+)');
    assert.match(changelog, /## \[4\.10\.0\]/, 'CHANGELOG.md deve conter seção ## [4.10.0]');
  });
});
