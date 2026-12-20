import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const scriptCompacto = join(process.cwd(), 'template', 'scripts', 'executar-compacto.mjs');

describe('Executor Compacto de Testes e OpenSpec (economia de tokens)', () => {
  test('1_modo_testes_verde_omite_ruido_e_imprime_resumo_unico', () => {
    const dir = mkdtempSync(join(tmpdir(), 'compacto-ok-'));
    try {
      const arqTeste = join(dir, 'barulhento.test.mjs');
      writeFileSync(
        arqTeste,
        [
          "import test from 'node:test';",
          "import assert from 'node:assert/strict';",
          "test('sucesso com muito ruido', () => {",
          "  console.log('RUIDO_STDOUT_' + 'X'.repeat(5000));",
          "  console.error('[GOVERNANÇA] RUIDO_STDERR_' + 'Y'.repeat(5000));",
          '  assert.equal(1 + 1, 2);',
          '});',
        ].join('\n'),
        'utf8'
      );

      const out = execFileSync(process.execPath, [scriptCompacto, 'testes', arqTeste], {
        encoding: 'utf8',
      });
      assert.match(out, /Testes OK: 1 pass, 0 fail/);
      assert.ok(!out.includes('RUIDO_STDOUT_'), 'Não deve vazar stdout ruidoso quando tudo passa');
      assert.ok(!out.includes('RUIDO_STDERR_'), 'Não deve vazar stderr ruidoso quando tudo passa');
      assert.ok(out.length < 250, `Saída verde deve ser compacta (< 250 chars), veio ${out.length}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('2_modo_testes_falha_exibe_saida_completa_sem_esconder_erro', () => {
    const dir = mkdtempSync(join(tmpdir(), 'compacto-fail-'));
    try {
      const arqTeste = join(dir, 'falha.test.mjs');
      writeFileSync(
        arqTeste,
        [
          "import test from 'node:test';",
          "import assert from 'node:assert/strict';",
          "test('falha real', () => {",
          "  console.error('PISTA_DE_ERRO_VISIVEL');",
          '  assert.equal(1, 2, "valores divergem");',
          '});',
        ].join('\n'),
        'utf8'
      );

      let status = 0;
      let saida = '';
      try {
        execFileSync(process.execPath, [scriptCompacto, 'testes', arqTeste], {
          encoding: 'utf8',
          stdio: 'pipe',
        });
      } catch (err) {
        status = err.status ?? 1;
        saida = (err.stdout || '') + (err.stderr || '');
      }
      assert.notEqual(status, 0, 'Deve propagar código de saída diferente de zero');
      assert.match(saida, /PISTA_DE_ERRO_VISIVEL/, 'Deve preservar stderr em caso de falha');
      assert.match(saida, /valores divergem/, 'Deve preservar asserção em caso de falha');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('3_formatarResumoOpenSpec_filtra_warnings_no_verde_e_isola_falhas', async () => {
    const { formatarResumoOpenSpec } = await import('../template/scripts/executar-compacto.mjs');

    const okComWarnings = formatarResumoOpenSpec({
      summary: {
        totals: { items: 45, passed: 45, failed: 0 },
        byType: { change: { items: 1 }, spec: { items: 44 } },
      },
      items: [
        {
          id: 'spec-antiga',
          type: 'spec',
          valid: true,
          issues: [{ level: 'WARNING', message: 'Purpose section is still a placeholder' }],
        },
      ],
    });
    assert.equal(okComWarnings.ok, true);
    assert.match(okComWarnings.texto, /OpenSpec OK: 45 passed, 0 failed/);
    assert.ok(!okComWarnings.texto.includes('placeholder'), 'Warnings antigos não devem poluir quando 0 falhas');

    const comFalha = formatarResumoOpenSpec({
      summary: {
        totals: { items: 2, passed: 1, failed: 1 },
        byType: { change: { items: 1 }, spec: { items: 1 } },
      },
      items: [
        {
          id: 'spec-ok',
          type: 'spec',
          valid: true,
          issues: [{ level: 'WARNING', message: 'Aviso ignorado' }],
        },
        {
          id: 'fatia-quebrada',
          type: 'change',
          valid: false,
          issues: [{ level: 'ERROR', path: 'proposal.md', message: 'Seção obrigatória ausente' }],
        },
      ],
    });
    assert.equal(comFalha.ok, false);
    assert.match(comFalha.texto, /fatia-quebrada/);
    assert.match(comFalha.texto, /Seção obrigatória ausente/);
    assert.ok(!comFalha.texto.includes('Aviso ignorado'), 'Não deve misturar warnings de itens válidos na falha');
  });
});
