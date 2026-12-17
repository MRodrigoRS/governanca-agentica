import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ = path.resolve(__dirname, '..');

function ler(relativo) {
  return fs.readFileSync(path.join(RAIZ, relativo), 'utf8');
}

function listarArquivosRecursivo(dir) {
  const saida = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const completo = path.join(dir, entrada.name);
    if (entrada.isDirectory()) {
      saida.push(...listarArquivosRecursivo(completo));
    } else if (entrada.isFile()) {
      saida.push(completo);
    }
  }
  return saida;
}

function extrairFrontmatter(conteudo) {
  const match = conteudo.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : '';
}

test('Meio-Termo Blindado: template/AGENTS.md preserva @[constitution.md] e reduz diluição mantendo os 14 Artigos íntegros', () => {
  const agents = ler('template/AGENTS.md');
  const constitution = ler('template/constitution.md');

  assert.match(agents, /@\[constitution\.md\]\(constitution\.md\)/, 'template/AGENTS.md deve manter @[constitution.md](constitution.md) sempre carregado');

  const inicio = agents.indexOf('<!-- governanca:inicio');
  const fim = agents.indexOf('<!-- governanca:fim -->');
  assert.ok(inicio >= 0 && fim > inicio, 'Bloco gerenciado de template/AGENTS.md deve existir');
  const blocoGerenciado = agents.slice(inicio, fim);
  const linhasBloco = blocoGerenciado.split(/\r?\n/).length;
  assert.ok(linhasBloco <= 85, `Bloco gerenciado de template/AGENTS.md deve ter <= 85 linhas (atual: ${linhasBloco})`);
  assert.ok(blocoGerenciado.length <= 9500, `Bloco gerenciado de template/AGENTS.md deve ter <= 9500 chars (atual: ${blocoGerenciado.length})`);

  for (let artigo = 1; artigo <= 14; artigo++) {
    assert.match(constitution, new RegExp(`^## Artigo ${artigo}\\b`, 'm'), `template/constitution.md deve preservar o Artigo ${artigo}`);
  }
  const linhasConst = constitution.split(/\r?\n/).length;
  assert.ok(linhasConst <= 145, `template/constitution.md deve ter <= 145 linhas (atual: ${linhasConst})`);
  assert.ok(constitution.length <= 24000, `template/constitution.md deve ter <= 24000 chars (atual: ${constitution.length})`);
});

test('Progressive Disclosure: as 4 skills longas possuem references/*.md e SKILL.md <= 95 linhas', () => {
  const casos = [
    ['ciclo-especificacao', 'references/moldes-openspec-e-runtime.md'],
    ['revisar-fatia', 'references/roteiro-inspetor-forense.md'],
    ['mesa-de-descoberta', 'references/molde-capitulo.md'],
    ['atualizar-governanca', 'references/migracao-v3-para-v4.md'],
  ];

  for (const [skill, refRel] of casos) {
    const base = `template/.agents/skills/${skill}`;
    const skillMd = ler(`${base}/SKILL.md`);
    const linhas = skillMd.split(/\r?\n/).length;
    assert.ok(linhas <= 95, `${skill}/SKILL.md deve ter <= 95 linhas (atual: ${linhas})`);
    assert.ok(fs.existsSync(path.join(RAIZ, base, refRel)), `${base}/${refRel} deve existir`);
    assert.ok(skillMd.includes(refRel), `${skill}/SKILL.md deve referenciar ${refRel}`);
  }

  const reuso = ler('template/.agents/skills/reuso-e-modularizacao/SKILL.md');
  assert.ok(reuso.includes('node scripts/painel-projeto.mjs --json'), 'reuso-e-modularizacao deve instruir uso de node scripts/painel-projeto.mjs --json');

  const vistoria = ler('template/.agents/skills/vistoria-ui/SKILL.md');
  assert.match(vistoria, /gerar-prompt-ui\.mjs[\s\S]{0,160}(condicional|nota baixa|problemas relevantes|apenas)/i, 'vistoria-ui deve tornar gerar-prompt-ui.mjs condicional');
});

test('Frontmatter agentskills.io: todas as 20 skills usam description imperativa com fronteira negativa e disable-model-invocation nas manuais', () => {
  const dirSkillsTemplate = path.join(RAIZ, 'template', '.agents', 'skills');
  const skillsTemplate = fs.readdirSync(dirSkillsTemplate, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ nome: d.name, caminho: `template/.agents/skills/${d.name}/SKILL.md` }));

  const todasSkills = [
    ...skillsTemplate,
    { nome: 'auditar-governanca', caminho: '.agents/skills/auditar-governanca/SKILL.md' },
  ];

  assert.equal(todasSkills.length, 20, 'A matriz deve manter exatamente 20 skills (19 template + 1 matriz)');

  const skillsManuais = new Set([
    'atualizar-governanca',
    'auditoria-produto',
    'auditoria-seguranca',
    'auditoria-ux-analytics',
    'explorar-produto',
    'planejar-auditoria',
    'revisar-conhecimento',
    'revisar-fatia',
    'vistoria-ui',
    'auditar-governanca',
  ]);

  for (const skill of todasSkills) {
    const fm = extrairFrontmatter(ler(skill.caminho));
    assert.ok(fm.length > 0, `${skill.caminho} deve ter frontmatter YAML`);

    const descMatch = fm.match(/^description:\s*(.+)$/m);
    assert.ok(descMatch, `${skill.caminho} deve declarar description`);
    const desc = descMatch[1].trim();
    assert.match(desc, /^["']?Use quando\b/, `${skill.nome}: description deve iniciar com "Use quando" (atual: ${desc.slice(0, 60)})`);
    assert.match(desc, /Não use\b/, `${skill.nome}: description deve declarar fronteira negativa com "Não use"`);

    if (skillsManuais.has(skill.nome)) {
      assert.match(fm, /^disable-model-invocation:\s*true\s*$/m, `${skill.nome}: skill manual deve declarar disable-model-invocation: true`);
    }
  }
});

test('OpenSpec v2 e Browser CLI token-efficient: zero /opsx- no template e prioridade @playwright/cli / agent-browser', () => {
  const arquivosTemplate = listarArquivosRecursivo(path.join(RAIZ, 'template'));
  for (const arquivo of arquivosTemplate) {
    const conteudo = fs.readFileSync(arquivo, 'utf8');
    assert.doesNotMatch(conteudo, /\/opsx-/i, `Referência legada /opsx- encontrada em ${path.relative(RAIZ, arquivo)}`);
  }

  const initStack = ler('template/.agents/skills/inicializar-stack/SKILL.md');
  assert.match(initStack, /\/openspec-\*/, 'inicializar-stack deve citar /openspec-* (OpenSpec v2)');
  assert.match(initStack, /openspec-verify-change/, 'inicializar-stack deve citar openspec-verify-change (OpenSpec v2)');

  const alvosBrowser = [
    ['template/.agents/rules/web-ui-pwa.md.jinja', ler('template/.agents/rules/web-ui-pwa.md.jinja')],
    ['template/.agents/skills/vistoria-ui/SKILL.md', ler('template/.agents/skills/vistoria-ui/SKILL.md')],
    [
      'ciclo-especificacao (SKILL + references)',
      ler('template/.agents/skills/ciclo-especificacao/SKILL.md') + '\n' +
        (fs.existsSync(path.join(RAIZ, 'template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md'))
          ? ler('template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md')
          : ''),
    ],
  ];

  for (const [rotulo, texto] of alvosBrowser) {
    const idxCli = Math.min(
      ...[texto.indexOf('@playwright/cli'), texto.indexOf('agent-browser')].filter((i) => i >= 0),
    );
    const idxMcp = texto.indexOf('Playwright MCP');
    assert.ok(Number.isFinite(idxCli), `${rotulo} deve citar @playwright/cli ou agent-browser`);
    assert.ok(idxMcp >= 0, `${rotulo} deve manter Playwright MCP como fallback`);
    assert.ok(idxCli < idxMcp, `${rotulo} deve priorizar Browser CLI (@playwright/cli / agent-browser) antes de Playwright MCP`);
  }
});

test('SemVer >= v4.28.0 e Decisão D70 sincronizados nos artefatos da matriz', () => {
  const pkg = JSON.parse(ler('package.json'));
  const reMin428 = /^4\.(?:2[89]|[3-9]\d)\.\d+$/;
  const reTagMin428 = /v4\.(?:2[89]|[3-9]\d)\.\d+/;
  assert.match(pkg.version, reMin428);
  assert.match(ler('AGENTS.md'), reTagMin428);
  assert.match(ler('template/constitution.md'), reTagMin428);
  assert.match(ler('template/AGENTS.md'), reTagMin428);
  assert.match(ler('00_INDICE_E_DECISOES.md'), /\| D70 \|/);
  assert.match(ler('docs/arquitetura.md'), reTagMin428);
  assert.match(ler('CHANGELOG.md'), /4\.28\.0/);
});
