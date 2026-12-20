import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, execSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function criarRepoComEnv() {
  const dir = mkdtempSync(join(tmpdir(), 'varrer-segredos-test-'));
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "teste@exemplo.com"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "Teste"', { cwd: dir, stdio: 'ignore' });

  mkdirSync(join(dir, 'src'), { recursive: true });
  mkdirSync(join(dir, 'tests'), { recursive: true });

  writeFileSync(
    join(dir, '.gitignore'),
    '.env\n.env.*\n!.env.example\n',
    'utf8'
  );
  writeFileSync(
    join(dir, '.env.example'),
    'PORT=3000\nAPP_URL=http://localhost:3000\nCHAVE_INTERNA=placeholder\n',
    'utf8'
  );
  writeFileSync(
    join(dir, 'CHANGELOG.md'),
    '# Changelog\n\n## [1.0.0]\n\n### Alterado\n- Ajuste inicial.\n',
    'utf8'
  );
  writeFileSync(
    join(dir, 'src', 'app.ts'),
    'export const porta = process.env.PORT;\nexport const url = process.env.APP_URL;\nexport const chave = process.env.CHAVE_INTERNA;\n',
    'utf8'
  );
  writeFileSync(
    join(dir, 'tests', 'app.test.ts'),
    'import assert from "node:assert/strict";\nassert.equal(1, 1);\n',
    'utf8'
  );

  execSync('git add .', { cwd: dir, stdio: 'ignore' });
  execSync('git commit -m "chore: base inicial"', { cwd: dir, stdio: 'ignore' });

  return dir;
}

describe('Scanner Cruzado de Segredos (.env x Repositório) e Hooks de Escrita', () => {
  test('1_coleta_segredos_env_filtra_triviais_e_detecta_vazamento_sem_expor_valor', async () => {
    const {
      coletarSegredosEnv,
      varrerVazamentosEnv,
    } = await import('../template/scripts/lib/varrer-segredos-env.mjs');

    const repo = criarRepoComEnv();
    try {
      const segredoReal = 'segredo_customizado_interno_987654321';
      writeFileSync(
        join(repo, '.env'),
        [
          '# Comentario',
          'PORT=3000',
          'APP_URL=http://localhost:3000',
          'DEBUG=true',
          'CURTA=abc',
          'PLACEHOLDER=changeme',
          `CHAVE_INTERNA="${segredoReal}"`,
        ].join('\n') + '\n',
        'utf8'
      );

      const segredos = coletarSegredosEnv(repo);
      assert.equal(segredos.length, 1, 'Deve ignorar porta, localhost, booleano, curto e placeholder');
      assert.equal(segredos[0].variavel, 'CHAVE_INTERNA');
      assert.equal(segredos[0].origemEnv, '.env');

      // Repositório limpo inicialmente
      const relLimpo = varrerVazamentosEnv(repo);
      assert.equal(relLimpo.limpo, true);
      assert.equal(relLimpo.vazamentos.length, 0);
      assert.equal(relLimpo.totalSegredosMonitorados, 1);

      // Injeta segredo literal no código rastreado
      writeFileSync(
        join(repo, 'src', 'app.ts'),
        `export const vazou = "${segredoReal}";\n`,
        'utf8'
      );

      const relSujo = varrerVazamentosEnv(repo);
      assert.equal(relSujo.limpo, false);
      assert.equal(relSujo.vazamentos.length, 1);
      assert.equal(relSujo.vazamentos[0].arquivo, 'src/app.ts');
      assert.equal(relSujo.vazamentos[0].linha, 1);
      assert.equal(relSujo.vazamentos[0].variavel, 'CHAVE_INTERNA');
      assert.ok(
        !JSON.stringify(relSujo).includes(segredoReal),
        'Relatório jamais pode conter o valor literal do segredo'
      );
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('2_verificar_governanca_bloqueia_commit_staged_com_segredo_do_env', () => {
    const repo = criarRepoComEnv();
    try {
      const segredoReal = 'token_proprietario_webhook_xyz987654';
      writeFileSync(join(repo, '.env'), `CHAVE_INTERNA=${segredoReal}\n`, 'utf8');
      writeFileSync(
        join(repo, 'src', 'app.ts'),
        `export const x = process.env.CHAVE_INTERNA || '${segredoReal}';\n`,
        'utf8'
      );
      execSync('git add src/app.ts CHANGELOG.md', { cwd: repo, stdio: 'ignore' });

      let falhou = false;
      let saidaErro = '';
      try {
        execFileSync(process.execPath, [join(dirTemplate, 'scripts', 'verificar-governanca.mjs'), '--staged'], {
          cwd: repo,
          encoding: 'utf8',
          env: { ...process.env, CI: 'false' },
        });
      } catch (err) {
        falhou = true;
        saidaErro = (err.stdout?.toString() || '') + (err.stderr?.toString() || '');
      }

      assert.equal(falhou, true, 'verificar-governanca deve bloquear commit com segredo do .env');
      assert.match(saidaErro, /CHAVE_INTERNA/);
      assert.match(saidaErro, /src\/app\.ts/);
      assert.ok(!saidaErro.includes(segredoReal), 'Saída de erro não pode imprimir o valor do segredo');
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('3_cli_varrer_segredos_e_endpoint_painel_funcionam_sem_expor_segredos', async () => {
    const repo = criarRepoComEnv();
    let proc = null;
    try {
      const segredoReal = 'jwt_secreto_exclusivo_1122334455';
      writeFileSync(join(repo, '.env'), `CHAVE_INTERNA=${segredoReal}\n`, 'utf8');

      // CLI limpo
      const outLimpo = execFileSync(
        process.execPath,
        [join(dirTemplate, 'scripts', 'varrer-segredos.mjs'), '--json', '--cwd', repo],
        { encoding: 'utf8' }
      );
      const parsedLimpo = JSON.parse(outLimpo);
      assert.equal(parsedLimpo.limpo, true);

      // Injeta segredo em arquivo rastreado
      writeFileSync(join(repo, 'src', 'app.ts'), `const k = "${segredoReal}";\n`, 'utf8');

      // CLI com vazamento deve sair com codigo 1
      let exitCli = 0;
      let stdoutCli = '';
      try {
        execFileSync(
          process.execPath,
          [join(dirTemplate, 'scripts', 'varrer-segredos.mjs'), '--json', '--cwd', repo],
          { encoding: 'utf8' }
        );
      } catch (err) {
        exitCli = err.status ?? 1;
        stdoutCli = err.stdout?.toString() || '';
      }
      assert.equal(exitCli, 1, 'CLI deve retornar código 1 quando detectar vazamento');
      const parsedSujo = JSON.parse(stdoutCli);
      assert.equal(parsedSujo.limpo, false);
      assert.equal(parsedSujo.vazamentos[0].variavel, 'CHAVE_INTERNA');
      assert.ok(!stdoutCli.includes(segredoReal));

      // Painel Vivo: botão na UI + POST /api/varrer-segredos
      proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', repo],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );

      const url = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Timeout aguardando servidor do painel')), 5000);
        let buffer = '';
        proc.stdout.on('data', (chunk) => {
          buffer += chunk.toString();
          const m = buffer.match(/http:\/\/127\.0\.0\.1:\d+/);
          if (m) {
            clearTimeout(timeout);
            resolve(m[0]);
          }
        });
        proc.stderr.on('data', (chunk) => { buffer += chunk.toString(); });
        proc.on('exit', (code) => {
          clearTimeout(timeout);
          reject(new Error(`Servidor encerrou (${code}): ${buffer}`));
        });
      });

      const html = await (await fetch(url)).text();
      assert.match(html, /id="btn-varrer-segredos"/, 'Painel deve exibir botão Varrer Segredos');
      assert.match(html, /\/api\/varrer-segredos/, 'Painel deve chamar POST /api/varrer-segredos');

      const resVarredura = await fetch(`${url}/api/varrer-segredos`, { method: 'POST' });
      assert.equal(resVarredura.status, 200);
      const dadosVarredura = await resVarredura.json();
      assert.equal(dadosVarredura.limpo, false);
      assert.equal(dadosVarredura.vazamentos[0].variavel, 'CHAVE_INTERNA');
      assert.ok(!JSON.stringify(dadosVarredura).includes(segredoReal));
    } finally {
      if (proc) {
        try { proc.kill(); } catch {}
      }
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('4_hooks_exigem_confirmacao_escrita_env_via_shell_e_claude_code', async () => {
    const { ehComandoEscritaEnv } = await import('../template/scripts/lib/hook-guards.mjs');
    assert.equal(ehComandoEscritaEnv('echo TOKEN=123 > .env'), true);
    assert.equal(ehComandoEscritaEnv('cat <<EOF >> .env.local'), true);
    assert.equal(ehComandoEscritaEnv('echo PORT=3000 > .env.example'), false);

    const hookScript = join(dirTemplate, 'scripts', 'hook-agente.mjs');
    const resShellEnv = execFileSync(process.execPath, [hookScript, 'pre-tool'], {
      input: JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: 'echo A=1 > .env' } } }),
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(resShellEnv).decision, 'force_ask');

    const resClaudeWrite = execFileSync(process.execPath, [hookScript, 'pre-tool-claude'], {
      input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: '.env', content: 'A=1\n' } }),
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(resClaudeWrite).hookSpecificOutput.permissionDecision, 'ask');
  });

  test('5_ignora_variaveis_publicas_e_varre_arquivos_untracked_no_modo_manual', async () => {
    const {
      coletarSegredosEnv,
      varrerVazamentosEnv,
    } = await import('../template/scripts/lib/varrer-segredos-env.mjs');

    const repo = criarRepoComEnv();
    try {
      const segredoReal = 'chave_privada_backend_99887766';
      writeFileSync(
        join(repo, '.env'),
        [
          'NEXT_PUBLIC_APP_URL=https://meusite.exemplo.com',
          'VITE_API_URL=https://api.exemplo.com',
          'PUBLIC_SITE_NAME="Meu App Bonito"',
          'NUXT_PUBLIC_REGION=sa-east-1',
          'EXPO_PUBLIC_ENV=homologacao',
          'ASTRO_PUBLIC_THEME=dark-mode',
          'REACT_APP_TITLE="Portal Cliente"',
          `SEGREDO_PRIVADO=${segredoReal}`,
        ].join('\n') + '\n',
        'utf8'
      );

      const segredos = coletarSegredosEnv(repo);
      assert.equal(segredos.length, 1, 'Deve ignorar prefixos públicos de frontend');
      assert.equal(segredos[0].variavel, 'SEGREDO_PRIVADO');

      // Arquivo novo ainda fora do git add (untracked, não ignorado)
      writeFileSync(
        join(repo, 'src', 'rascunho-untracked.ts'),
        `export const vazou = '${segredoReal}';\n`,
        'utf8'
      );

      const rel = varrerVazamentosEnv(repo);
      assert.equal(rel.limpo, false, 'Varredura manual deve inspecionar arquivos untracked');
      assert.equal(rel.vazamentos.length, 1);
      assert.equal(rel.vazamentos[0].arquivo, 'src/rascunho-untracked.ts');
      assert.equal(rel.vazamentos[0].variavel, 'SEGREDO_PRIVADO');
      assert.ok(!JSON.stringify(rel).includes(segredoReal));
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});
