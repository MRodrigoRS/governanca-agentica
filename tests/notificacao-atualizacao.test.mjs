import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const RAIZ = resolve('.');

function criarRepoTemp(prefixo = 'gov-update-') {
  const dir = mkdtempSync(join(tmpdir(), prefixo));
  mkdirSync(join(dir, '.git'), { recursive: true });
  return dir;
}

test('Fatia 39: verificar-atualizacao parseia .copier-answers.yml, normaliza origem e compara SemVer', async () => {
  const mod = await import('../template/scripts/lib/verificar-atualizacao.mjs');

  const answers = mod.parsearCopierAnswers(
    '# comment\n_commit: v4.12.0-1-gf230f0d\n_src_path: gh:MRodrigoRS/governanca-agentica\n'
  );
  assert.equal(answers.commit, 'v4.12.0-1-gf230f0d');
  assert.equal(answers.srcPath, 'gh:MRodrigoRS/governanca-agentica');

  assert.equal(
    mod.normalizarOrigemGit('gh:MRodrigoRS/governanca-agentica'),
    'https://github.com/MRodrigoRS/governanca-agentica.git'
  );
  assert.equal(
    mod.normalizarOrigemGit('/caminho/local/governanca-agentica'),
    'https://github.com/MRodrigoRS/governanca-agentica.git'
  );
  assert.equal(
    mod.normalizarOrigemGit('https://github.com/Outro/Repo.git'),
    'https://github.com/Outro/Repo.git'
  );

  assert.equal(mod.compararSemVer('v4.12.0-1-gf230f0d', 'v4.25.0'), -1);
  assert.equal(mod.compararSemVer('v4.25.0', 'v4.25.0'), 0);
  assert.equal(mod.compararSemVer('v4.26.0', 'v4.25.0'), 1);
  assert.equal(mod.compararSemVer('v4.25.0', 'v4.25.0-alpha.1'), 1);
});

test('Fatia 39: verificarAtualizacaoGovernanca detecta nova versão, grava cache de 24h e reutiliza cache', async () => {
  const { verificarAtualizacaoGovernanca } = await import(
    '../template/scripts/lib/verificar-atualizacao.mjs'
  );

  const dir = criarRepoTemp();
  try {
    writeFileSync(
      join(dir, '.copier-answers.yml'),
      '_commit: v4.24.0\n_src_path: gh:MRodrigoRS/governanca-agentica\n',
      'utf8'
    );

    let chamadasRede = 0;
    const fakeLsRemote = () => {
      chamadasRede++;
      return [
        '1111111111111111111111111111111111111111\trefs/tags/v4.24.0',
        '2222222222222222222222222222222222222222\trefs/tags/v4.25.0',
        '3333333333333333333333333333333333333333\trefs/tags/v4.26.0-alpha.1',
      ].join('\n');
    };

    const t0 = 1_700_000_000_000;
    const r1 = verificarAtualizacaoGovernanca(dir, {
      agoraMs: t0,
      executarLsRemote: fakeLsRemote,
    });

    assert.equal(r1.temAtualizacao, true);
    assert.equal(r1.versaoAtual, 'v4.24.0');
    assert.equal(r1.versaoMaisRecente, 'v4.25.0');
    assert.match(r1.mensagem, /v4\.24\.0/);
    assert.match(r1.mensagem, /v4\.25\.0/);
    assert.equal(chamadasRede, 1);

    const caminhoCache = join(dir, '.git', 'governanca-update-cache.json');
    assert.equal(existsSync(caminhoCache), true);

    // Dentro de 24h: deve usar cache sem chamar rede
    const r2 = verificarAtualizacaoGovernanca(dir, {
      agoraMs: t0 + 60 * 60 * 1000,
      executarLsRemote: fakeLsRemote,
    });
    assert.equal(r2.temAtualizacao, true);
    assert.equal(r2.versaoMaisRecente, 'v4.25.0');
    assert.equal(chamadasRede, 1);

    // Após 24h: deve consultar novamente
    const r3 = verificarAtualizacaoGovernanca(dir, {
      agoraMs: t0 + 25 * 60 * 60 * 1000,
      executarLsRemote: fakeLsRemote,
    });
    assert.equal(r3.temAtualizacao, true);
    assert.equal(chamadasRede, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Fatia 39: fallback silencioso sem .copier-answers.yml ou quando rede falha', async () => {
  const { verificarAtualizacaoGovernanca } = await import(
    '../template/scripts/lib/verificar-atualizacao.mjs'
  );

  const dir = criarRepoTemp();
  try {
    const semAnswers = verificarAtualizacaoGovernanca(dir);
    assert.equal(semAnswers.temAtualizacao, false);

    writeFileSync(
      join(dir, '.copier-answers.yml'),
      '_commit: v4.24.0\n_src_path: gh:MRodrigoRS/governanca-agentica\n',
      'utf8'
    );

    const comErroRede = verificarAtualizacaoGovernanca(dir, {
      executarLsRemote: () => {
        throw new Error('ETIMEDOUT');
      },
    });
    assert.equal(comErroRede.temAtualizacao, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Fatia 39: template/lefthook.yml possui post-commit e lefthook-runner imprime aviso com exit 0', async () => {
  const lefthookYml = readFileSync(join(RAIZ, 'template', 'lefthook.yml'), 'utf8');
  assert.match(lefthookYml, /^post-commit:/m);
  assert.match(lefthookYml, /lefthook-runner\.mjs\s+post-commit/);

  const dir = criarRepoTemp();
  try {
    writeFileSync(
      join(dir, '.copier-answers.yml'),
      '_commit: v4.24.0\n_src_path: gh:MRodrigoRS/governanca-agentica\n',
      'utf8'
    );
    writeFileSync(
      join(dir, '.git', 'governanca-update-cache.json'),
      JSON.stringify({ ultimaChecagemMs: Date.now(), ultimaTag: 'v4.25.0' }),
      'utf8'
    );

    const saida = execFileSync(
      process.execPath,
      [join(RAIZ, 'template', 'scripts', 'lib', 'lefthook-runner.mjs'), 'post-commit'],
      { cwd: dir, encoding: 'utf8' }
    );
    assert.match(saida, /v4\.24\.0/);
    assert.match(saida, /v4\.25\.0/);
    assert.match(saida, /atualizar-governanca|copier update/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Fatia 39: hook-agente.mjs session-start injeta aviso no início antes do resumo longo', () => {
  const dir = criarRepoTemp();
  try {
    writeFileSync(
      join(dir, '.copier-answers.yml'),
      '_commit: v4.24.0\n_src_path: gh:MRodrigoRS/governanca-agentica\n',
      'utf8'
    );
    writeFileSync(
      join(dir, '.git', 'governanca-update-cache.json'),
      JSON.stringify({ ultimaChecagemMs: Date.now(), ultimaTag: 'v4.25.0' }),
      'utf8'
    );

    const pastaChange = join(dir, 'openspec', 'changes', 'fatia-01-fundacao-com-nome-extenso');
    mkdirSync(pastaChange, { recursive: true });
    writeFileSync(
      join(pastaChange, 'tasks.md'),
      '- [ ] 1. Tarefa muito longa '.repeat(25) + '\n',
      'utf8'
    );

    const stdout = execFileSync(
      process.execPath,
      [join(RAIZ, 'template', 'scripts', 'hook-agente.mjs'), 'session-start'],
      {
        input: JSON.stringify({ cwd: dir }),
        encoding: 'utf8',
      }
    );
    const parsed = JSON.parse(stdout);
    const msg = parsed.injectSteps[0].systemMessage.systemMessage;
    assert.match(msg, /v4\.24\.0/);
    assert.match(msg, /v4\.25\.0/);
    assert.ok(msg.indexOf('v4.25.0') < msg.indexOf('Mudança ativa'), 'Aviso deve vir antes da mudança ativa');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Fatia 39: sincronia SemVer v4.25.0+, docs/arquitetura.md §5 e decisão D67', () => {
  const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'));
  assert.match(pkg.version, /^4\.(?:2[5-9]|[3-9]\d)\.\d+/);

  const arq = readFileSync(join(RAIZ, 'docs', 'arquitetura.md'), 'utf8');
  assert.match(arq, /verificar-atualizacao\.mjs/);

  const decisoes = readFileSync(join(RAIZ, '00_INDICE_E_DECISOES.md'), 'utf8');
  assert.match(decisoes, /\|\s*D67\s*\|/);
  assert.match(decisoes, /4\.25\.0/);
});
