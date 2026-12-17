import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as sensoresCodigo from '../template/scripts/lib/sensores-codigo.mjs';
import { validarMutacaoConteudoArquivo } from '../template/scripts/lib/hook-guards.mjs';
import { coletarAvisosMaturidade } from '../template/scripts/lib/sensores-maturidade.mjs';

const raiz = process.cwd();

function ler(caminhoRelativo) {
  return readFileSync(join(raiz, caminhoRelativo), 'utf8');
}

function comDiretorioTemp(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'gov-fatia-48-'));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('Fatia 48: Sensores Anti-Skip, Anti-@ts-ignore, Maturidade e Pós-Update (v4.34.0 / D76)', () => {
  test('verificarIntegridadeDeTestes e hook-guards devem bloquear marcadores de desativação de teste (JS/TS e Python)', () => {
    const sk = 'skip';
    const casosBloqueados = [
      ['tests/exemplo.test.ts', `it.${sk}('desativado', () => { expect(1).toBe(1); });`],
      ['tests/exemplo.test.ts', `test.${sk}('desativado', () => { assert.equal(1, 1); });`],
      ['tests/exemplo.test.ts', `describe.${sk}('bloco', () => { expect(1).toBe(1); });`],
      ['tests/exemplo.test.ts', `${'x'}it('desativado', () => { expect(1).toBe(1); });`],
      ['tests/exemplo.test.ts', `${'x'}describe('bloco', () => { expect(1).toBe(1); });`],
      ['tests/exemplo.test.mjs', `test('desativado', { ${sk}: true }, () => { assert.ok(true); });`],
      ['tests/test_api.py', `@pytest.mark.${sk}(reason="depois")\ndef test_ok():\n    assert True\n`],
    ];

    for (const [arq, conteudo] of casosBloqueados) {
      comDiretorioTemp((dir) => {
        mkdirSync(join(dir, 'tests'), { recursive: true });
        writeFileSync(join(dir, arq), conteudo, 'utf8');
        const { erros } = sensoresCodigo.verificarIntegridadeDeTestes(dir, [arq], false);
        assert.ok(erros.length > 0, `verificarIntegridadeDeTestes deveria bloquear ${arq} com: ${conteudo}`);
      });

      const msgHook = validarMutacaoConteudoArquivo(arq, conteudo);
      assert.ok(msgHook, `hook-guards deveria bloquear em tempo real ${arq} com: ${conteudo}`);
    }
  });

  test('verificarSupressaoTipagem e hook-guards devem bloquear @ts-nocheck/@ts-ignore em produção e liberar @ts-expect-error, testes e .d.ts', () => {
    assert.equal(
      typeof sensoresCodigo.verificarSupressaoTipagem,
      'function',
      'sensores-codigo.mjs deve exportar verificarSupressaoTipagem'
    );

    comDiretorioTemp((dir) => {
      mkdirSync(join(dir, 'src'), { recursive: true });
      mkdirSync(join(dir, 'tests'), { recursive: true });

      writeFileSync(join(dir, 'src/a.ts'), '// @ts-nocheck\nexport const x = 1;\n', 'utf8');
      writeFileSync(join(dir, 'src/b.tsx'), '/* @ts-ignore */\nexport const y = 2;\n', 'utf8');
      writeFileSync(join(dir, 'src/ok.ts'), '// @ts-expect-error erro esperado documentado\nexport const z = 3;\n', 'utf8');
      writeFileSync(join(dir, 'src/tipos.d.ts'), '// @ts-nocheck\ndeclare const T: number;\n', 'utf8');
      writeFileSync(join(dir, 'tests/a.test.ts'), '// @ts-ignore\nexpect(1).toBe(1);\n', 'utf8');

      const { erros } = sensoresCodigo.verificarSupressaoTipagem(
        dir,
        ['src/a.ts', 'src/b.tsx', 'src/ok.ts', 'src/tipos.d.ts', 'tests/a.test.ts'],
        false
      );
      assert.equal(erros.length, 2, `deve bloquear apenas src/a.ts e src/b.tsx (recebido: ${erros.length})`);
    });

    assert.ok(validarMutacaoConteudoArquivo('src/servico.ts', '// @ts-ignore\nconst a = 1;'));
    assert.ok(validarMutacaoConteudoArquivo('src/servico.ts', '// @ts-nocheck\nconst a = 1;'));
    assert.equal(validarMutacaoConteudoArquivo('src/servico.ts', '// @ts-expect-error ok\nconst a = 1;'), null);
    assert.equal(validarMutacaoConteudoArquivo('src/tipos.d.ts', '// @ts-nocheck\ndeclare const a: number;'), null);
    assert.equal(validarMutacaoConteudoArquivo('tests/servico.test.ts', '// @ts-ignore\nexpect(1).toBe(1);'), null);
  });

  test('sensores-maturidade deve avisar sobre Runbook §6 com placeholders no deploy e silenciar quando preenchido ou sem deploy', () => {
    comDiretorioTemp((dir) => {
      mkdirSync(join(dir, 'docs'), { recursive: true });
      writeFileSync(
        join(dir, 'docs/runbook.md'),
        [
          '# Runbook',
          '## 1. Deploy e Publicação',
          '- Provedor: VPS Coolify',
          '## 6. Continuidade, Anti-Lock-In Operacional e Custos',
          '- **Backup e Restauração Testada:** *(Frequência, retenção, comando real de restauração)*',
          '- **Plano de Saída de Fornecedores:** *(Formato aberto de exportação)*',
        ].join('\n'),
        'utf8'
      );

      // Sem arquivo de deploy -> silencioso (zero peso em projeto pequeno/local)
      assert.equal(coletarAvisosMaturidade(dir, false).length, 0);

      // Com Dockerfile -> dispara aviso informativo
      writeFileSync(join(dir, 'Dockerfile'), 'FROM node:22-alpine\n', 'utf8');
      const avisosComDeploy = coletarAvisosMaturidade(dir, false);
      assert.ok(
        avisosComDeploy.some((a) => a.includes('docs/runbook.md')),
        'deve emitir [AVISO MATURIDADE] para docs/runbook.md §6 com placeholders quando há Dockerfile'
      );

      // Com Seção 6 preenchida -> silencioso novamente
      writeFileSync(
        join(dir, 'docs/runbook.md'),
        '# Runbook\n## 1. Deploy\n- VPS\n## 6. Continuidade\n- Restore testado em 2026-12-17 com pg_restore.\n',
        'utf8'
      );
      assert.equal(coletarAvisosMaturidade(dir, false).length, 0);
    });
  });

  test('sensores-maturidade deve avisar sobre skill externa em .agents/skills/ sem skills-lock.json e silenciar com lockfile ou só nativas', () => {
    comDiretorioTemp((dir) => {
      mkdirSync(join(dir, '.agents/skills/inicializar-stack'), { recursive: true });
      mkdirSync(join(dir, '.agents/skills/openspec-verify-change'), { recursive: true });

      // Apenas skills nativas e openspec-* -> silencioso
      assert.equal(coletarAvisosMaturidade(dir, false).length, 0);

      // Skill externa adicionada sem skills-lock.json -> dispara aviso informativo
      mkdirSync(join(dir, '.agents/skills/supabase-postgres-best-practices'), { recursive: true });
      const avisosSemLock = coletarAvisosMaturidade(dir, false);
      assert.ok(
        avisosSemLock.some((a) => a.includes('skills-lock.json')),
        'deve emitir [AVISO MATURIDADE] quando há skill externa sem skills-lock.json'
      );

      // Com skills-lock.json na raiz -> silencioso
      writeFileSync(join(dir, 'skills-lock.json'), '{"version":2,"skills":{}}\n', 'utf8');
      assert.equal(coletarAvisosMaturidade(dir, false).length, 0);
    });
  });

  test('atualizar-governanca/SKILL.md deve orientar checagem não-destrutiva de seções novas em arquivos _skip_if_exists', () => {
    const skill = ler('template/.agents/skills/atualizar-governanca/SKILL.md');
    assert.match(skill, /_skip_if_exists/, 'deve referenciar _skip_if_exists');
    assert.match(skill, /CHANGELOG/i, 'deve orientar consultar CHANGELOG para novidades em arquivos protegidos');
    assert.match(skill, /docs\/runbook\.md|docs\/arquitetura\.md|\.gitignore/, 'deve exemplificar arquivos protegidos');
    assert.match(skill, /N[ãa]o-Destrutiva|trechos novos/i, 'deve orientar adição não-destrutiva somente dos trechos novos');
  });

  test('scripts alterados devem respeitar teto anti-monólito <= 350 linhas úteis e sincronia SemVer v4.34.0 / D76', () => {
    for (const script of [
      'template/scripts/lib/sensores-codigo.mjs',
      'template/scripts/lib/hook-guards.mjs',
      'template/scripts/lib/sensores-maturidade.mjs',
      'template/scripts/verificar-governanca.mjs',
    ]) {
      const linhas = sensoresCodigo.contarLinhasUteisCodigo(ler(script), '.mjs');
      assert.ok(linhas <= 350, `${script} excedeu 350 linhas úteis (${linhas})`);
    }

    const pkg = JSON.parse(ler('package.json'));
    const [major, minor] = pkg.version.split('.').map(Number);
    assert.ok(major > 4 || (major === 4 && minor >= 34), `package.json deve estar >= 4.34.0 (atual: ${pkg.version})`);

    for (const arquivo of [
      'template/AGENTS.md',
      'template/constitution.md',
      'template/openspec/project.md.jinja',
      'template/.agents/skills/inicializar-stack/references/catalogo-stacks.md',
      'AGENTS.md',
      'README.md',
    ]) {
      assert.match(ler(arquivo), new RegExp(`v${pkg.version.replaceAll('.', '\\.')}`), `${arquivo} deve estar sincronizado com v${pkg.version}`);
    }

    assert.match(ler('00_INDICE_E_DECISOES.md'), /\|\s*D76\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D76');
    assert.match(ler('CHANGELOG.md'), /4\.34\.0/, 'CHANGELOG.md deve registrar 4.34.0');
  });
});
