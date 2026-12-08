import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const dirTemplateScripts = join(dirTemplate, 'scripts');

function copiarRecursivo(origem, destino) {
  mkdirSync(destino, { recursive: true });
  for (const entrada of readdirSync(origem, { withFileTypes: true })) {
    const camOrigem = join(origem, entrada.name);
    const camDestino = join(destino, entrada.name);
    if (entrada.isDirectory()) {
      copiarRecursivo(camOrigem, camDestino);
    } else {
      copyFileSync(camOrigem, camDestino);
    }
  }
}

function criarRepoTemporario({ comDocsEntregas = true } = {}) {
  const dir = join(tmpdir(), `test-entregas-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "test@exemplo.com"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "Tester"', { cwd: dir, stdio: 'ignore' });

  copiarRecursivo(dirTemplateScripts, join(dir, 'scripts'));
  if (comDocsEntregas) {
    mkdirSync(join(dir, 'docs', 'entregas'), { recursive: true });
    writeFileSync(join(dir, 'docs', 'entregas', '.gitkeep'), '', 'utf8');
  }
  mkdirSync(join(dir, 'openspec', 'specs', 'auth'), { recursive: true });
  writeFileSync(
    join(dir, 'openspec', 'specs', 'auth', 'spec.md'),
    '# Spec Auth\n## ADDED Requirements\n### Requirement: Login\n#### Scenario: Sucesso\nWHEN login\nTHEN ok\n',
    'utf8'
  );
  execSync('git add . && git commit -m "chore: base"', { cwd: dir, stdio: 'ignore' });

  return {
    dir,
    executarVerificador(arg = '--staged') {
      const res = spawnSync(process.execPath, [join(dir, 'scripts', 'verificar-governanca.mjs'), arg], {
        cwd: dir,
        encoding: 'utf8',
      });
      return { exitCode: res.status ?? 1, stdout: res.stdout || '', stderr: res.stderr || '' };
    },
    limpar() {
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

function criarArchiveFatia(dirRepo, nomeArchive = '2026-12-07-fatia-01-exemplo') {
  const dirArchive = join(dirRepo, 'openspec', 'changes', 'archive', nomeArchive);
  mkdirSync(join(dirArchive, 'specs', 'auth'), { recursive: true });
  writeFileSync(
    join(dirArchive, 'proposal.md'),
    '## Por que\nMotivo.\nL3\nL4\nL5\n## O que muda\nLogin.\nL8\nL9\n## Fica de Fora\nNada.\n',
    'utf8'
  );
  writeFileSync(
    join(dirArchive, 'design.md'),
    '## Contratos, Dados e Schemas\nOk\nL3\nL4\nL5\nL6\n## Interface e Estados Assíncronos\nNão se aplica: teste.\nL9\nL10\nL11\nL12\n## Regras de Negócio e Segurança\nOk\nL15\nL16\nL17\nL18\n',
    'utf8'
  );
  writeFileSync(
    join(dirArchive, 'tasks.md'),
    '- [x] 1. Teste\nL2\nL3\nL4\nL5\nL6\nL7\nL8\nL9\nL10\n## Roteiro de Validação Prática\nRodar.\n## Notas de Sessão\nOk.\n',
    'utf8'
  );
  writeFileSync(
    join(dirArchive, 'specs', 'auth', 'spec.md'),
    '## ADDED Requirements\n### Requirement: Login\n#### Scenario: Sucesso\nWHEN login\nTHEN ok\n',
    'utf8'
  );
  execSync('git add openspec/changes/archive', { cwd: dirRepo, stdio: 'ignore' });
}

describe('Fatia 32: Documento Persistente de Entregas com Trava Determinística (v4.18.0 / D60)', () => {
  test('1_bloqueia_archive_sem_documento_de_entrega_e_aprova_quando_completo', () => {
    const repo = criarRepoTemporario({ comDocsEntregas: true });
    try {
      criarArchiveFatia(repo.dir, '2026-12-07-fatia-01-exemplo');

      const resBloqueado = repo.executarVerificador('--staged');
      assert.equal(resBloqueado.exitCode, 1, 'Deve bloquear archive sem docs/entregas/fatia-01-exemplo.md');
      assert.match(resBloqueado.stderr + resBloqueado.stdout, /docs\/entregas\/fatia-01-exemplo\.md/);

      // Documento raso/incompleto deve continuar bloqueando
      writeFileSync(
        join(repo.dir, 'docs', 'entregas', 'fatia-01-exemplo.md'),
        '# Entrega\nSó uma linha.\n',
        'utf8'
      );
      execSync('git add docs/entregas/fatia-01-exemplo.md', { cwd: repo.dir, stdio: 'ignore' });
      const resIncompleto = repo.executarVerificador('--staged');
      assert.equal(resIncompleto.exitCode, 1, 'Deve bloquear documento sem cabeçalhos práticos ou < 8 linhas úteis');

      // Documento completo em linguagem natural deve aprovar
      writeFileSync(
        join(repo.dir, 'docs', 'entregas', 'fatia-01-exemplo.md'),
        [
          '# Entrega — Login Simples',
          '',
          '## O que mudou na prática',
          'Agora os usuários conseguem entrar na plataforma usando e-mail e senha com feedback claro.',
          'Se a senha estiver incorreta, o sistema exibe um aviso amigável sem apagar o e-mail digitado.',
          '',
          '## Onde encontrar e como usar',
          'Acesse a tela inicial em `/entrar` pelo menu superior.',
          '',
          '## Como testar na prática',
          '1. Abra `/entrar` no navegador.',
          '2. Informe o e-mail de teste e clique em Entrar.',
        ].join('\n') + '\n',
        'utf8'
      );
      execSync('git add docs/entregas/fatia-01-exemplo.md', { cwd: repo.dir, stdio: 'ignore' });
      const resAprovado = repo.executarVerificador('--staged');
      assert.equal(resAprovado.exitCode, 0, `Archive com documento válido deve aprovar: ${resAprovado.stderr}`);
    } finally {
      repo.limpar();
    }
  });

  test('2_compatibilidade_retroativa_quando_docs_entregas_nao_existe', () => {
    const repo = criarRepoTemporario({ comDocsEntregas: false });
    try {
      criarArchiveFatia(repo.dir, '2026-12-07-fatia-01-exemplo');
      const res = repo.executarVerificador('--staged');
      assert.equal(res.exitCode, 0, `Repositórios sem docs/entregas/ não devem quebrar: ${res.stderr}`);
    } finally {
      repo.limpar();
    }
  });

  test('3_template_copier_docs_skills_ci_e_semver_4_18_0_d60', () => {
    assert.ok(
      existsSync(join(dirTemplate, 'docs', 'entregas', '.gitkeep')),
      'template/docs/entregas/.gitkeep deve existir'
    );

    const copier = readFileSync(join(raiz, 'copier.yml'), 'utf8');
    const blocoSkip = copier.split('_skip_if_exists:')[1] || '';
    assert.ok(blocoSkip.includes('docs/entregas/*.md'), 'copier.yml deve proteger docs/entregas/*.md em _skip_if_exists');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.ok(constituicao.includes('docs/entregas/'), 'template/constitution.md deve exigir docs/entregas/');
    assert.match(constituicao, /governanca:inicio v4\.(?:1[8-9]|[2-9]\d)\.\d+/, 'constitution.md deve estar em v4.18.0+');

    const ciclo = readFileSync(join(dirTemplate, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'), 'utf8');
    assert.ok(ciclo.includes('docs/entregas/'), 'ciclo-especificacao/SKILL.md deve orientar geração de docs/entregas/');

    const revisar = readFileSync(join(dirTemplate, '.agents', 'skills', 'revisar-fatia', 'SKILL.md'), 'utf8');
    assert.ok(revisar.includes('docs/entregas/'), 'revisar-fatia/SKILL.md deve auditar docs/entregas/');

    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('docs/entregas/'), 'guia-skills-e-documentos.md deve documentar docs/entregas/');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(ci.includes('auditar-entregas.mjs'), '.github/workflows/ci.yml deve validar sintaxe de auditar-entregas.mjs');
    assert.ok(ci.includes('docs/entregas/.gitkeep'), '.github/workflows/ci.yml deve validar docs/entregas/.gitkeep no job Copier');

    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(?:1[8-9]|[2-9]\d)\.\d+/, 'package.json deve estar em 4.18.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D60\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D60');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /## \[4\.18\.0\]/, 'CHANGELOG.md deve conter seção ## [4.18.0]');
  });
});
