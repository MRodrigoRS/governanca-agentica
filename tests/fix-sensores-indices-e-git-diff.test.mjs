import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  lerConteudoAlvo,
  obterArquivosModificados,
} from '../template/scripts/lib/git-diff-helper.mjs';
import { ehPonteiroDeDisco } from '../template/scripts/lib/sensores-indices.mjs';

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

function criarRepoTemporario(prefixo = 'test-fix-indices') {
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

describe('Fix 1 (Auditoria): git mv em sensores-indices, git-diff-helper UTF-8/$id e ehPonteiroDeDisco', () => {
  test('1_git_mv_em_arquivo_catalogado_bloqueia_quando_catalogo_ou_arquitetura_nao_atualizado', () => {
    const repo = criarRepoTemporario('test-fix-git-mv');
    try {
      mkdirSync(join(repo.dir, 'src', 'components'), { recursive: true });
      mkdirSync(join(repo.dir, 'docs'), { recursive: true });

      writeFileSync(
        join(repo.dir, 'src', 'components', 'Botao.tsx'),
        'export const Botao = () => <button>Ok</button>;\n',
        'utf8'
      );
      writeFileSync(
        join(repo.dir, 'docs', 'catalogo-reuso.md'),
        '# Catálogo\n\n| Item | Caminho |\n|---|---|\n| Botao | `src/components/Botao.tsx` |\n',
        'utf8'
      );
      writeFileSync(
        join(repo.dir, 'docs', 'arquitetura.md'),
        '# Arquitetura\n\n## 5. Mapa Físico de Módulos\n\n| Camada | Caminho |\n|---|---|\n| UI | `src/components/Botao.tsx` |\n',
        'utf8'
      );
      writeFileSync(join(repo.dir, 'CHANGELOG.md'), '# Changelog\n## [Não publicado]\n### Adicionado\n- Base\n', 'utf8');
      execFileSync('git', ['add', '.'], { cwd: repo.dir, stdio: 'ignore' });
      execFileSync('git', ['commit', '-m', 'chore(base): inicializa'], { cwd: repo.dir, stdio: 'ignore' });

      // Renomeia o componente com git mv sem atualizar docs/catalogo-reuso.md nem docs/arquitetura.md
      execFileSync('git', ['mv', 'src/components/Botao.tsx', 'src/components/BotaoPrimario.tsx'], {
        cwd: repo.dir,
        stdio: 'ignore',
      });
      writeFileSync(join(repo.dir, 'CHANGELOG.md'), '# Changelog\n## [Não publicado]\n### Modificado\n- Renomeia botao\n', 'utf8');
      execFileSync('git', ['add', 'CHANGELOG.md'], { cwd: repo.dir, stdio: 'ignore' });

      const res = repo.executarVerificador('--staged');
      assert.equal(res.exitCode, 1, 'git mv de arquivo catalogado sem atualizar índice deve bloquear');
      const saida = res.stderr + res.stdout;
      assert.match(saida, /catalogo-reuso\.md/, 'Deve apontar apodrecimento em docs/catalogo-reuso.md');
      assert.match(saida, /arquitetura\.md/, 'Deve apontar apodrecimento em docs/arquitetura.md');
      assert.match(saida, /src\/components\/Botao\.tsx/, 'Deve citar o caminho antigo removido/renomeado');
    } finally {
      repo.limpar();
    }
  });

  test('2_git_diff_helper_preserva_acentos_ptbr_e_rotas_com_cifrao_sem_interpolacao_shell', () => {
    const repo = criarRepoTemporario('test-fix-utf8-cifrao');
    try {
      mkdirSync(join(repo.dir, 'docs'), { recursive: true });
      mkdirSync(join(repo.dir, 'src', 'routes'), { recursive: true });

      const caminhoAcento = 'docs/revisão-final.md';
      const caminhoCifrao = 'src/routes/$id.tsx';
      writeFileSync(join(repo.dir, caminhoAcento), '# Revisão\nConteúdo acentuado\n', 'utf8');
      writeFileSync(join(repo.dir, caminhoCifrao), 'export const rota = "$id";\n', 'utf8');

      execFileSync('git', ['add', caminhoAcento, caminhoCifrao], { cwd: repo.dir, stdio: 'ignore' });

      const modificados = obterArquivosModificados(repo.dir, false);
      const arquivos = modificados.map((m) => m.arquivo);
      assert.ok(
        arquivos.includes(caminhoAcento),
        `Esperava caminho UTF-8 sem escape octal (${caminhoAcento}), obtido: ${JSON.stringify(arquivos)}`
      );
      assert.ok(
        arquivos.includes(caminhoCifrao),
        `Esperava rota com cifrão (${caminhoCifrao}), obtido: ${JSON.stringify(arquivos)}`
      );

      // Altera o disco sem dar git add para provar que lerConteudoAlvo lê do index (:arquivo) e não do fallback de disco
      writeFileSync(join(repo.dir, caminhoCifrao), 'CONTEUDO_DISCO_NAO_STAGED\n', 'utf8');
      const conteudoIndex = lerConteudoAlvo(repo.dir, caminhoCifrao, false);
      assert.equal(
        conteudoIndex,
        'export const rota = "$id";\n',
        'lerConteudoAlvo deve ler exatamente o blob do index sem expansão de $id pelo shell'
      );
    } finally {
      repo.limpar();
    }
  });

  test('3_ehPonteiroDeDisco_ignora_mime_datas_e_rotas_iniciadas_por_barra_mantendo_caminhos_reais', () => {
    // Falsos positivos que devem retornar false
    assert.equal(ehPonteiroDeDisco('application/json'), false, 'MIME application/json não é arquivo de disco');
    assert.equal(ehPonteiroDeDisco('text/csv'), false, 'MIME text/csv não é arquivo de disco');
    assert.equal(ehPonteiroDeDisco('image/svg+xml'), false, 'MIME image/svg+xml não é arquivo de disco');
    assert.equal(ehPonteiroDeDisco('DD/MM/AAAA'), false, 'Formato de data DD/MM/AAAA não é arquivo de disco');
    assert.equal(ehPonteiroDeDisco('16/12/2026'), false, 'Data 16/12/2026 não é arquivo de disco');
    assert.equal(ehPonteiroDeDisco('/api/saude'), false, 'Rota HTTP /api/saude não é arquivo de disco');
    assert.equal(ehPonteiroDeDisco('/proxima-fatia'), false, 'Comando /proxima-fatia não é arquivo de disco');

    // Caminhos reais que devem continuar retornando true
    assert.equal(ehPonteiroDeDisco('src/components/Fantasma.tsx'), true);
    assert.equal(ehPonteiroDeDisco('arquivo-inexistente/foo.ts'), true);
    assert.equal(ehPonteiroDeDisco('package.json'), true);
    assert.equal(ehPonteiroDeDisco('docs/arquitetura.md'), true);
  });
});
