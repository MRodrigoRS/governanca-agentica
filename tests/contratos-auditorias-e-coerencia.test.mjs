import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const dirSkills = join(dirTemplate, '.agents', 'skills');

describe('Fatia 41: Contratos de Auditorias e Coerência Documental (v4.27.0 / D69)', () => {
  test('1_contrato_persistencia_auditoria_seguranca_e_ux_para_planejar_auditoria', () => {
    const seguranca = readFileSync(join(dirSkills, 'auditoria-seguranca', 'SKILL.md'), 'utf8');
    assert.match(
      seguranca,
      /docs\/relatorios\/auditoria-seguranca\/<AAAA-MM-DD>\/00-resumo-executivo\.md/,
      'auditoria-seguranca deve persistir em docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md'
    );
    assert.match(seguranca, /\/planejar-auditoria/, 'auditoria-seguranca deve referenciar /planejar-auditoria');

    const ux = readFileSync(join(dirSkills, 'auditoria-ux-analytics', 'SKILL.md'), 'utf8');
    assert.match(ux, /CONGELAMENTO/i, 'auditoria-ux-analytics deve declarar congelamento explícito durante a auditoria');
    assert.match(
      ux,
      /docs\/relatorios\/auditoria-ux\/<AAAA-MM-DD>\/00-resumo-executivo\.md/,
      'auditoria-ux-analytics deve persistir em docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md'
    );
    assert.match(ux, /\/planejar-auditoria/, 'auditoria-ux-analytics deve referenciar /planejar-auditoria');
    assert.match(ux, /Via 1\.5/, 'auditoria-ux-analytics deve cobrir roteamento proporcional incluindo Via 1.5');

    const planejar = readFileSync(join(dirSkills, 'planejar-auditoria', 'SKILL.md'), 'utf8');
    for (const pasta of [
      'docs/relatorios/vistoria-ui/',
      'auditoria-produto/',
      'auditoria-seguranca/',
      'auditoria-ux/',
      '00-resumo-executivo.md',
    ]) {
      assert.ok(planejar.includes(pasta), `planejar-auditoria deve referenciar '${pasta}'`);
    }

    const agents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(
      agents,
      /planejar-auditoria.*auditoria-seguranca.*auditoria-ux/i,
      'template/AGENTS.md deve citar auditoria-seguranca e auditoria-ux na linha de /planejar-auditoria'
    );
    assert.ok(agents.includes('/auditar-conhecimento'), 'template/AGENTS.md deve listar o alias /auditar-conhecimento');
  });

  test('2_mapa_completo_guia_infraestrutura_scripts_e_relatorios', () => {
    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    const obrigatoriosNoMapa = [
      'README.md',
      'lefthook.yml',
      '.github/workflows/ci.yml',
      '.github/pull_request_template.md',
      '.env.example',
      '.gitattributes',
      '.gitignore',
      'scripts/verificar-governanca.mjs',
      'scripts/validar-commit-msg.mjs',
      'scripts/hook-agente.mjs',
      'scripts/gerar-prompt-ui.mjs',
      'docs/relatorios/auditoria-seguranca/',
      'docs/relatorios/auditoria-ux/',
    ];
    for (const item of obrigatoriosNoMapa) {
      assert.ok(guia.includes(item), `Mapa (§4) de guia-skills-e-documentos.md deve documentar '${item}'`);
    }
  });

  test('3_paridade_aliases_barra_entre_template_AGENTS_e_guia', () => {
    const agents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');

    const inicioTabela = agents.indexOf('### Comandos de Atalho Rápidos');
    const fimTabela = agents.indexOf('<!-- governanca:fim -->');
    assert.ok(inicioTabela !== -1 && fimTabela > inicioTabela, 'Tabela de comandos deve existir em template/AGENTS.md');

    const tabela = agents.slice(inicioTabela, fimTabela);
    const comandos = new Set();
    for (const linha of tabela.split('\n')) {
      if (!linha.startsWith('| `/')) continue;
      const primeiraColuna = linha.split('|')[1] || '';
      for (const m of primeiraColuna.matchAll(/`(\/[a-z0-9-]+)`/g)) {
        comandos.add(m[1]);
      }
    }

    assert.ok(comandos.size >= 20, `Esperava ao menos 20 comandos na tabela de AGENTS.md (encontrados: ${comandos.size})`);
    for (const cmd of comandos) {
      assert.ok(
        guia.includes(`\`${cmd}\``),
        `Paridade de aliases quebrada: comando '${cmd}' está em template/AGENTS.md mas ausente em template/docs/guia-skills-e-documentos.md`
      );
    }
  });

  test('4_contagens_vivas_coerentes_skills_decisoes_e_semver_4_27_0', () => {
    const totalSkillsDisco = readdirSync(dirSkills, { withFileTypes: true }).filter((e) => e.isDirectory()).length;
    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(
      guia.includes(`Catálogo Completo das ${totalSkillsDisco} Skills`),
      `guia-skills-e-documentos.md deve refletir exatamente ${totalSkillsDisco} skills`
    );

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.ok(
      readme.includes(`${totalSkillsDisco} skills`),
      `README.md deve refletir exatamente ${totalSkillsDisco} skills`
    );

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    const ids = [...decisoes.matchAll(/^\|\s*D(\d+)\s*\|/gm)].map((m) => Number(m[1]));
    const maiorD = Math.max(...ids);
    assert.ok(maiorD >= 69, `00_INDICE_E_DECISOES.md deve registrar pelo menos até D69 (atual: D${maiorD})`);
    assert.ok(
      decisoes.includes(`\`D1\` a \`D${maiorD}\``),
      `Seção 3 de 00_INDICE_E_DECISOES.md deve refletir 'D1' a 'D${maiorD}'`
    );

    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(2[7-9]|[3-9]\d)\.\d+$/, 'package.json deve estar em 4.27.0+');
    assert.ok(existsSync(join(dirSkills, 'inicializar-stack', 'references', 'catalogo-stacks.md')));
  });

  test('5_fechamento_brechas_auditorias_web_triagem_resiliencia_e_telemetria', () => {
    const skillsComPesquisaWeb = [
      join(raiz, '.agents', 'skills', 'auditar-governanca', 'SKILL.md'),
      join(dirSkills, 'explorar-produto', 'SKILL.md'),
      join(dirSkills, 'auditoria-produto', 'SKILL.md'),
      join(dirSkills, 'revisar-conhecimento', 'SKILL.md'),
    ];
    for (const arq of skillsComPesquisaWeb) {
      const texto = readFileSync(arq, 'utf8');
      assert.match(
        texto,
        /sem acesso.*(?:rede|web|internet)/i,
        `${arq} deve instruir fallback de pesquisa web pelo agente principal quando o subagente read-only não tiver rede`
      );
    }

    const planejar = readFileSync(join(dirSkills, 'planejar-auditoria', 'SKILL.md'), 'utf8');
    assert.ok(
      planejar.includes('docs/relatorios/decisoes-triagem.md'),
      'planejar-auditoria deve ler e atualizar docs/relatorios/decisoes-triagem.md'
    );

    const auditoriasConsumidoras = [
      join(dirSkills, 'auditoria-produto', 'SKILL.md'),
      join(dirSkills, 'auditoria-seguranca', 'SKILL.md'),
      join(dirSkills, 'auditoria-ux-analytics', 'SKILL.md'),
      join(dirSkills, 'vistoria-ui', 'SKILL.md'),
    ];
    for (const arq of auditoriasConsumidoras) {
      const texto = readFileSync(arq, 'utf8');
      assert.ok(
        texto.includes('decisoes-triagem.md'),
        `${arq} deve consultar docs/relatorios/decisoes-triagem.md para não ressuscitar falsos positivos já julgados`
      );
    }

    const seguranca = readFileSync(join(dirSkills, 'auditoria-seguranca', 'SKILL.md'), 'utf8');
    assert.ok(seguranca.includes('#29'), 'auditoria-seguranca deve incluir controle #29 de Resiliência & Performance de Borda');
    assert.match(seguranca, /N\+1/i, 'auditoria-seguranca deve cobrir queries N+1');
    assert.match(seguranca, /timeout/i, 'auditoria-seguranca deve cobrir timeout em chamadas externas');
    assert.doesNotMatch(seguranca, /27\+/, 'auditoria-seguranca deve atualizar a contagem obsoleta 27+ para 29 controles');

    const roteiroForense = readFileSync(
      join(dirSkills, 'revisar-fatia', 'references', 'roteiro-inspetor-forense.md'),
      'utf8'
    );
    assert.match(roteiroForense, /N\+1/i, 'roteiro-inspetor-forense.md deve verificar N+1');
    assert.match(roteiroForense, /pagina[çc][ãa]o/i, 'roteiro-inspetor-forense.md deve verificar paginação/limite');
    assert.match(roteiroForense, /timeout/i, 'roteiro-inspetor-forense.md deve verificar timeout em integrações externas');

    const auditarGov = readFileSync(join(raiz, '.agents', 'skills', 'auditar-governanca', 'SKILL.md'), 'utf8');
    assert.match(auditarGov, /v[áa]lvulas.*justificado/i, 'auditar-governanca deve medir frequência de válvulas de escape');
    assert.match(auditarGov, /npm test/i, 'auditar-governanca deve observar tempo/saúde da suíte npm test');
  });

  test('6_auditar_reuso_consolidacao_logica_codigo_morto_e_esteira_relatorios', () => {
    const reuso = readFileSync(join(dirSkills, 'reuso-e-modularizacao', 'SKILL.md'), 'utf8');
    assert.match(reuso, /componente mais (?:completo|robusto|maduro)/i, 'reuso-e-modularizacao deve orientar convergência para o componente mais robusto');
    assert.match(reuso, /l[óo]gica.*(?:hooks|servi[çc]os|helpers)/i, 'reuso-e-modularizacao deve auditar duplicação de lógica, hooks, serviços e helpers');
    assert.match(reuso, /c[óo]digo morto|[óo]rf[ãa]o/i, 'reuso-e-modularizacao deve identificar código morto/órfão para redução líquida de linhas');
    assert.match(reuso, /subagente.*read-only/i, 'reuso-e-modularizacao deve delegar varredura pesada a subagente read-only');
    assert.ok(reuso.includes('decisoes-triagem.md'), 'reuso-e-modularizacao deve consultar docs/relatorios/decisoes-triagem.md');
    assert.match(
      reuso,
      /docs\/relatorios\/auditoria-reuso\/<AAAA-MM-DD>\/00-resumo-executivo\.md/,
      'reuso-e-modularizacao deve persistir relatório em docs/relatorios/auditoria-reuso/<AAAA-MM-DD>/00-resumo-executivo.md'
    );
    assert.ok(reuso.includes('/planejar-auditoria'), 'reuso-e-modularizacao deve apontar para /planejar-auditoria');

    const planejar = readFileSync(join(dirSkills, 'planejar-auditoria', 'SKILL.md'), 'utf8');
    assert.ok(planejar.includes('auditoria-reuso/'), 'planejar-auditoria deve ingerir docs/relatorios/auditoria-reuso/');

    const agents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(agents.includes('auditoria-reuso/'), 'template/AGENTS.md deve incluir auditoria-reuso/ na linha de /planejar-auditoria');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('docs/relatorios/auditoria-reuso/'), 'guia-skills-e-documentos.md deve documentar docs/relatorios/auditoria-reuso/');
  });
});
