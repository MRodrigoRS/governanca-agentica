import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const caminhoGuia = join(dirTemplate, 'docs', 'guia-skills-e-documentos.md');

function listarArquivosRecursivo(dirBase, dirAtual = dirBase) {
  const saida = [];
  for (const entrada of readdirSync(dirAtual, { withFileTypes: true })) {
    const completo = join(dirAtual, entrada.name);
    if (entrada.isDirectory()) {
      saida.push(...listarArquivosRecursivo(dirBase, completo));
    } else if (entrada.isFile()) {
      saida.push(relative(dirBase, completo).replace(/\\/g, '/'));
    }
  }
  return saida;
}

describe('Fatia 26: Guia Vivo de Skills & Documentos com Trava Bidirecional (v4.12.0 / D54)', () => {
  test('1_guia_existe_e_contem_4_secoes_essenciais', () => {
    assert.ok(existsSync(caminhoGuia), 'template/docs/guia-skills-e-documentos.md deve existir');
    const conteudo = readFileSync(caminhoGuia, 'utf8');

    assert.match(conteudo, /Cola Rápida/i, 'Guia deve conter seção Cola Rápida');
    assert.ok(conteudo.includes('```mermaid'), 'Guia deve conter fluxograma visual Mermaid');
    assert.match(conteudo, /Catálogo.*Skills/i, 'Guia deve conter catálogo de skills por fase');
    assert.match(conteudo, /Comando/i, 'Catálogo deve informar Comando');
    assert.match(conteudo, /O que faz/i, 'Catálogo deve informar O que faz');
    assert.match(conteudo, /Quando usar/i, 'Catálogo deve informar Quando usar');
    assert.match(conteudo, /Quando não usar/i, 'Catálogo deve informar Quando não usar');
    assert.match(conteudo, /O que lê/i, 'Catálogo deve informar O que lê');
    assert.match(conteudo, /O que gera/i, 'Catálogo deve informar O que gera');

    assert.match(conteudo, /Mapa Completo de Documentos/i, 'Guia deve conter Mapa Completo de Documentos e Artefatos');
    assert.ok(conteudo.includes('docs/relatorios/vistoria-ui/'), 'Mapa deve cobrir relatórios de vistoria-ui');
    assert.ok(conteudo.includes('docs/relatorios/auditoria-produto/'), 'Mapa deve cobrir relatórios de auditoria-produto');
    assert.ok(conteudo.includes('.agents/handoff.md'), 'Mapa deve cobrir .agents/handoff.md');
    assert.ok(conteudo.includes('plano-fatia-XX.md'), 'Mapa deve cobrir artefatos plano-fatia-XX.md');
    assert.ok(conteudo.includes('entrega-fatia-XX.md'), 'Mapa deve cobrir artefatos entrega-fatia-XX.md');
  });

  test('2_trava_bidirecional_zero_orfaos_e_zero_ponteiros_mortos', () => {
    assert.ok(existsSync(caminhoGuia), 'template/docs/guia-skills-e-documentos.md deve existir');
    const guia = readFileSync(caminhoGuia, 'utf8');

    // A) Zero órfãos (disco -> guia): toda skill em template/.agents/skills/*/
    const skills = readdirSync(join(dirTemplate, '.agents', 'skills'), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
    for (const skill of skills) {
      assert.ok(guia.includes(skill), `Skill órfã: '${skill}' existe em template/.agents/skills/ mas não está no guia`);
    }

    // B) Zero órfãos: toda rule em template/.agents/rules/*
    const rules = readdirSync(join(dirTemplate, '.agents', 'rules'), { withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => `.agents/rules/${e.name.replace(/\.jinja$/, '')}`);
    for (const rule of rules) {
      assert.ok(guia.includes(rule), `Rule órfã: '${rule}' existe em template/.agents/rules/ mas não está no guia`);
    }

    // C) Zero órfãos: todo .md em template/docs/
    const docsTemplate = listarArquivosRecursivo(join(dirTemplate, 'docs'))
      .filter((rel) => rel.endsWith('.md'))
      .map((rel) => `docs/${rel}`);
    for (const doc of docsTemplate) {
      assert.ok(guia.includes(doc), `Documento órfão: '${doc}' existe em template/docs/ mas não está no guia`);
    }

    // D) Zero órfãos: todo arquivo não-.gitkeep em template/openspec/
    const openspecArquivos = listarArquivosRecursivo(join(dirTemplate, 'openspec'))
      .filter((rel) => !rel.endsWith('.gitkeep'))
      .map((rel) => `openspec/${rel.replace(/\.jinja$/, '')}`);
    for (const arq of openspecArquivos) {
      assert.ok(guia.includes(arq), `Artefato OpenSpec órfão: '${arq}' existe em template/openspec/ mas não está no guia`);
    }

    // E) Arquivos-chave da raiz do template
    for (const raizDoc of ['AGENTS.md', 'constitution.md', 'CHANGELOG.md', '.agents/hooks.json', '.mcp.json']) {
      assert.ok(guia.includes(raizDoc), `Arquivo estrutural órfão: '${raizDoc}' precisa constar no guia`);
    }

    // F) Zero ponteiros mortos (guia -> disco)
    const existeNoTemplate = (relativo) => {
      const limpo = relativo.replace(/\/+$/, '');
      return (
        existsSync(join(dirTemplate, limpo)) ||
        existsSync(join(dirTemplate, `${limpo}.jinja`))
      );
    };

    const isencoesDinamicas = new Set(['.agents/handoff.md']);
    const regexRef = /(?<![a-zA-Z0-9_./-])((?:docs|openspec|\.agents\/(?:skills|rules|hooks\.json)|scripts)\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*)/g;

    for (const m of guia.matchAll(regexRef)) {
      const ref = m[1].replace(/[.,;:)]+$/, '');
      if (
        isencoesDinamicas.has(ref) ||
        ref.includes('<') ||
        ref.includes('*') ||
        ref.startsWith('openspec/changes/') ||
        ref.startsWith('openspec/specs/') ||
        ref.startsWith('docs/relatorios/')
      ) {
        continue;
      }
      assert.ok(existeNoTemplate(ref), `Ponteiro morto no guia: '${ref}' não existe em template/`);
    }

    // G) Propagação automática via copier update (fora de _skip_if_exists)
    const copier = readFileSync(join(raiz, 'copier.yml'), 'utf8');
    const blocoSkip = copier.split('_skip_if_exists:')[1] || '';
    assert.ok(
      !blocoSkip.includes('docs/guia-skills-e-documentos.md'),
      'copier.yml NÃO deve colocar docs/guia-skills-e-documentos.md em _skip_if_exists para permitir atualização automática'
    );
  });

  test('3_indices_ci_e_teto_anti_diluicao', () => {
    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(
      templateAgents.includes('docs/guia-skills-e-documentos.md'),
      'template/AGENTS.md deve referenciar docs/guia-skills-e-documentos.md'
    );

    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    assert.ok(inicio !== -1 && fim > inicio, 'Bloco gerenciado deve existir em template/AGENTS.md');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 130, `Bloco gerenciado de template/AGENTS.md deve manter <= 130 linhas (atual: ${linhasBloco})`);

    const templateReadme = readFileSync(join(dirTemplate, 'README.md.jinja'), 'utf8');
    assert.ok(
      templateReadme.includes('docs/guia-skills-e-documentos.md'),
      'template/README.md.jinja deve indexar docs/guia-skills-e-documentos.md'
    );

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.ok(readme.includes('guia-skills-e-documentos.md'), 'README.md deve referenciar guia-skills-e-documentos.md');

    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(
      raizAgents.includes('template/docs/guia-skills-e-documentos.md'),
      'AGENTS.md da raiz deve referenciar template/docs/guia-skills-e-documentos.md'
    );

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(
      ci.includes('test -f /tmp/teste-governanca/docs/guia-skills-e-documentos.md'),
      '.github/workflows/ci.yml deve verificar docs/guia-skills-e-documentos.md no job Copier'
    );
  });

  test('4_sincronia_semver_4_12_0_e_d54', () => {
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(1[2-9]|[2-9]\d)\.\d+$/, 'package.json deve estar em 4.12.0+');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(1[2-9]|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.12.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(1[2-9]|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.12.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(1[2-9]|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.12.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(1[2-9]|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.12.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D54\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D54');
    assert.ok(decisoes.includes('v4.12.0'), '00_INDICE_E_DECISOES.md deve citar v4.12.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /4\.(1[2-9]|[2-9]\d)\.\d+/, 'README.md deve refletir 4.12.0+');
    assert.ok(readme.includes('guia-skills-e-documentos.md'), 'README.md deve citar guia-skills-e-documentos.md');
    assert.match(readme, /D(?:5[4-9]|[6-9]\d)/, 'README.md deve citar D54+');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(1[2-9]|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.12.0+)');
    assert.match(changelog, /## \[4\.12\.0\]/, 'CHANGELOG.md deve conter seção ## [4.12.0]');
  });

  test('5_paridade_comandos_scripts_controles_e_checklist_anti_contradicao', () => {
    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    const guia = readFileSync(caminhoGuia, 'utf8');
    const secaoColaRapida = guia.split('## 1. Cola Rápida')[1]?.split('## 2.')[0] || '';

    // A) Todo comando / na tabela de template/AGENTS.md deve existir na Cola Rápida do guia
    const blocoTabela = templateAgents.split('### Comandos de Atalho Rápidos')[1]?.split('<!-- governanca:fim -->')[0] || '';
    const comandosAgents = [...blocoTabela.matchAll(/`(\/[a-z0-9-]+)`/g)].map((m) => m[1]);
    assert.ok(comandosAgents.length >= 20, `Esperado >= 20 comandos em template/AGENTS.md, obtido ${comandosAgents.length}`);
    for (const cmd of comandosAgents) {
      assert.ok(
        secaoColaRapida.includes(`\`${cmd}\``),
        `Comando '${cmd}' existe em template/AGENTS.md mas faltou na Cola Rápida de template/docs/guia-skills-e-documentos.md`
      );
    }

    // B) Todo script nativo .mjs listado em template/AGENTS.md deve constar no guia
    const linhaScripts = templateAgents.split('\n').find((l) => l.includes('Scripts nativos isentos:')) || '';
    const scriptsNativos = [...linhaScripts.matchAll(/`([a-z0-9-]+\.mjs)`/g)].map((m) => m[1]);
    assert.ok(scriptsNativos.length >= 5, `Esperado >= 5 scripts nativos em template/AGENTS.md, obtido ${scriptsNativos.length}`);
    for (const script of scriptsNativos) {
      assert.ok(
        guia.includes(`scripts/${script}`),
        `Script nativo 'scripts/${script}' listado em template/AGENTS.md mas ausente em template/docs/guia-skills-e-documentos.md`
      );
    }

    // C) Contagem de controles AppSec sincronizada entre auditoria-seguranca/SKILL.md, AGENTS.md e guia
    const secSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'auditoria-seguranca', 'SKILL.md'), 'utf8');
    const numerosControles = [...secSkill.matchAll(/#\s*(\d+)\b/g)].map((m) => Number(m[1]));
    const maiorControle = Math.max(...numerosControles);
    assert.ok(maiorControle >= 29, `Esperado >= 29 controles em auditoria-seguranca/SKILL.md, obtido ${maiorControle}`);
    assert.ok(
      templateAgents.includes(`${maiorControle} controles`),
      `template/AGENTS.md deve refletir exatamente '${maiorControle} controles' (fonte: auditoria-seguranca/SKILL.md)`
    );
    assert.ok(
      guia.includes(`${maiorControle} controles`),
      `template/docs/guia-skills-e-documentos.md deve refletir exatamente '${maiorControle} controles' (fonte: auditoria-seguranca/SKILL.md)`
    );

    // D) Checklist Anti-Contradição ativo na regra da matriz (.agents/rules/matriz-governanca.md)
    const regraMatriz = readFileSync(join(raiz, '.agents', 'rules', 'matriz-governanca.md'), 'utf8');
    assert.match(regraMatriz, /## 4\..*Anti-Contradi[çc][ãa]o/i, 'matriz-governanca.md deve conter §4 Checklist Anti-Contradição');
    assert.match(regraMatriz, /par oposto/i, 'matriz-governanca.md §4 deve exigir checagem do par oposto (ex.: Backend ↔ UI, Skill ↔ Constituição)');
    assert.match(regraMatriz, /glob/i, 'matriz-governanca.md §4 deve exigir revisão de globs ao alterar regras');
    assert.match(regraMatriz, /Fonte Única sem Eco/i, 'matriz-governanca.md §4 deve proibir duplicar números/tokens mutáveis sem trava');
  });
});
