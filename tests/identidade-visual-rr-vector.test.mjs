import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const caminhoIdentidade = join(dirTemplate, 'docs', 'identidade-visual.md');

describe('Fatia 51: Documento Canônico de Identidade Visual RR Vector (v4.37.0 / D79)', () => {
  test('1_identidade_visual_existe_com_8_secoes_logo_svg_paleta_e_anti_brinquedo', () => {
    assert.ok(existsSync(caminhoIdentidade), 'template/docs/identidade-visual.md deve existir');
    const doc = readFileSync(caminhoIdentidade, 'utf8');

    // 8 seções canônicas
    assert.ok(doc.includes('## 1. Assinatura & Personalidade Visual'), 'Deve conter seção 1');
    assert.ok(doc.includes('## 2. Logo Vetorial Oficial Imutável'), 'Deve conter seção 2');
    assert.ok(doc.includes('## 3. Paleta Semântica Canônica'), 'Deve conter seção 3');
    assert.ok(doc.includes('## 4. Tipografia, Escala & Densidade'), 'Deve conter seção 4');
    assert.ok(doc.includes('## 5. Coreografia de Animações'), 'Deve conter seção 5');
    assert.ok(doc.includes('## 6. Anti-Padrões Proibidos'), 'Deve conter seção 6');
    assert.ok(doc.includes('## 7. Separação de Responsabilidades'), 'Deve conter seção 7');
    assert.ok(doc.includes('## 8. Variação Local Deste Produto'), 'Deve conter seção 8');

    // Marca e Logo SVG imutável Minimalista Futurista
    assert.ok(doc.includes('RR Vector'), 'Deve declarar a marca RR Vector');
    assert.ok(doc.includes('viewBox="0 0 118 64"'), 'Deve conter SVG canônico com viewBox="0 0 118 64"');
    assert.ok(doc.includes('M19.5 30.5L36.4 54H31.1L17.3 34.8L19.5 30.5Z'), 'Deve conter o path do filete diagonal assinatura');
    assert.ok(doc.includes('currentColor'), 'Deve incluir versão monocromática currentColor para selo discreto');
    assert.match(doc, /rodape-discreto/i, 'Deve definir modo rodape-discreto');
    assert.match(doc, /oculta-white-label/i, 'Deve definir modo oculta-white-label');
    assert.match(doc, /Ícone Próprio do Programa/i, 'Deve separar explicitamente o selo RR Vector do ícone próprio de cada programa');

    // Paleta Preto Obsidiana + Amarelo Soberano + Light Mode
    assert.ok(doc.includes('#08080A'), 'Deve conter Preto Obsidiana #08080A');
    assert.ok(doc.includes('#101014'), 'Deve conter Grafite Superfície #101014');
    assert.ok(doc.includes('#17171D'), 'Deve conter Grafite Elevado #17171D');
    assert.ok(doc.includes('#FACC15'), 'Deve conter Amarelo Soberano #FACC15');
    assert.ok(doc.includes('#CA8A04'), 'Deve conter Ouro Profundo #CA8A04');
    assert.ok(doc.includes('#F4F4F0'), 'Deve conter paridade Light Mode #F4F4F0');

    // Tipografia, movimento e tradução anti-brinquedo
    assert.ok(doc.includes('Plus Jakarta Sans'), 'Deve especificar Plus Jakarta Sans');
    assert.ok(doc.includes('JetBrains Mono'), 'Deve especificar JetBrains Mono');
    assert.ok(doc.includes('tabular-nums'), 'Deve exigir tabular-nums');
    assert.ok(doc.includes('prefers-reduced-motion'), 'Deve respeitar prefers-reduced-motion');
    assert.match(doc, /Framer Motion|Motion/i, 'Deve orientar tradução para Motion/Framer Motion');
    assert.match(doc, /Radix|shadcn/i, 'Deve incluir tradução anti-brinquedo para primitivos de produção');
  });

  test('2_copier_propaga_identidade_visual_fora_de_skip_if_exists', () => {
    const copier = readFileSync(join(raiz, 'copier.yml'), 'utf8');
    const blocoSkip = copier.split('_skip_if_exists:')[1]?.split('# ---')[0] || '';
    assert.ok(
      !blocoSkip.includes('docs/identidade-visual.md'),
      'copier.yml NÃO deve colocar docs/identidade-visual.md em _skip_if_exists para propagar evoluções da marca via copier update'
    );
  });

  test('3_regras_catalogo_e_skills_ui_integram_identidade_visual', () => {
    const webRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'web-ui-pwa.md.jinja'), 'utf8');
    assert.ok(webRule.includes('docs/identidade-visual.md'), 'web-ui-pwa.md.jinja deve referenciar docs/identidade-visual.md');
    assert.match(webRule, /logo|SVG/i, 'web-ui-pwa.md.jinja deve reforçar reutilização da logo/identidade');

    const catalogo = readFileSync(join(dirTemplate, 'docs', 'catalogo-reuso.md'), 'utf8');
    assert.ok(catalogo.includes('docs/identidade-visual.md'), 'catalogo-reuso.md deve apontar para docs/identidade-visual.md');

    const arquivosSkills = [
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'SKILL.md'),
      join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'references', 'moldes-openspec-e-runtime.md'),
      join(dirTemplate, '.agents', 'skills', 'reuso-e-modularizacao', 'SKILL.md'),
      join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md'),
      join(dirTemplate, '.agents', 'skills', 'preparar-prompt-ui', 'SKILL.md'),
    ];
    for (const arq of arquivosSkills) {
      const conteudo = readFileSync(arq, 'utf8');
      assert.ok(
        conteudo.includes('docs/identidade-visual.md'),
        `${arq} deve referenciar docs/identidade-visual.md`
      );
    }
  });

  test('4_indices_guia_ci_e_teto_anti_diluicao_agents', () => {
    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(templateAgents.includes('docs/identidade-visual.md'), 'template/AGENTS.md deve listar docs/identidade-visual.md');

    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 85, `Bloco gerenciado de template/AGENTS.md deve permanecer <= 85 linhas (atual: ${linhasBloco})`);

    const templateReadme = readFileSync(join(dirTemplate, 'README.md.jinja'), 'utf8');
    assert.ok(templateReadme.includes('docs/identidade-visual.md'), 'template/README.md.jinja deve indexar docs/identidade-visual.md');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('docs/identidade-visual.md'), 'guia-skills-e-documentos.md deve documentar docs/identidade-visual.md');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(
      ci.includes('test -f /tmp/teste-governanca/docs/identidade-visual.md'),
      '.github/workflows/ci.yml deve validar docs/identidade-visual.md no job Copier'
    );
  });

  test('5_sincronia_semver_4_37_0_e_d79', () => {
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(3[7-9]|[4-9]\d)\.\d+$/, 'package.json deve estar em 4.37.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(3[7-9]|[4-9]\d)\.\d+/, 'template/constitution.md deve estar em v4.37.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(3[7-9]|[4-9]\d)\.\d+/, 'template/AGENTS.md deve estar em v4.37.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(3[7-9]|[4-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve estar em v4.37.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(3[7-9]|[4-9]\d)\.\d+/, 'catalogo-stacks.md deve estar em v4.37.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D79\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D79');
    assert.ok(decisoes.includes('v4.37.0'), '00_INDICE_E_DECISOES.md deve citar v4.37.0');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /## \[4\.37\.0\]/, 'CHANGELOG.md deve conter seção ## [4.37.0]');
  });

  test('6_painel_vivo_usa_paleta_rr_vector_e_selo_discreto_no_rodape', async () => {
    const { renderizarHtmlPainel } = await import(`file:///${join(dirTemplate, 'scripts', 'lib', 'painel-html.mjs').replace(/\\/g, '/')}`);
    const html = renderizarHtmlPainel();
    assert.ok(html.includes('#08080A'), 'Painel Vivo deve usar Preto Obsidiana #08080A');
    assert.ok(html.includes('#FACC15'), 'Painel Vivo deve usar Amarelo Soberano #FACC15');
    assert.ok(html.includes('viewBox="0 0 118 64"'), 'Painel Vivo deve renderizar o selo SVG oficial RR Vector');
    assert.ok(html.includes('RR Vector'), 'Painel Vivo deve conter menção discreta RR Vector no rodapé');
  });
});
