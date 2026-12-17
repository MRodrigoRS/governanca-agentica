import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function criarRepoSimples() {
  const dir = mkdtempSync(join(tmpdir(), 'pref-mantenedor-test-'));
  execFileSync('git', ['init'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Teste'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'teste@exemplo.com'], { cwd: dir });
  writeFileSync(join(dir, 'README.md'), '# Teste\n', 'utf8');
  execFileSync('git', ['add', '.'], { cwd: dir });
  execFileSync('git', ['commit', '-m', 'chore: init'], { cwd: dir });
  return dir;
}

describe('Fatia 44: Preferências do Mantenedor & Cards Interativos do Pipeline (v4.30.0 / D72)', () => {
  test('1_analisador_preferencias_mantenedor_teto_50_linhas_e_fallback', async () => {
    const {
      analisarPreferenciasMantenedor,
      formatarResumoPreferenciasSessao,
      LIMITE_LINHAS_PREFERENCIAS,
    } = await import('../template/scripts/lib/preferencias-mantenedor.mjs');

    assert.equal(LIMITE_LINHAS_PREFERENCIAS, 50);

    const dir = mkdtempSync(join(tmpdir(), 'pref-unit-'));
    try {
      // Sem arquivo -> silencioso
      const vazio = analisarPreferenciasMantenedor(dir);
      assert.equal(vazio.existe, false);
      assert.equal(vazio.itensAtivos, 0);
      assert.equal(formatarResumoPreferenciasSessao(dir), '');

      // Apenas modelo com exemplos -> 0 itens ativos, resumo silencioso
      mkdirSync(join(dir, 'docs'), { recursive: true });
      writeFileSync(
        join(dir, 'docs', 'preferencias.md'),
        '# Preferências\n<!-- comentário -->\n## Comunicação\n- _(ex.: seja direto)_\n',
        'utf8'
      );
      const modelo = analisarPreferenciasMantenedor(dir);
      assert.equal(modelo.existe, true);
      assert.equal(modelo.itensAtivos, 0);
      assert.equal(formatarResumoPreferenciasSessao(dir), '');

      // 3 itens reais dentro do teto
      writeFileSync(
        join(dir, 'docs', 'preferencias.md'),
        '# Preferências\n## Comunicação\n- Seja direto e discorde quando houver over-engineering.\n- Use PT-BR no domínio.\n## Arquitetura\n- Prefira solução local zero-deps.\n',
        'utf8'
      );
      const ok = analisarPreferenciasMantenedor(dir);
      assert.equal(ok.itensAtivos, 3);
      assert.equal(ok.acimaLimite50, false);
      const msgOk = formatarResumoPreferenciasSessao(dir);
      assert.match(msgOk, /docs\/preferencias\.md/);
      assert.match(msgOk, /3 itens/);
      assert.doesNotMatch(msgOk, />\s*50 linhas/);

      // Excedendo 50 linhas úteis -> sinaliza aviso
      const muitasLinhas = Array.from({ length: 55 }, (_, i) => `- Preferência objetiva ${i + 1}`).join('\n');
      writeFileSync(join(dir, 'docs', 'preferencias.md'), `# Preferências\n${muitasLinhas}\n`, 'utf8');
      const alto = analisarPreferenciasMantenedor(dir);
      assert.equal(alto.acimaLimite50, true);
      assert.match(formatarResumoPreferenciasSessao(dir), />\s*50 linhas/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('2_integracao_session_start_painel_contexto_e_endpoint_api_etapa', async () => {
    const { coletarMetricasGovernanca } = await import('../template/scripts/lib/metricas-governanca.mjs');
    const { renderizarHtmlPainel } = await import('../template/scripts/lib/painel-html.mjs');
    const repo = criarRepoSimples();

    try {
      mkdirSync(join(repo, 'docs'), { recursive: true });
      mkdirSync(join(repo, 'openspec', 'changes', 'fatia-01-demo', 'specs', 'demo'), { recursive: true });
      writeFileSync(
        join(repo, 'docs', 'preferencias.md'),
        '# Preferências\n## Comunicação\n- Respostas objetivas.\n- Sem emojis em botões.\n- Preferir SQLite local.\n',
        'utf8'
      );
      writeFileSync(join(repo, 'openspec', 'roadmap.md'), '### `[~] Em Andamento` — `fatia-01-demo`\n- **Objetivo de Valor:** Demo.\n', 'utf8');
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-01-demo', 'proposal.md'), '# Proposta Demo\nConteúdo real da proposta.\n', 'utf8');
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-01-demo', 'design.md'), '# Design Demo\n', 'utf8');
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-01-demo', 'specs', 'demo', 'spec.md'), '# Spec Demo\n', 'utf8');
      writeFileSync(join(repo, 'openspec', 'changes', 'fatia-01-demo', 'tasks.md'), '- [ ] Tarefa 1\n', 'utf8');

      // SessionStart deve mencionar docs/preferencias.md dentro do teto de 600 chars
      const saidaHook = execFileSync(
        process.execPath,
        [join(dirTemplate, 'scripts', 'hook-agente.mjs'), 'session-start'],
        { input: JSON.stringify({ cwd: repo }), encoding: 'utf8' }
      );
      const parsedHook = JSON.parse(saidaHook);
      const msg = parsedHook.injectSteps[0].systemMessage.systemMessage;
      assert.match(msg, /docs\/preferencias\.md/, 'SessionStart deve mencionar docs/preferencias.md');
      assert.ok(msg.length <= 600, `SessionStart deve respeitar <= 600 chars (atual: ${msg.length})`);

      // Painel coletor deve contabilizar docs/preferencias.md no contextoAbertura e saude.preferencias
      const gov = coletarMetricasGovernanca(repo);
      assert.ok(
        gov.contextoAbertura.arquivos.some((a) => a.caminho === 'docs/preferencias.md'),
        'contextoAbertura deve incluir docs/preferencias.md'
      );
      assert.equal(gov.saude.preferencias.itensAtivos, 3);

      // HTML do painel deve conter cards clicáveis e modal de leitura
      const html = renderizarHtmlPainel();
      assert.match(html, /data-etapa/, 'Cards do pipeline devem expor data-etapa');
      assert.match(html, /modal-etapa/, 'HTML deve conter modal-etapa');
      assert.match(html, /\/api\/etapa/, 'Script deve consultar /api/etapa');
      assert.match(html, /Escape/, 'Modal deve fechar com tecla Escape');

      // Endpoint /api/etapa aceita apenas whitelist e rejeita path traversal com 400
      const proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', repo],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );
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

      const rOk = await fetch(`${url}/api/etapa?nome=proposal`);
      assert.equal(rOk.status, 200, 'GET /api/etapa?nome=proposal deve retornar 200');
      const dOk = await rOk.json();
      assert.match(dOk.conteudo, /Conteúdo real da proposta/);
      assert.equal(dOk.existe, true);

      const rInvalido = await fetch(`${url}/api/etapa?nome=../../.env`);
      assert.equal(rInvalido.status, 400, 'Etapa fora da whitelist deve retornar HTTP 400');

      await fetch(`${url}/api/encerrar`, { method: 'POST' });
      await new Promise((resolve) => proc.on('exit', resolve));
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('3_template_copier_atalho_preferencia_e_integridade_documental', () => {
    const tplPref = join(dirTemplate, 'docs', 'preferencias.md');
    const raizPref = join(raiz, 'docs', 'preferencias.md');
    assert.ok(existsSync(tplPref), 'template/docs/preferencias.md deve existir');
    assert.ok(existsSync(raizPref), 'docs/preferencias.md deve existir na raiz da matriz');

    const conteudoTpl = readFileSync(tplPref, 'utf8');
    assert.match(conteudoTpl, /## Comunicação e Revisão/);
    assert.match(conteudoTpl, /## Arquitetura e Stack/);
    assert.match(conteudoTpl, /## Interface e Ergonomia/);
    assert.match(conteudoTpl, /## Fluxo e Autonomia/);
    assert.match(conteudoTpl, /\/preferencia/);

    const copier = readFileSync(join(raiz, 'copier.yml'), 'utf8');
    assert.match(copier, /"docs\/preferencias\.md"/, 'copier.yml deve proteger docs/preferencias.md em _skip_if_exists');

    const tplAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(tplAgents.includes('docs/preferencias.md'), 'template/AGENTS.md deve citar docs/preferencias.md');
    assert.ok(tplAgents.includes('`/preferencia`'), 'template/AGENTS.md deve listar o atalho /preferencia');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('docs/preferencias.md'), 'guia-skills-e-documentos.md deve listar docs/preferencias.md');
    assert.ok(guia.includes('`/preferencia`'), 'guia-skills-e-documentos.md deve listar /preferencia');
  });
});
