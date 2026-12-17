import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function criarRepoMultiAutor25Commits() {
  const dir = mkdtempSync(join(tmpdir(), 'painel-trade-test-'));
  execFileSync('git', ['init'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'dev@exemplo.com'], { cwd: dir });
  mkdirSync(join(dir, 'src'), { recursive: true });

  // 25 commits alternando Alice (15) e Bob (10), com um commit de redução líquida
  const linhas = [];
  for (let i = 1; i <= 25; i += 1) {
    const autor = i <= 15 ? 'Alice' : 'Bob';
    execFileSync('git', ['config', 'user.name', autor], { cwd: dir });
    if (i === 10) {
      // Commit de redução líquida (remove 6 linhas, adiciona 1 -> delta < 0)
      linhas.splice(0, 6, 'export const enxuto = true;');
      writeFileSync(join(dir, 'src', 'alice.js'), linhas.join('\n') + '\n', 'utf8');
    } else if (autor === 'Alice') {
      linhas.push(`export const a${i} = ${i};`);
      linhas.push(`export const a${i}b = ${i * 2};`);
      writeFileSync(join(dir, 'src', 'alice.js'), linhas.join('\n') + '\n', 'utf8');
    } else {
      writeFileSync(join(dir, 'src', 'bob.js'), `export const b${i} = ${i};\n`.repeat(i - 14), 'utf8');
    }
    execFileSync('git', ['add', '.'], { cwd: dir });
    execFileSync('git', ['commit', '-m', `feat: commit ${i} de ${autor}`], { cwd: dir });
  }
  return dir;
}

describe('Fatia 46: Métricas Git Trade, Filtro por Autor, Paginação 20x e Copiar Modal (v4.32.0 / D74)', () => {
  test('1_historico_completo_evolucao_trade_e_filtro_por_autor', async () => {
    const { coletarMetricasProjeto } = await import('../template/scripts/lib/metricas-git.mjs');
    const repo = criarRepoMultiAutor25Commits();
    try {
      const geral = coletarMetricasProjeto(repo);
      assert.equal(geral.resumo.totalCommits, 25);
      assert.equal(geral.commitsRecentes.length, 25, 'Deve retornar todos os 25 commits sem truncar em 20');
      assert.ok(Array.isArray(geral.autores) && geral.autores.length === 2, 'Deve listar Alice e Bob em autores');
      assert.equal(geral.autores[0].nome, 'Alice');
      assert.equal(geral.autores[0].commits, 15);
      assert.equal(geral.autores[1].nome, 'Bob');
      assert.equal(geral.autores[1].commits, 10);

      assert.ok(Array.isArray(geral.evolucaoTrade) && geral.evolucaoTrade.length === 25, 'evolucaoTrade deve ter 25 pontos');
      const queda = geral.evolucaoTrade.find((p) => p.delta < 0);
      assert.ok(queda, 'evolucaoTrade deve registrar commit com delta negativo (queda em vermelho)');
      assert.ok(queda.fechado < queda.aberto, 'Saldo fechado deve ser menor que aberto na queda');

      const soAlice = coletarMetricasProjeto(repo, { autor: 'Alice' });
      assert.equal(soAlice.autorFiltrado, 'Alice');
      assert.equal(soAlice.resumo.totalCommits, 15);
      assert.equal(soAlice.commitsRecentes.length, 15);
      assert.ok(soAlice.commitsRecentes.every((c) => c.autor === 'Alice'));
      assert.equal(soAlice.evolucaoTrade.length, 15);
      assert.equal(soAlice.autores.length, 2, 'Lista completa de autores deve permanecer disponível para o combobox');
      assert.ok(soAlice.hotspots.every((h) => h.caminho === 'src/alice.js'), 'Hotspots devem refletir apenas o autor filtrado');
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('2_endpoint_api_metricas_filtrado_por_autor', async () => {
    const repo = criarRepoMultiAutor25Commits();
    try {
      const proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', repo],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );
      try {
        const url = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Timeout servidor painel')), 5000);
          let buf = '';
          proc.stdout.on('data', (c) => {
            buf += c.toString();
            const m = buf.match(/http:\/\/127\.0\.0\.1:\d+/);
            if (m) {
              clearTimeout(timeout);
              resolve(m[0]);
            }
          });
        });

        const res = await fetch(`${url}/api/metricas?autor=${encodeURIComponent('Bob')}`);
        assert.equal(res.status, 200);
        const dados = await res.json();
        assert.equal(dados.autorFiltrado, 'Bob');
        assert.equal(dados.resumo.totalCommits, 10);
        assert.ok(dados.commitsRecentes.every((c) => c.autor === 'Bob'));

        await fetch(`${url}/api/encerrar`, { method: 'POST' });
        await new Promise((resolve) => proc.on('exit', resolve));
      } finally {
        proc.kill();
      }
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('3_interface_grafico_trade_filtro_autor_paginacao_20_botao_copiar_e_teto_350_linhas', async () => {
    const { renderizarHtmlPainel } = await import('../template/scripts/lib/painel-html.mjs');
    const html = renderizarHtmlPainel();

    assert.match(html, /filtro-autor-git/, 'Deve conter combobox filtro-autor-git');
    assert.match(html, /renderizarGraficoTrade/, 'Deve conter renderizador do gráfico de evolução de linhas');
    assert.match(html, /ponto-commit/, 'Gráfico de linha deve renderizar bolinhas clicáveis por commit');
    assert.match(html, /legenda-commit-selecionado/, 'Deve exibir legenda detalhada do commit selecionado');
    assert.match(html, /COMMITS_POR_PAGINA\s*=\s*20/, 'Commits deve paginar de 20 em 20');
    assert.match(html, /btn-trade-ant/, 'Gráfico trade deve ter paginação');
    assert.match(html, /btn-commits-ant/, 'Tabela de commits deve ter paginação');
    assert.match(html, /btn-copiar-modal/, 'Modal compartilhada deve conter botão para copiar texto completo');

    // Anti-regressão TDZ: iniciarPainel() deve ser chamado após todas as declarações const (estadoGit, estadoDocs)
    const idxEstadoGit = html.indexOf('const estadoGit =');
    const idxIniciar = html.lastIndexOf('iniciarPainel();');
    assert.ok(idxEstadoGit > 0 && idxIniciar > idxEstadoGit, 'iniciarPainel() deve rodar após declarar estadoGit (evitando TDZ)');

    // Modo --lan deve existir em painel-projeto.mjs com proteção loopback em /api/encerrar
    const srvSrc = readFileSync(join(dirTemplate, 'scripts', 'painel-projeto.mjs'), 'utf8');
    assert.match(srvSrc, /--lan/, 'painel-projeto.mjs deve suportar flag --lan');
    assert.match(srvSrc, /networkInterfaces/, 'painel-projeto.mjs deve detectar IP local da rede Wi-Fi');
    assert.match(srvSrc, /ehIpLoopback/, 'POST /api/encerrar deve restringir encerramento a loopback');

    const modulos = [
      join(dirTemplate, 'scripts', 'painel-projeto.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'metricas-git.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-script-git.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-script-docs.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-script.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-estilos.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-html.mjs'),
    ];
    for (const arq of modulos) {
      assert.ok(existsSync(arq), `Módulo deve existir: ${arq}`);
      const linhasUteis = readFileSync(arq, 'utf8').split(/\r?\n/).filter((l) => l.trim().length > 0).length;
      assert.ok(linhasUteis <= 350, `${arq} excedeu 350 linhas úteis (${linhasUteis})`);
    }
  });
});
