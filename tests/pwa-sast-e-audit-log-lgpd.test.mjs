import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execSync } from 'node:child_process';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const caminhoSensorSast = join(dirTemplate, 'scripts', 'lib', 'sensor-sast-leve.mjs');

function criarRepoStaged(arquivos) {
  const dir = mkdtempSync(join(tmpdir(), 'sast-leve-'));
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "t@exemplo.com"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "Teste"', { cwd: dir, stdio: 'ignore' });
  for (const [rel, conteudo] of Object.entries(arquivos)) {
    const abs = join(dir, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, conteudo, 'utf8');
  }
  execSync('git add .', { cwd: dir, stdio: 'ignore' });
  return dir;
}

describe('Fatia 53: Service Worker Opcional, SAST em Duas Camadas e Audit Log/LGPD (v4.39.0 / D81)', () => {
  test('1_service_worker_opcional_no_pwa_em_web_ui_e_catalogo', () => {
    const webRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'web-ui-pwa.md.jinja'), 'utf8');
    assert.ok(webRule.includes('manifest.json'), 'web-ui-pwa deve manter manifest.json obrigatório');
    assert.match(webRule, /service worker.*(?:opcional|sob demanda)/i, 'web-ui-pwa deve marcar service worker como opcional/sob demanda');

    const catalogo = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogo, /service worker.*(?:opcional|sob demanda)/i, 'catalogo-stacks.md deve marcar service worker como opcional/sob demanda');
  });

  test('2_sensor_sast_leve_bloqueia_padroes_inseguros_aceita_valvula_e_ignora_testes', async () => {
    assert.ok(existsSync(caminhoSensorSast), 'template/scripts/lib/sensor-sast-leve.mjs deve existir');
    const mod = await import(`file:///${caminhoSensorSast.replace(/\\/g, '/')}`);

    const dirBloqueio = criarRepoStaged({
      'src/render.tsx': 'export function Box({ html }) { return <div dangerouslySetInnerHTML={{ __html: html }} />; }\n',
      'src/calc.ts': 'export const run = (x: string) => eval(x);\n',
      'tests/seguro.test.ts': 'const fn = new Function("return 1"); eval("1+1");\n',
      'scripts/helper.mjs': 'eval("1+1");\n',
      'src/types.d.ts': 'declare const dangerouslySetInnerHTML: any;\n',
    });
    try {
      const res = mod.verificarSastLeve(dirBloqueio, [
        'src/render.tsx',
        'src/calc.ts',
        'tests/seguro.test.ts',
        'scripts/helper.mjs',
        'src/types.d.ts',
      ]);
      assert.equal(res.erros.length, 2, `Esperado exatamente 2 erros (render.tsx e calc.ts), obtido: ${res.erros.length}`);
      assert.ok(res.erros.some((e) => e.includes('src/render.tsx') && e.includes('dangerouslySetInnerHTML')));
      assert.ok(res.erros.some((e) => e.includes('src/calc.ts') && e.includes('eval(')));
    } finally {
      rmSync(dirBloqueio, { recursive: true, force: true });
    }

    const dirValvula = criarRepoStaged({
      'src/rich.tsx': '// governanca:sast-justificado: HTML sanitizado rigorosamente via DOMPurify antes do render\nexport const Rich = ({ h }) => <div dangerouslySetInnerHTML={{ __html: h }} />;\n',
    });
    try {
      const res = mod.verificarSastLeve(dirValvula, ['src/rich.tsx']);
      assert.equal(res.erros.length, 0, 'Com válvula formal >= 15 chars não deve bloquear');
      assert.equal(res.valvulas.length, 1, 'Deve registrar a válvula formal em valvulas');
      assert.equal(res.valvulas[0].tipo, 'governanca:sast-justificado');
    } finally {
      rmSync(dirValvula, { recursive: true, force: true });
    }
  });

  test('3_integracao_motor_ci_semgrep_lefthook_e_arquitetura', () => {
    const verificador = readFileSync(join(dirTemplate, 'scripts', 'verificar-governanca.mjs'), 'utf8');
    assert.ok(verificador.includes('sensor-sast-leve.mjs'), 'verificar-governanca.mjs deve importar sensor-sast-leve.mjs');
    assert.ok(verificador.includes('verificarSastLeve'), 'verificar-governanca.mjs deve chamar verificarSastLeve');

    const ciConsumidor = readFileSync(join(dirTemplate, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.match(ciConsumidor, /^\s{2}sast:/m, 'template/.github/workflows/ci.yml deve definir job paralelo sast');
    assert.ok(ciConsumidor.includes('semgrep'), 'job sast deve executar Semgrep');
    assert.ok(ciConsumidor.includes('p/owasp-top-ten'), 'job sast deve usar ruleset p/owasp-top-ten');

    assert.ok(readFileSync(join(raiz, 'lefthook.yml'), 'utf8').includes('sensor-sast-leve.mjs'), 'lefthook.yml deve checar sintaxe de sensor-sast-leve.mjs');
    assert.ok(readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8').includes('sensor-sast-leve.mjs'), 'ci.yml da matriz deve checar sintaxe de sensor-sast-leve.mjs');
    assert.ok(readFileSync(join(raiz, 'docs', 'arquitetura.md'), 'utf8').includes('template/scripts/lib/sensor-sast-leve.mjs'), 'docs/arquitetura.md §5 deve listar sensor-sast-leve.mjs');
  });

  test('4_audit_log_e_lgpd_presentes_com_constituicao_enxuta', () => {
    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /audit log|trilha de auditoria/i, 'constitution.md Artigo 7.6 deve contemplar trilha de auditoria');
    assert.match(constituicao, /LGPD/i, 'constitution.md Artigo 7.6 deve contemplar LGPD');
    assert.ok(constituicao.split('\n').length <= 145, 'constitution.md deve permanecer <= 145 linhas');

    const backendRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'backend-seguranca-dados.md.jinja'), 'utf8');
    assert.match(backendRule, /Trilha de Auditoria/i, 'backend-seguranca-dados deve conter seção de Trilha de Auditoria & LGPD');
    assert.match(backendRule, /LGPD/i, 'backend-seguranca-dados deve detalhar exclusão/anonimização LGPD');

    const initSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'SKILL.md'), 'utf8');
    assert.match(initSkill, /Trilha de Auditoria|Audit Log/i, 'inicializar-stack Gate 0 deve incluir Audit Log/LGPD nos Invariantes Globais');

    const secSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'auditoria-seguranca', 'SKILL.md'), 'utf8');
    assert.ok(secSkill.includes('#28'), 'auditoria-seguranca deve incluir controle #28 de Audit Log e LGPD');
  });

  test('5_sincronia_semver_4_39_0_e_d81', () => {
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(39|[4-9]\d)\.\d+$/, 'package.json deve estar em 4.39.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D81\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D81');
    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /## \[4\.39\.0\]/, 'CHANGELOG.md deve conter seção ## [4.39.0]');
  });

  test('6_trilha_generica_consultavel_antes_depois_anti_audit_rot', () => {
    const backendRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'backend-seguranca-dados.md.jinja'), 'utf8');
    assert.match(backendRule, /antes.*depois/i, 'backend-seguranca-dados §10 deve definir diff estruturado antes/depois');
    assert.match(backendRule, /mesma transa[çc][ãa]o ACID/i, 'backend-seguranca-dados §10 deve gravar na mesma transação ACID');
    assert.match(backendRule, /denylist/i, 'backend-seguranca-dados §10 deve exigir denylist central de chaves sensíveis em vez de sanitização hardcoded por entidade');
    assert.match(backendRule, /entidade.*entidadeId.*criadoEm/i, 'backend-seguranca-dados §10 deve exigir índice consultável (entidade, entidadeId, criadoEm)');
    assert.match(backendRule, /cabe[çc]alhos gerais/i, 'backend-seguranca-dados §10 deve padronizar exibição genérica com cabeçalhos gerais sem frases hardcoded');

    const initSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'SKILL.md'), 'utf8');
    assert.match(initSkill, /hist[óo]rico consult[áa]vel|antes.*depois/i, 'inicializar-stack Gate 0 deve contemplar histórico consultável de alterações');
  });

  test('7_painel_super_adm_separacao_plataforma_tenant_e_bootstrap_seguro', () => {
    const backendRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'backend-seguranca-dados.md.jinja'), 'utf8');
    assert.match(backendRule, /## 11\..*Super ADM/i, 'backend-seguranca-dados deve conter seção §11 sobre Painel Geral Super ADM');
    assert.match(backendRule, /SUPER_ADMIN/i, 'backend-seguranca-dados §11 deve separar explicitamente o papel SUPER_ADMIN do ADMIN de tenant');
    assert.match(backendRule, /seed|CLI|env/i, 'backend-seguranca-dados §11 deve exigir bootstrap seguro via seed/CLI/env');
    assert.match(backendRule, /impersonation/i, 'backend-seguranca-dados §11 deve impor banner visível e audit log em impersonation');
    assert.match(backendRule, /tamanhoBytes/i, 'backend-seguranca-dados §11 deve orientar soma de tamanhoBytes no storage');
    assert.match(backendRule, /agregad[ao]|UPSERT/i, 'backend-seguranca-dados §11 deve orientar tabela agregada por período em vez de 1 linha por request HTTP');

    const initSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'SKILL.md'), 'utf8');
    assert.match(initSkill, /SUPER_ADMIN|Painel Super ADM/i, 'inicializar-stack Gate 0 deve prever decisão de Painel Super ADM nos Invariantes Globais');
  });

  test('8_escopo_globs_ponte_ui_auditoria_e_coerencia_documental', () => {
    const webRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'web-ui-pwa.md.jinja'), 'utf8');
    assert.match(webRule, /Campo\s*\|\s*Antes\s*\|\s*Depois/i, 'web-ui-pwa §9 deve prever exceção para tabela técnica Campo | Antes | Depois em telas administrativas de auditoria');
    assert.match(webRule, /impersonation|sess[ãa]o assistida/i, 'web-ui-pwa §9 deve orientar banner fixo visível para sessão assistida (impersonation)');

    const backendRule = readFileSync(join(dirTemplate, '.agents', 'rules', 'backend-seguranca-dados.md.jinja'), 'utf8');
    for (const pasta of ['**/services/**', '**/repositories/**', '**/actions/**', '**/middlewares/**', '**/workers/**', '**/jobs/**']) {
      assert.ok(backendRule.includes(pasta), `backend-seguranca-dados globs deve incluir ${pasta}`);
    }

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.ok(!constituicao.includes('e puxada da próxima fatia'), 'constitution.md Gate 2 não deve mais exigir puxada automática da próxima fatia');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(!templateAgents.includes('27+ controles'), 'template/AGENTS.md deve atualizar 27+ para 29 controles');
    assert.ok(templateAgents.includes('29 controles'), 'template/AGENTS.md deve citar 29 controles');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(!guia.includes('27+ controles'), 'guia-skills-e-documentos.md deve atualizar 27+ para 29 controles');
    assert.ok(guia.includes('29 controles'), 'guia-skills-e-documentos.md deve citar 29 controles');
    assert.ok(guia.includes('/preferencia'), 'guia-skills-e-documentos.md deve listar /preferencia na Cola Rápida');
    assert.ok(guia.includes('decisoes-triagem.md'), 'guia-skills-e-documentos.md deve listar docs/relatorios/decisoes-triagem.md');
    assert.ok(guia.includes('varrer-segredos.mjs'), 'guia-skills-e-documentos.md deve listar scripts/varrer-segredos.mjs');

    const catalogo = readFileSync(join(dirTemplate, 'docs', 'catalogo-reuso.md'), 'utf8');
    assert.ok(catalogo.includes('150ms, 260ms, 480ms'), 'catalogo-reuso.md deve alinhar durações canônicas 150ms, 260ms, 480ms');
  });
});
