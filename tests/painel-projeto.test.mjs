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
    const conteudoBatRaiz = readFileSync(batRaiz, 'utf8');
    assert.match(conteudoBatTemplate, /painel-projeto\.mjs/, 'template/abrir-painel.bat deve chamar painel-projeto.mjs');
    assert.match(conteudoBatTemplate, /--lan/, 'template/abrir-painel.bat deve passar --lan para acesso Wi-Fi/HTTPS');
    assert.match(conteudoBatRaiz, /--lan/, 'abrir-painel.bat da raiz deve passar --lan para acesso Wi-Fi/HTTPS');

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

  test('4_coletor_metricas_governanca_roadmap_delta_handoff_contexto_e_fallback', async () => {
    const { coletarMetricasGovernanca } = await import('../template/scripts/lib/metricas-governanca.mjs');

    // Cenário A: repositório sem OpenSpec (graceful fallback)
    const repoVazio = criarRepoTemporario();
    try {
      const govVazio = coletarMetricasGovernanca(repoVazio);
      assert.equal(govVazio.roadmap.existe, false, 'Sem roadmap.md deve retornar existe=false');
      assert.equal(govVazio.roadmap.total, 0);
      assert.equal(govVazio.deltaAtivo, null, 'Sem delta ativo deve retornar null');
      assert.equal(govVazio.handoff, null, 'Sem handoff deve retornar null');
      assert.equal(govVazio.saude.matrizRequisitos, null);
      assert.equal(govVazio.saude.atualizacao, null);
      assert.equal(typeof govVazio.assinatura, 'string');
      assert.ok(govVazio.assinatura.length > 0);
    } finally {
      rmSync(repoVazio, { recursive: true, force: true });
    }

    // Cenário B: repositório completo com roadmap, delta ativo, tasks, handoff, contexto, matriz e cache
    const repo = criarRepoTemporario();
    try {
      mkdirSync(join(repo, 'openspec', 'changes', 'fatia-02-painel', 'specs', 'painel'), { recursive: true });
      mkdirSync(join(repo, '.agents', 'rules'), { recursive: true });
      writeFileSync(
        join(repo, 'openspec', 'roadmap.md'),
        [
          '# Roadmap',
          '### `[x] Concluído` — `fatia-01-fundacao`',
          '- **Objetivo de Valor:** Base inicial.',
          '### `[~] Em Andamento` — `fatia-02-painel`',
          '- **Objetivo de Valor:** Painel ao vivo.',
          '### `[ ] Pendente` — `fatia-03-extra`',
          '- **Objetivo de Valor:** Futuro.',
        ].join('\n'),
        'utf8'
      );
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-02-painel', 'proposal.md'), '# Proposta\n', 'utf8');
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-02-painel', 'design.md'), '# Design\n', 'utf8');
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-02-painel', 'specs', 'painel', 'spec.md'), '# Spec\n', 'utf8');
      const caminhoTasks = join(repo, 'openspec', 'changes', 'fatia-02-painel', 'tasks.md');
      writeFileSync(
        caminhoTasks,
        '# Tarefas\n- [x] Tarefa 1 concluída\n- [x] Tarefa 2 concluída\n- [ ] Tarefa 3 pendente\n',
        'utf8'
      );
      writeFileSync(
        join(repo, '.agents', 'handoff.md'),
        '**Status:** Em andamento\n**Próximo passo:** Finalizar tarefa 3.\n',
        'utf8'
      );
      writeFileSync(join(repo, 'AGENTS.md'), '# AGENTS\nInstruções principais.\n', 'utf8');
      writeFileSync(join(repo, 'constitution.md'), '# Constituição\nArtigos.\n', 'utf8');
      writeFileSync(join(repo, '.agents', 'rules', 'web.md'), '# Regra Web\n', 'utf8');
      writeFileSync(
        join(repo, 'openspec', 'matriz-requisitos.md'),
        '| ID | Status |\n|---|---|\n| REQ-01 | [x] Entregue |\n| REQ-02 | [~] Em andamento |\n| REQ-03 | [ ] Pendente |\n',
        'utf8'
      );
      writeFileSync(join(repo, '.copier-answers.yml'), '_commit: v4.28.0\n_src_path: gh:MRodrigoRS/governanca-agentica\n', 'utf8');
      writeFileSync(
        join(repo, '.git', 'governanca-update-cache.json'),
        JSON.stringify({ ultimaChecagemMs: Date.now(), ultimaTag: 'v4.29.0' }),
        'utf8'
      );

      const gov1 = coletarMetricasGovernanca(repo);
      assert.equal(gov1.roadmap.existe, true);
      assert.equal(gov1.roadmap.total, 3);
      assert.equal(gov1.roadmap.concluidas, 1);
      assert.equal(gov1.roadmap.emAndamento, 1);
      assert.equal(gov1.roadmap.pendentes, 1);
      assert.equal(gov1.roadmap.percentual, 33);

      assert.ok(gov1.deltaAtivo, 'Deve detectar delta ativo');
      assert.equal(gov1.deltaAtivo.slug, 'fatia-02-painel');
      assert.equal(gov1.deltaAtivo.estagioAtual, 'tasks');
      assert.deepEqual(gov1.deltaAtivo.artefatos, { proposal: true, design: true, specs: true, tasks: true });
      assert.equal(gov1.deltaAtivo.tarefas.total, 3);
      assert.equal(gov1.deltaAtivo.tarefas.concluidas, 2);
      assert.equal(gov1.deltaAtivo.tarefas.pendentes, 1);
      assert.equal(gov1.deltaAtivo.tarefas.percentual, 67);

      assert.ok(gov1.handoff, 'Deve ler handoff.md');
      assert.equal(gov1.handoff.status, 'Em andamento');
      assert.match(gov1.handoff.proximoPasso, /Finalizar tarefa 3/);

      assert.ok(gov1.contextoAbertura.totalTokens > 0);
      assert.ok(gov1.contextoAbertura.arquivos.length >= 3);

      assert.deepEqual(gov1.saude.matrizRequisitos, { total: 3, entregues: 1, emAndamento: 1, pendentes: 1 });
      assert.equal(gov1.saude.atualizacao.disponivel, true);
      assert.equal(gov1.saude.atualizacao.versaoAtual, 'v4.28.0');
      assert.equal(gov1.saude.atualizacao.versaoMaisRecente, 'v4.29.0');

      // Marcar última tarefa como concluída deve mudar estágio para pronto_gate2 e alterar assinatura
      writeFileSync(
        caminhoTasks,
        '# Tarefas\n- [x] Tarefa 1 concluída\n- [x] Tarefa 2 concluída\n- [x] Tarefa 3 pendente\n',
        'utf8'
      );
      const gov2 = coletarMetricasGovernanca(repo);
      assert.equal(gov2.deltaAtivo.tarefas.concluidas, 3);
      assert.equal(gov2.deltaAtivo.estagioAtual, 'pronto_gate2');
      assert.notEqual(gov2.assinatura, gov1.assinatura, 'Mudança em tasks.md deve alterar assinatura');
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('5_endpoint_api_governanca_em_tempo_real_e_retrocompatibilidade_json', async () => {
    const repo = criarRepoTemporario();
    try {
      mkdirSync(join(repo, 'openspec', 'changes', 'fatia-10-live'), { recursive: true });
      const caminhoTasks = join(repo, 'openspec', 'changes', 'fatia-10-live', 'tasks.md');
      writeFileSync(caminhoTasks, '# Tarefas\n- [ ] Tarefa A\n- [ ] Tarefa B\n', 'utf8');

      // --json deve manter campos Git e incluir objeto governanca
      const saidaJson = execFileSync(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--json', '--cwd', repo],
        { encoding: 'utf8' }
      );
      const parsed = JSON.parse(saidaJson);
      assert.equal(parsed.resumo.totalCommits, 2);
      assert.ok(parsed.governanca, '--json deve incluir campo governanca');
      assert.equal(parsed.governanca.deltaAtivo.slug, 'fatia-10-live');
      assert.equal(parsed.governanca.deltaAtivo.tarefas.concluidas, 0);

      const proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', repo],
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
        proc.on('exit', (code) => {
          clearTimeout(timeout);
          reject(new Error(`Servidor encerrou prematuramente (${code}): ${buffer}`));
        });
      });

      const r1 = await fetch(`${url}/api/governanca`);
      assert.equal(r1.status, 200, 'GET /api/governanca deve retornar 200');
      const g1 = await r1.json();
      assert.equal(g1.deltaAtivo.tarefas.concluidas, 0);

      // Edita tasks.md sem commit Git -> polling /api/governanca reflete na hora
      writeFileSync(caminhoTasks, '# Tarefas\n- [x] Tarefa A\n- [ ] Tarefa B\n', 'utf8');
      const r2 = await fetch(`${url}/api/governanca`);
      assert.equal(r2.status, 200);
      const g2 = await r2.json();
      assert.equal(g2.deltaAtivo.tarefas.concluidas, 1);
      assert.notEqual(g2.assinatura, g1.assinatura);

      const rMet = await fetch(`${url}/api/metricas`);
      const met = await rMet.json();
      assert.ok(met.governanca, 'GET /api/metricas deve incluir governanca');
      assert.equal(met.governanca.deltaAtivo.tarefas.concluidas, 1);

      await fetch(`${url}/api/encerrar`, { method: 'POST' });
      await new Promise((resolve) => proc.on('exit', resolve));
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('6_interface_modular_abas_animacoes_polling_e_limite_350_linhas', async () => {
    const { renderizarHtmlPainel } = await import('../template/scripts/lib/painel-html.mjs');
    const html = renderizarHtmlPainel();

    assert.match(html, /Governança &amp; Fatias|Governança & Fatias/, 'Deve conter aba Governança & Fatias');
    assert.match(html, /Métricas Git &amp; Código|Métricas Git & Código/, 'Deve conter aba Métricas Git & Código');
    assert.match(html, /Ao vivo/i, 'Deve conter indicador Ao vivo');
    assert.match(html, /btn-ao-vivo/, 'Deve conter botão Pausar/Retomar Ao vivo');
    assert.match(html, /\/api\/governanca/, 'Script deve consultar /api/governanca');
    assert.match(html, /\/api\/metricas/, 'Script deve consultar /api/metricas');
    assert.match(html, /document\.hidden/, 'Polling deve pausar quando aba estiver oculta');
    assert.match(html, /prefers-reduced-motion:\s*reduce/, 'CSS deve respeitar prefers-reduced-motion');
    assert.match(html, /Evolução de Linhas/, 'Deve preservar bloco legado Evolução de Linhas');
    assert.match(html, /Top Arquivos/, 'Deve preservar bloco legado Top Arquivos');
    assert.match(html, /Commits Recentes/, 'Deve preservar bloco legado Commits Recentes');

    const modulosPainel = [
      join(dirTemplate, 'scripts', 'painel-projeto.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'metricas-governanca.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-estilos.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-script.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-html.mjs'),
    ];
    for (const arq of modulosPainel) {
      assert.ok(existsSync(arq), `Módulo modular do painel deve existir: ${arq}`);
      const linhasUteis = readFileSync(arq, 'utf8').split(/\r?\n/).filter((l) => l.trim().length > 0).length;
      assert.ok(linhasUteis <= 350, `${arq} excedeu 350 linhas úteis (${linhasUteis})`);
    }
  });

  test('7_modo_lan_com_https_autoassinado_e_filtro_ip_virtual', async () => {
    const { X509Certificate } = await import('node:crypto');
    const https = await import('node:https');
    const { gerarCertificadoAutoassinado, selecionarIpLan } = await import(
      '../template/scripts/lib/certificado-local.mjs'
    );

    const ipEscolhido = selecionarIpLan({
      'vEthernet (Default Switch)': [{ family: 'IPv4', internal: false, address: '192.168.16.1' }],
      'Wi-Fi': [{ family: 'IPv4', internal: false, address: '192.168.3.42' }],
    });
    assert.equal(ipEscolhido, '192.168.3.42', 'Deve priorizar Wi-Fi/Ethernet real sobre adaptador virtual');

    const { key, cert } = gerarCertificadoAutoassinado({ ips: ['127.0.0.1', '192.168.3.42'] });
    assert.match(key, /BEGIN PRIVATE KEY/, 'Chave privada PEM deve ser gerada');
    assert.match(cert, /BEGIN CERTIFICATE/, 'Certificado PEM deve ser gerado');
    const x509 = new X509Certificate(cert);
    assert.match(x509.subjectAltName || '', /IP Address:127\.0\.0\.1/, 'SAN deve incluir 127.0.0.1');
    assert.match(x509.subjectAltName || '', /IP Address:192\.168\.3\.42/, 'SAN deve incluir IP da LAN');

    const repoTmp = criarRepoTemporario();
    try {
      const proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--lan', '--port', '0', '--cwd', repoTmp],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );

      const urlLocal = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Timeout aguardando servidor HTTPS LAN subir')), 5000);
        let buffer = '';
        proc.stdout.on('data', (chunk) => {
          buffer += chunk.toString();
          const m = buffer.match(/https:\/\/127\.0\.0\.1:\d+/);
          if (m) {
            clearTimeout(timeout);
            resolve(m[0]);
          }
        });
        proc.on('exit', (code) => {
          clearTimeout(timeout);
          reject(new Error(`Servidor encerrou prematuramente (${code}): ${buffer}`));
        });
      });

      const respHttps = await new Promise((resolve, reject) => {
        const req = https.get(
          `${urlLocal}/api/metricas`,
          { rejectUnauthorized: false, agent: false },
          (res) => {
            let body = '';
            res.on('data', (d) => { body += d.toString(); });
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
          }
        );
        req.on('error', reject);
      });

      assert.equal(respHttps.status, 200, 'HTTPS GET /api/metricas deve retornar 200');
      assert.match(respHttps.body.redeLan || '', /^https:\/\//, 'redeLan deve usar protocolo https://');

      await new Promise((resolve, reject) => {
        const req = https.request(
          `${urlLocal}/api/encerrar`,
          { method: 'POST', rejectUnauthorized: false, agent: false },
          (res) => {
            res.resume();
            res.on('end', resolve);
          }
        );
        req.on('error', reject);
        req.end();
      });
      await new Promise((resolve) => proc.on('exit', resolve));
    } finally {
      rmSync(repoTmp, { recursive: true, force: true });
    }
  });
});
