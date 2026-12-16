import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplateScripts = join(raiz, 'template', 'scripts');

function copiarScriptsGovernanca(dirDestino) {
  const dirDestinoScripts = join(dirDestino, 'scripts');
  mkdirSync(join(dirDestinoScripts, 'lib'), { recursive: true });
  copyFileSync(
    join(dirTemplateScripts, 'verificar-governanca.mjs'),
    join(dirDestinoScripts, 'verificar-governanca.mjs')
  );
  for (const arquivo of readdirSync(join(dirTemplateScripts, 'lib'))) {
    if (arquivo.endsWith('.mjs')) {
      copyFileSync(
        join(dirTemplateScripts, 'lib', arquivo),
        join(dirDestinoScripts, 'lib', arquivo)
      );
    }
  }
}

function criarRepoTemporario(prefixo = 'test-fix3') {
  const dir = join(
    tmpdir(),
    `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
  mkdirSync(dir, { recursive: true });
  execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.email', 'test@exemplo.com'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.name', 'Tester'], { cwd: dir, stdio: 'ignore' });
  copiarScriptsGovernanca(dir);

  return {
    dir,
    limpar() {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch {}
    },
    executarVerificador(args = '--staged') {
      try {
        const stdout = execSync(`node scripts/verificar-governanca.mjs ${args}`, {
          cwd: dir,
          env: { ...process.env, CI: 'false' },
          encoding: 'utf8',
        });
        return { exitCode: 0, stdout, stderr: '' };
      } catch (err) {
        return {
          exitCode: err.status ?? 1,
          stdout: err.stdout?.toString() ?? '',
          stderr: err.stderr?.toString() ?? '',
        };
      }
    },
  };
}

describe('Fix 3 (Auditoria): auditar-entregas e .env.example via Git staging + template ci.yml', () => {
  test('1_auditar_entregas_bloqueia_quando_arquivo_existe_no_disco_mas_nao_esta_staged', () => {
    const repo = criarRepoTemporario('test-fix3-entregas');
    try {
      mkdirSync(join(repo.dir, 'docs', 'entregas'), { recursive: true });
      mkdirSync(join(repo.dir, 'openspec', 'changes', 'archive', '2026-12-01-fatia-01-base'), {
        recursive: true,
      });
      writeFileSync(join(repo.dir, 'docs', 'entregas', '.gitkeep'), '', 'utf8');
      writeFileSync(
        join(repo.dir, 'openspec', 'changes', 'archive', '2026-12-01-fatia-01-base', 'proposal.md'),
        '# Base\n',
        'utf8'
      );
      writeFileSync(
        join(repo.dir, 'openspec', 'roadmap.md'),
        [
          '# Roadmap',
          '### [x] fatia-02-login',
          '- **Depende de:** fatia-01-base',
          '- **Objetivo de Valor:** Login',
          '- **O que ENTRA:** Tela de login',
          '- **O que FICA DE FORA:** OAuth',
        ].join('\n'),
        'utf8'
      );
      writeFileSync(join(repo.dir, 'CHANGELOG.md'), '# Changelog\n', 'utf8');
      execFileSync('git', ['add', '.'], { cwd: repo.dir, stdio: 'ignore' });
      execFileSync('git', ['commit', '-m', 'chore(base): inicializa'], { cwd: repo.dir, stdio: 'ignore' });

      // Arquiva fatia-02-login no staging
      const pastaArchive = join(repo.dir, 'openspec', 'changes', 'archive', '2026-12-16-fatia-02-login');
      mkdirSync(join(pastaArchive, 'specs', 'auth'), { recursive: true });
      writeFileSync(
        join(pastaArchive, 'proposal.md'),
        Array.from({ length: 12 }, (_, i) =>
          i === 0 ? '## Por que' : i === 4 ? '## O que muda' : i === 8 ? '## Fica de Fora' : `Linha ${i + 1}`
        ).join('\n'),
        'utf8'
      );
      writeFileSync(
        join(pastaArchive, 'specs', 'auth', 'spec.md'),
        '## ADDED Requirements\n### Requirement: Login\n#### Scenario: Ok\nWHEN entrar\nTHEN autentica\n',
        'utf8'
      );
      writeFileSync(
        join(pastaArchive, 'design.md'),
        Array.from({ length: 20 }, (_, i) =>
          i === 0 ? '## Arquitetura' : i === 6 ? '## Interface' : i === 13 ? '## Regras' : `Linha ${i + 1}`
        ).join('\n'),
        'utf8'
      );
      writeFileSync(
        join(pastaArchive, 'tasks.md'),
        [
          '- [x] 1. Test-First: criar teste falhando',
          '- [x] 2. Implementar login',
          '- [x] 3. Refatorar',
          '- [x] 4. Cobrir erros',
          '- [x] 5. Validar tipos',
          '- [x] 6. Atualizar changelog',
          '## Roteiro de Validação Prática',
          '1. Abrir /login',
          '2. Preencher credenciais',
          '3. Confirmar entrada',
          '4. Validar erro',
          '5. Fechar',
        ].join('\n'),
        'utf8'
      );

      // Cria docs/entregas/fatia-02-login.md no disco MAS NÃO dá git add nele!
      writeFileSync(
        join(repo.dir, 'docs', 'entregas', 'fatia-02-login.md'),
        [
          '# Entrega — Fatia 02 Login',
          '## O que mudou na prática',
          'Adicionada tela de autenticação de usuários.',
          '## Onde encontrar e como usar',
          'Acesse a rota /login no navegador.',
          '## Como testar na prática',
          '1. Abra /login.',
          '2. Informe e-mail e senha.',
          '3. Confirme o redirecionamento.',
        ].join('\n'),
        'utf8'
      );
      execFileSync('git', ['add', 'openspec/changes/archive/2026-12-16-fatia-02-login'], {
        cwd: repo.dir,
        stdio: 'ignore',
      });

      const resSemStage = repo.executarVerificador('--staged');
      assert.equal(
        resSemStage.exitCode,
        1,
        'Documento de entrega não-staged no disco NÃO pode passar no --staged'
      );
      assert.match(resSemStage.stderr + resSemStage.stdout, /docs\/entregas\/fatia-02-login\.md/);

      // Agora dá git add no documento de entrega -> deve passar
      execFileSync('git', ['add', 'docs/entregas/fatia-02-login.md'], { cwd: repo.dir, stdio: 'ignore' });
      const resComStage = repo.executarVerificador('--staged');
      assert.equal(resComStage.exitCode, 0, `Com git add deveria aprovar: ${resComStage.stderr}`);
    } finally {
      repo.limpar();
    }
  });

  test('2_verificar_variaveis_ambiente_le_env_example_do_staging_e_bloqueia_segredo_entre_aspas', () => {
    const repo = criarRepoTemporario('test-fix3-env');
    try {
      mkdirSync(join(repo.dir, 'src'), { recursive: true });
      writeFileSync(join(repo.dir, '.env.example'), 'APP_URL=http://localhost:3000\n', 'utf8');
      writeFileSync(join(repo.dir, 'CHANGELOG.md'), '# Changelog\n', 'utf8');
      execFileSync('git', ['add', '.'], { cwd: repo.dir, stdio: 'ignore' });
      execFileSync('git', ['commit', '-m', 'chore(base): inicializa env'], { cwd: repo.dir, stdio: 'ignore' });

      // Atualiza .env.example no disco SEM git add, mas faz git add de src/api.ts usando NOVA_CHAVE_EXTERNA
      writeFileSync(
        join(repo.dir, '.env.example'),
        'APP_URL=http://localhost:3000\nNOVA_CHAVE_EXTERNA=\n',
        'utf8'
      );
      writeFileSync(
        join(repo.dir, 'src', 'api.ts'),
        'export const chave = process.env.NOVA_CHAVE_EXTERNA;\n',
        'utf8'
      );
      writeFileSync(
        join(repo.dir, 'CHANGELOG.md'),
        '# Changelog\n## [Não publicado]\n### Corrigido\n- Usa nova chave\n',
        'utf8'
      );
      execFileSync('git', ['add', 'src/api.ts', 'CHANGELOG.md'], { cwd: repo.dir, stdio: 'ignore' });

      const resSemStageEnv = repo.executarVerificador('--staged');
      assert.equal(
        resSemStageEnv.exitCode,
        1,
        '.env.example editado apenas no disco (não-staged) NÃO pode aprovar NOVA_CHAVE_EXTERNA'
      );
      assert.match(resSemStageEnv.stderr + resSemStageEnv.stdout, /NOVA_CHAVE_EXTERNA/);

      // Agora dá git add em .env.example com segredo real entre aspas -> deve bloquear
      writeFileSync(
        join(repo.dir, '.env.example'),
        'APP_URL=http://localhost:3000\nNOVA_CHAVE_EXTERNA="A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6"\n',
        'utf8'
      );
      execFileSync('git', ['add', '.env.example'], { cwd: repo.dir, stdio: 'ignore' });
      const resSegredoAspas = repo.executarVerificador('--staged');
      assert.equal(resSegredoAspas.exitCode, 1, 'Segredo longo entre aspas no .env.example deve bloquear');

      // Agora troca por placeholder seguro -> deve passar
      writeFileSync(
        join(repo.dir, '.env.example'),
        'APP_URL=http://localhost:3000\nNOVA_CHAVE_EXTERNA=SUA_CHAVE_AQUI\n',
        'utf8'
      );
      execFileSync('git', ['add', '.env.example'], { cwd: repo.dir, stdio: 'ignore' });
      const resValido = repo.executarVerificador('--staged');
      assert.equal(resValido.exitCode, 0, `Com .env.example staged e seguro deveria aprovar: ${resValido.stderr}`);
    } finally {
      repo.limpar();
    }
  });

  test('3_template_ci_yml_checa_chaves_exatas_de_package_json_e_detecta_csproj_em_subpastas', () => {
    const ci = readFileSync(join(raiz, 'template', '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.doesNotMatch(ci, /npm run \| grep/, 'CI não deve usar substring grep em npm run');
    assert.doesNotMatch(
      ci,
      /npm run typecheck \|\| npm run type-check/,
      'CI não deve mascarar falha real de typecheck com || npm run type-check'
    );
    assert.match(ci, /hasOwnProperty\.call|scripts\s*\[|Object\.hasOwn/, 'CI deve validar chaves exatas em package.json.scripts');
    assert.match(ci, /find \. -maxdepth 3.*\*\.csproj/, 'CI deve detectar .csproj em subpastas');
  });
});
