/**
 * ==============================================================================
 * Executor Compacto de Testes e OpenSpec — executar-compacto.mjs
 * ==============================================================================
 * Reduz o consumo de tokens em execuções bem-sucedidas sem perder nenhum byte
 * de diagnóstico em falhas:
 * - `node template/scripts/executar-compacto.mjs testes [arquivos...]`
 * - `node template/scripts/executar-compacto.mjs openspec`
 * Zero dependências externas: Node.js ESM puro.
 * ==============================================================================
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function listarArquivosTeste(cwd = process.cwd()) {
  const dirTests = join(cwd, 'tests');
  if (!existsSync(dirTests)) return [];
  return readdirSync(dirTests)
    .filter((nome) => nome.endsWith('.test.mjs'))
    .sort()
    .map((nome) => join('tests', nome));
}

function extrairResumoTestes(saida = '', duracaoMs = 0) {
  const limpo = String(saida || '');
  const pegar = (chave) => {
    const m = limpo.match(new RegExp(`(?:^|\\n)[^\\d\\n]*\\b${chave}\\s+(\\d+)`, 'm'));
    return m ? Number.parseInt(m[1], 10) : null;
  };
  const pass = pegar('pass') ?? 0;
  const fail = pegar('fail') ?? 0;
  const suites = pegar('suites');
  const mDur = limpo.match(/duration_ms\s+([\d.]+)/);
  const seg = mDur ? (Number.parseFloat(mDur[1]) / 1000).toFixed(1) : (duracaoMs / 1000).toFixed(1);
  const infoSuites = suites !== null ? `, ${suites} suites` : '';
  return `Testes OK: ${pass} pass, ${fail} fail${infoSuites} (${seg}s)`;
}

export function formatarResumoOpenSpec(relatorio = {}) {
  const totals = relatorio?.summary?.totals || {};
  const byType = relatorio?.summary?.byType || {};
  const passed = totals.passed ?? 0;
  const failed = totals.failed ?? 0;
  const changes = byType?.change?.items ?? 0;
  const specs = byType?.spec?.items ?? 0;

  if (failed === 0) {
    return {
      ok: true,
      texto: `OpenSpec OK: ${passed} passed, 0 failed (${changes} changes, ${specs} specs)`,
    };
  }

  const falhos = (relatorio.items || []).filter((it) => !it.valid);
  const linhas = [`OpenSpec FALHOU: ${failed} failed, ${passed} passed`];
  for (const item of falhos) {
    linhas.push(`- ${item.type || 'item'}/${item.id}:`);
    for (const issue of item.issues || []) {
      const nivel = issue.level || 'ERROR';
      if (nivel === 'WARNING') continue;
      const local = issue.path ? ` (${issue.path})` : '';
      linhas.push(`  [${nivel}]${local} ${issue.message}`);
    }
  }
  return { ok: false, texto: linhas.join('\n') };
}

function executarTestesCompacto(args) {
  const alvos = args.length > 0 ? args : listarArquivosTeste(process.cwd());
  if (alvos.length === 0) {
    console.log('Testes OK: 0 arquivos encontrados em tests/');
    return 0;
  }

  const inicio = Date.now();
  const envLimpo = { ...process.env };
  delete envLimpo.NODE_TEST_CONTEXT;
  const res = spawnSync(
    process.execPath,
    ['--test', '--test-reporter=spec', ...alvos],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: envLimpo }
  );
  const stdout = res.stdout || '';
  const stderr = res.stderr || '';
  const status = res.status ?? 1;

  if (status === 0) {
    console.log(extrairResumoTestes(`${stdout}\n${stderr}`, Date.now() - inicio));
    return 0;
  }

  if (stdout) process.stdout.write(stdout);
  if (stderr) process.stderr.write(stderr);
  return status;
}

function executarOpenSpecCompacto() {
  const cmdNpx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const res = spawnSync(
    cmdNpx,
    ['--yes', '@fission-ai/openspec', 'validate', '--all', '--no-interactive', '--json', '--report', 'findings'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32' }
  );
  const stdout = (res.stdout || '').trim();
  const stderr = (res.stderr || '').trim();

  try {
    const idxJson = stdout.indexOf('{');
    if (idxJson >= 0) {
      const parsed = JSON.parse(stdout.slice(idxJson));
      const resumo = formatarResumoOpenSpec(parsed);
      if (resumo.ok && (res.status ?? 0) === 0) {
        console.log(resumo.texto);
        return 0;
      }
      console.error(resumo.texto);
      return res.status && res.status !== 0 ? res.status : 1;
    }
  } catch {
    // Fallback bruto caso o CLI não retorne JSON válido
  }

  if (stdout) process.stdout.write(`${stdout}\n`);
  if (stderr) process.stderr.write(`${stderr}\n`);
  return res.status ?? 1;
}

const ehPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (ehPrincipal) {
  const [modo, ...resto] = process.argv.slice(2);
  if (modo === 'testes') {
    process.exit(executarTestesCompacto(resto));
  } else if (modo === 'openspec') {
    process.exit(executarOpenSpecCompacto());
  } else {
    console.error('Uso: node template/scripts/executar-compacto.mjs <testes|openspec> [arquivos...]');
    process.exit(1);
  }
}
