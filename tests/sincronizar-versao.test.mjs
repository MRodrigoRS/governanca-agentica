import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const raiz = process.cwd();
const caminhoScript = join(raiz, 'scripts', 'sincronizar-versao.mjs');

function criarEspelhoMatriz(versao = '4.37.0') {
  const dir = mkdtempSync(join(tmpdir(), 'sync-semver-'));
  const arquivos = {
    'package.json': `{\n  "name": "governanca-agentica",\n  "version": "${versao}"\n}\n`,
    'template/constitution.md': `<!-- governanca:inicio v${versao} — não edite -->\n# Constituição\n`,
    'template/AGENTS.md': `<!-- governanca:inicio v${versao} — não edite -->\n# Agentes\n`,
    'template/openspec/project.md.jinja': `> **Governança:** Governança v${versao} (Protocolo Agêntico)\n`,
    'template/.agents/skills/inicializar-stack/references/catalogo-stacks.md': `# Catálogo — Governança v${versao}\n`,
    'AGENTS.md': `> **Papel:** protocolo da **Governança v${versao}**.\n`,
    'README.md': `[![Status](https://img.shields.io/badge/Status-Governança%20v${versao}-success.svg)](00_INDICE_E_DECISOES.md)\n`,
    '00_INDICE_E_DECISOES.md': `## 3. Status da Governança: Versão v${versao} Estável\n\nEvoluções v4.1.x–v${versao}:\n`,
    'CHANGELOG.md': `# Changelog — Governança Agêntica (v${versao})\n`,
  };
  for (const [rel, conteudo] of Object.entries(arquivos)) {
    const abs = join(dir, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, conteudo, 'utf8');
  }
  return dir;
}

describe('Fatia 52: Script de Sincronização SemVer da Matriz (v4.38.0 / D80)', () => {
  test('1_script_existe_na_raiz_e_nao_vaza_para_template', () => {
    assert.ok(existsSync(caminhoScript), 'scripts/sincronizar-versao.mjs deve existir na raiz da matriz');
    assert.ok(
      !existsSync(join(raiz, 'template', 'scripts', 'sincronizar-versao.mjs')),
      'sincronizar-versao.mjs é exclusivo da matriz e NÃO pode existir em template/scripts/'
    );
  });

  test('2_sincroniza_9_arquivos_atomica_e_passa_no_check', async () => {
    const mod = await import(`file:///${caminhoScript.replace(/\\/g, '/')}`);
    const dir = criarEspelhoMatriz('4.37.0');
    try {
      const res = mod.sincronizarVersaoMatriz(dir, '4.38.0');
      assert.equal(res.ok, true, `Sincronização deveria passar: ${JSON.stringify(res.erros)}`);
      assert.equal(res.alterados.length, 9, 'Deve atualizar exatamente os 9 arquivos-alvo');

      const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
      assert.equal(pkg.version, '4.38.0');
      assert.ok(readFileSync(join(dir, 'README.md'), 'utf8').includes('Governança%20v4.38.0'));
      assert.ok(readFileSync(join(dir, '00_INDICE_E_DECISOES.md'), 'utf8').includes('Versão v4.38.0 Estável'));
      assert.ok(readFileSync(join(dir, '00_INDICE_E_DECISOES.md'), 'utf8').includes('v4.1.x–v4.38.0'));

      const chk = mod.sincronizarVersaoMatriz(dir, null, { check: true });
      assert.equal(chk.ok, true, 'Check pós-sincronização deve retornar ok: true');
      assert.equal(chk.divergentes.length, 0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('3_dry_run_nao_escreve_e_check_detecta_arquivo_dessincronizado', async () => {
    const mod = await import(`file:///${caminhoScript.replace(/\\/g, '/')}`);
    const dir = criarEspelhoMatriz('4.37.0');
    try {
      const dry = mod.sincronizarVersaoMatriz(dir, '4.99.0', { dryRun: true });
      assert.equal(dry.ok, true);
      assert.equal(dry.alterados.length, 9);
      assert.equal(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version, '4.37.0', '--dry-run não pode alterar disco');

      writeFileSync(join(dir, 'README.md'), '[![Status](https://img.shields.io/badge/Status-Governança%20v4.35.0-success.svg)]\n', 'utf8');
      const chk = mod.sincronizarVersaoMatriz(dir, null, { check: true });
      assert.equal(chk.ok, false, '--check deve falhar quando 1 arquivo diverge');
      assert.ok(chk.divergentes.includes('README.md'), 'Deve apontar README.md como divergente');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('4_rejeita_semver_invalido_e_falha_atomica_sem_escrita_parcial', async () => {
    const mod = await import(`file:///${caminhoScript.replace(/\\/g, '/')}`);
    const dir = criarEspelhoMatriz('4.37.0');
    try {
      const inv = mod.sincronizarVersaoMatriz(dir, 'v4.38');
      assert.equal(inv.ok, false, 'Deve rejeitar SemVer fora de X.Y.Z');

      // Quebra o marcador do último arquivo (CHANGELOG.md) para testar atomicidade
      writeFileSync(join(dir, 'CHANGELOG.md'), '# Sem marcador esperado\n', 'utf8');
      const falha = mod.sincronizarVersaoMatriz(dir, '4.38.0');
      assert.equal(falha.ok, false, 'Deve falhar quando faltar marcador em qualquer alvo');
      assert.equal(
        JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version,
        '4.37.0',
        'Falha atômica não pode ter gravado package.json parcialmente'
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('5_integracao_matriz_cli_check_e_semver_4_38_0', () => {
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.equal(pkg.scripts.versao, 'node scripts/sincronizar-versao.mjs', 'package.json deve expor npm run versao');
    assert.match(pkg.version, /^4\.(3[8-9]|[4-9]\d)\.\d+$/, 'package.json deve estar em 4.38.0+');

    const saidaCheck = execFileSync(process.execPath, [caminhoScript, '--check'], { cwd: raiz, encoding: 'utf8' });
    assert.match(saidaCheck, /OK/i, 'CLI --check na matriz real deve passar com OK');

    assert.ok(readFileSync(join(raiz, 'AGENTS.md'), 'utf8').includes('npm run versao'), 'AGENTS.md deve documentar npm run versao');
    assert.ok(readFileSync(join(raiz, 'docs', 'runbook.md'), 'utf8').includes('npm run versao'), 'docs/runbook.md deve documentar npm run versao');
    assert.ok(readFileSync(join(raiz, 'docs', 'arquitetura.md'), 'utf8').includes('scripts/sincronizar-versao.mjs'), 'docs/arquitetura.md §5 deve listar scripts/sincronizar-versao.mjs');
    assert.ok(readFileSync(join(raiz, 'lefthook.yml'), 'utf8').includes('scripts/sincronizar-versao.mjs'), 'lefthook.yml deve checar sintaxe do script');
    assert.ok(readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8').includes('scripts/sincronizar-versao.mjs'), 'ci.yml deve checar sintaxe do script');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D80\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D80');
    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /## \[4\.38\.0\]/, 'CHANGELOG.md deve conter seção ## [4.38.0]');
  });
});
