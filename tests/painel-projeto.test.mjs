import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function criarRepoTemporario() {
  const dir = mkdtempSync(join(tmpdir(), 'painel-git-test-'));
  execFileSync('git', ['init'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Teste'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'teste@exemplo.com'], { cwd: dir });

  mkdirSync(join(dir, 'src'), { recursive: true });
  mkdirSync(join(dir, 'tests'), { recursive: true });
  mkdirSync(join(dir, 'docs'), { recursive: true });

  // Arquivo grande (> 350 linhas úteis) para testar sinalização Artigo 14
  const linhasGrandes = Array.from({ length: 360 }, (_, i) => `export const linha${i} = ${i};`).join('\n');
  writeFileSync(join(dir, 'src', 'modulo-grande.js'), linhasGrandes + '\n', 'utf8');
  writeFileSync(join(dir, 'tests', 'app.test.js'), 'import assert from "node:assert";\nassert.ok(true);\n', 'utf8');
  writeFileSync(join(dir, 'docs', 'guia.md'), '# Guia\n\nTexto inicial.\n', 'utf8');
  writeFileSync(join(dir, 'package-lock.json'), '{"name":"ignorado","lockfileVersion":3}\n'.repeat(50), 'utf8');

  execFileSync('git', ['add', '.'], { cwd: dir });
  execFileSync('git', ['commit', '-m', 'feat: commit inicial'], { cwd: dir });

  // Segundo commit com remoção e adição para testar saldo e churn
  writeFileSync(join(dir, 'docs', 'guia.md'), '# Guia Atualizado\n\nLinha extra 1.\nLinha extra 2.\n', 'utf8');
  execFileSync('git', ['add', '.'], { cwd: dir });
  execFileSync('git', ['commit', '-m', 'docs: atualiza guia'], { cwd: dir });

  return dir;
}

describe('Fatia 30: Painel Web Local de Métricas Git e Tokens (v4.16.0 / D58)', () => {
  test('1_coleta_metricas_git_tokens_categorias_e_filtro_lockfile', async () => {
    const { coletarMetricasProjeto, estimarTokens, ehArquivoIgnorado } = await import(
      '../template/scripts/lib/metricas-git.mjs'
    );

    assert.equal(ehArquivoIgnorado('package-lock.json'), true, 'Lockfile deve ser ignorado');
    assert.equal(ehArquivoIgnorado('node_modules/x/index.js'), true, 'node_modules deve ser ignorado');
    assert.equal(ehArquivoIgnorado('src/app.ts'), false, 'Código fonte não deve ser ignorado');
    assert.ok(estimarTokens('const a = 1234;') >= 3, 'Estimativa de tokens deve retornar inteiro positivo');

    const repoTmp = criarRepoTemporario();
    try {
      const metricas = coletarMetricasProjeto(repoTmp);
      assert.equal(metricas.resumo.totalCommits, 2, 'Deve contar 2 commits');
      assert.equal(metricas.resumo.totalAutores, 1, 'Deve contar 1 autor');
      assert.equal(metricas.resumo.totalArquivos, 3, 'Deve ignorar package-lock.json e contar 3 arquivos');
      assert.ok(metricas.resumo.linhasUteis >= 365, 'Deve somar linhas úteis dos arquivos rastreados');
      assert.ok(metricas.resumo.tokensEstimados > 0, 'Deve estimar tokens totais');
      assert.ok(metricas.resumo.adicoesTotais >= 365, 'Deve somar adições do git log');
      assert.ok(metricas.resumo.remocoesTotais >= 2, 'Deve somar remoções do segundo commit');

      assert.equal(metricas.categorias.producao.arquivos, 1, '1 arquivo de produção');
      assert.equal(metricas.categorias.testes.arquivos, 1, '1 arquivo de teste');
      assert.equal(metricas.categorias.documentacao.arquivos, 1, '1 arquivo de documentação');

      const grande = metricas.topArquivos.find((a) => a.caminho === 'src/modulo-grande.js');
      assert.ok(grande, 'modulo-grande.js deve constar em topArquivos');
      assert.equal(grande.acimaLimite350, true, 'Deve sinalizar arquivo > 350 linhas úteis');

      const hotspot = metricas.hotspots.find((h) => h.caminho === 'docs/guia.md');
      assert.ok(hotspot && hotspot.alteracoes === 2, 'docs/guia.md deve ter 2 alterações de churn');
    } finally {
      rmSync(repoTmp, { recursive: true, force: true });
    }
  });

  test('2_cli_json_e_servidor_http_efemero_com_atualizacao_viva', async () => {
    const repoTmp = criarRepoTemporario();
    try {
      const saidaJson = execFileSync(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--json', '--cwd', repoTmp],
        { encoding: 'utf8' }
      );
      const parsed = JSON.parse(saidaJson);
      assert.equal(parsed.resumo.totalCommits, 2, 'Saída --json deve refletir 2 commits');

      const proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', repoTmp],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );

      const url = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Timeout aguardando servidor subir')), 5000);
        let buffer = '';
        proc.stdout.on('data', (chunk) => {
          buffer += chunk.toString();
          const m = buffer.match(/http:\/\/127\.0\.0\.1:\d+/);
          if (m) {
            clearTimeout(timeout);
            resolve(m[0]);
          }
        });
        proc.stderr.on('data', (chunk) => {
          buffer += chunk.toString();
        });
        proc.on('exit', (code) => {
          clearTimeout(timeout);
          reject(new Error(`Servidor encerrou prematuramente (${code}): ${buffer}`));
        });
      });

      const resHtml = await fetch(url);
      assert.equal(resHtml.status, 200, 'GET / deve retornar 200');
      const html = await resHtml.text();
      assert.match(html, /Painel do Projeto/i, 'HTML deve conter título do painel');
      assert.match(html, /\/api\/metricas/, 'HTML deve consultar /api/metricas');

      const resApi1 = await fetch(`${url}/api/metricas`);
      assert.equal(resApi1.status, 200, 'GET /api/metricas deve retornar 200');
      const dados1 = await resApi1.json();
      assert.equal(dados1.resumo.totalCommits, 2);

      // Novo commit enquanto servidor está vivo -> próximo GET /api/metricas reflete imediatamente
      writeFileSync(join(repoTmp, 'src', 'novo.js'), 'export const x = 1;\n', 'utf8');
      execFileSync('git', ['add', '.'], { cwd: repoTmp });
      execFileSync('git', ['commit', '-m', 'feat: terceiro commit'], { cwd: repoTmp });

      const resApi2 = await fetch(`${url}/api/metricas`);
      const dados2 = await resApi2.json();
      assert.equal(dados2.resumo.totalCommits, 3, 'Atualização viva deve detectar o 3º commit');

      const resEncerrar = await fetch(`${url}/api/encerrar`, { method: 'POST' });
      assert.equal(resEncerrar.status, 200, 'POST /api/encerrar deve retornar 200');
      await new Promise((resolve) => proc.on('exit', resolve));
    } finally {
      rmSync(repoTmp, { recursive: true, force: true });
    }
  });

  test('3_atalho_bat_e_integracao_governanca_v4_16_0', () => {
    const batTemplate = join(dirTemplate, 'abrir-painel.bat');
    const batRaiz = join(raiz, 'abrir-painel.bat');
    assert.ok(existsSync(batTemplate), 'template/abrir-painel.bat deve existir');
    assert.ok(existsSync(batRaiz), 'abrir-painel.bat na raiz deve existir');

    const conteudoBatTemplate = readFileSync(batTemplate, 'utf8');
    assert.match(conteudoBatTemplate, /painel-projeto\.mjs/, 'template/abrir-painel.bat deve chamar painel-projeto.mjs');

    const gitattrs = readFileSync(join(dirTemplate, '.gitattributes'), 'utf8');
    assert.match(gitattrs, /\*\.bat\s+text eol=crlf/, 'template/.gitattributes deve garantir CRLF para .bat');

    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(?:1[6-9]|[2-9]\d)\.\d+/, 'package.json deve estar em 4.16.0 ou superior');
    assert.ok(pkg.scripts?.painel, 'package.json deve expor script painel');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('scripts/painel-projeto.mjs'), 'guia-skills-e-documentos.md deve documentar scripts/painel-projeto.mjs');
    assert.ok(guia.includes('abrir-painel.bat'), 'guia-skills-e-documentos.md deve documentar abrir-painel.bat');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D58\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D58');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /## \[4\.16\.0\]/, 'CHANGELOG.md deve conter seção ## [4.16.0]');
  });
});
