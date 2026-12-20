import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contarLinhasUteisCodigo } from '../template/scripts/lib/sensores-codigo.mjs';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function criarRepoComSkills() {
  const dir = mkdtempSync(join(tmpdir(), 'painel-skills-test-'));
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "teste@exemplo.com"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "Teste"', { cwd: dir, stdio: 'ignore' });

  // Skill nativa em .agents/skills/ (deve ter prioridade sobre template/.agents/skills/)
  mkdirSync(join(dir, '.agents', 'skills', 'ciclo-especificacao'), { recursive: true });
  writeFileSync(
    join(dir, '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
    [
      '---',
      'name: ciclo-especificacao',
      'description: "Use quando conduzir fatias SDD. Não use para descoberta aberta."',
      '---',
      '',
      '# Ciclo de Especificação (Raiz)',
      'Conteúdo prioritário da raiz.',
    ].join('\n'),
    'utf8'
  );

  // Duplicata em template/.agents/skills/ (deve ser deduplicada)
  mkdirSync(join(dir, 'template', '.agents', 'skills', 'ciclo-especificacao'), { recursive: true });
  writeFileSync(
    join(dir, 'template', '.agents', 'skills', 'ciclo-especificacao', 'SKILL.md'),
    '---\nname: ciclo-especificacao\ndescription: Copia do template\n---\n\n# Copia\n',
    'utf8'
  );

  // Skill nativa exclusiva em template/.agents/skills/ (como ocorre na matriz)
  mkdirSync(join(dir, 'template', '.agents', 'skills', 'depuracao-sistematica'), { recursive: true });
  writeFileSync(
    join(dir, 'template', '.agents', 'skills', 'depuracao-sistematica', 'SKILL.md'),
    [
      '---',
      'name: depuracao-sistematica',
      'description: >',
      '  Use para investigar causa raiz de bugs.',
      '  Não use para features novas.',
      'disable-model-invocation: true',
      '---',
      '',
      '# Depuração Sistemática',
    ].join('\n'),
    'utf8'
  );

  // Skill OpenSpec
  mkdirSync(join(dir, '.agents', 'skills', 'openspec-propose'), { recursive: true });
  writeFileSync(
    join(dir, '.agents', 'skills', 'openspec-propose', 'SKILL.md'),
    '---\nname: openspec-propose\ndescription: Cria proposta OpenSpec.\n---\n\n# OpenSpec Propose\n',
    'utf8'
  );

  // Skill externa COM registro em skills-lock.json
  mkdirSync(join(dir, '.agents', 'skills', 'supabase-postgres-best-practices'), { recursive: true });
  writeFileSync(
    join(dir, '.agents', 'skills', 'supabase-postgres-best-practices', 'SKILL.md'),
    "---\nname: supabase-postgres-best-practices\ndescription: 'Boas práticas de Postgres.'\n---\n\n# Postgres\n",
    'utf8'
  );

  // Skill externa SEM registro em skills-lock.json
  mkdirSync(join(dir, '.agents', 'skills', 'custom-externa'), { recursive: true });
  writeFileSync(
    join(dir, '.agents', 'skills', 'custom-externa', 'SKILL.md'),
    '---\nname: custom-externa\ndescription: Skill externa sem lockfile.\n---\n\n# Externa\n',
    'utf8'
  );

  // skills-lock.json
  writeFileSync(
    join(dir, 'skills-lock.json'),
    JSON.stringify(
      {
        version: 1,
        skills: {
          'supabase-postgres-best-practices': {
            source: 'supabase/agent-skills',
            commit: 'abc123def456',
            computedHash: 'sha256:99887766',
          },
        },
      },
      null,
      2
    ),
    'utf8'
  );

  // Arquivo sensível para teste anti-path-traversal
  writeFileSync(join(dir, '.env'), 'SEGREDO=nao-expor-nunca\n', 'utf8');

  execSync('git add .agents template skills-lock.json', { cwd: dir, stdio: 'ignore' });
  execSync('git commit -m "chore: base skills"', { cwd: dir, stdio: 'ignore' });

  return dir;
}

function subirPainel(cwd) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      process.execPath,
      [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', cwd],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    const timeout = setTimeout(() => {
      try { proc.kill(); } catch {}
      reject(new Error('Timeout aguardando servidor do painel'));
    }, 6000);
    let buffer = '';
    proc.stdout.on('data', (chunk) => {
      buffer += chunk.toString();
      const m = buffer.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (m) {
        clearTimeout(timeout);
        resolve({ proc, url: m[0] });
      }
    });
    proc.stderr.on('data', (chunk) => { buffer += chunk.toString(); });
    proc.on('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`Servidor encerrou (${code}): ${buffer}`));
    });
  });
}

describe('Fatia 49: Aba Skills no Painel Vivo (v4.35.0 / D77)', () => {
  test('1_coletor_classifica_deduplica_frontmatter_e_lockfile', async () => {
    const { SKILLS_NATIVAS_GOVERNANCA } = await import('../template/scripts/lib/sensores-maturidade.mjs');
    const { listarSkillsProjeto, lerSkillSegura } = await import('../template/scripts/lib/skills-projeto.mjs');

    assert.ok(SKILLS_NATIVAS_GOVERNANCA instanceof Set, 'SKILLS_NATIVAS_GOVERNANCA deve ser exportada como Set');
    assert.ok(SKILLS_NATIVAS_GOVERNANCA.has('ciclo-especificacao'));

    const repo = criarRepoComSkills();
    try {
      const res = listarSkillsProjeto(repo);
      assert.equal(res.possuiLockfile, true);
      assert.equal(res.erroLockfile, false);
      assert.deepEqual(res.resumo, {
        total: 5,
        nativas: 2,
        openspec: 1,
        externas: 2,
        semLockfile: 1,
      });

      const ciclo = res.skills.find((s) => s.slug === 'ciclo-especificacao');
      assert.equal(ciclo.grupo, 'nativa');
      assert.equal(ciclo.caminho, '.agents/skills/ciclo-especificacao/SKILL.md', 'Raiz deve prevalecer sobre template/');
      assert.match(ciclo.descricao, /conduzir fatias SDD/);
      assert.equal(ciclo.manual, false);

      const debug = res.skills.find((s) => s.slug === 'depuracao-sistematica');
      assert.equal(debug.grupo, 'nativa');
      assert.equal(debug.caminho, 'template/.agents/skills/depuracao-sistematica/SKILL.md');
      assert.equal(debug.manual, true);
      assert.match(debug.descricao, /causa raiz/);

      const openspec = res.skills.find((s) => s.slug === 'openspec-propose');
      assert.equal(openspec.grupo, 'openspec');

      const supa = res.skills.find((s) => s.slug === 'supabase-postgres-best-practices');
      assert.equal(supa.grupo, 'externa');
      assert.equal(supa.semLockfile, false);
      assert.deepEqual(supa.lockfile, {
        source: 'supabase/agent-skills',
        commit: 'abc123def456',
        computedHash: 'sha256:99887766',
      });

      const ext = res.skills.find((s) => s.slug === 'custom-externa');
      assert.equal(ext.grupo, 'externa');
      assert.equal(ext.semLockfile, true);
      assert.equal(ext.lockfile, null);

      // Leitura segura e bloqueio anti-path-traversal
      const lida = lerSkillSegura(repo, 'ciclo-especificacao');
      assert.ok(lida && lida.conteudo.includes('Conteúdo prioritário da raiz.'));
      assert.equal(lerSkillSegura(repo, '../../.env'), null);
      assert.equal(lerSkillSegura(repo, '.env'), null);
      assert.equal(lerSkillSegura(repo, 'a/b'), null);
      assert.equal(lerSkillSegura(repo, 'inexistente'), null);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('2_coletor_tolera_lockfile_ausente_e_json_corrompido', async () => {
    const { listarSkillsProjeto } = await import('../template/scripts/lib/skills-projeto.mjs');

    const repo = criarRepoComSkills();
    try {
      rmSync(join(repo, 'skills-lock.json'));
      const semLock = listarSkillsProjeto(repo);
      assert.equal(semLock.possuiLockfile, false);
      assert.equal(semLock.erroLockfile, false);
      assert.equal(semLock.resumo.semLockfile, 2, 'Todas as externas devem alertar sem lockfile');

      writeFileSync(join(repo, 'skills-lock.json'), '{ json invalido', 'utf8');
      const corrompido = listarSkillsProjeto(repo);
      assert.equal(corrompido.possuiLockfile, false);
      assert.equal(corrompido.erroLockfile, true);
      assert.equal(corrompido.resumo.total, 5, 'Listagem não deve quebrar com JSON inválido');
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('3_rotas_http_skills_e_aba_no_html_respeitam_seguranca_e_teto', async () => {
    const { renderizarHtmlPainel } = await import('../template/scripts/lib/painel-html.mjs');
    const html = renderizarHtmlPainel();
    assert.match(html, /data-aba="skills"/, 'Deve conter botão da 4ª aba Skills');
    assert.match(html, /\/api\/skills/, 'Deve consultar GET /api/skills');
    assert.match(html, /\/api\/skill\?nome=/, 'Deve consultar GET /api/skill?nome=');
    assert.match(html, /definirTextoModal/, 'Deve reutilizar modal compartilhada com Copiar texto');

    const repo = criarRepoComSkills();
    let proc = null;
    try {
      const servidor = await subirPainel(repo);
      proc = servidor.proc;

      const resLista = await fetch(`${servidor.url}/api/skills`);
      assert.equal(resLista.status, 200);
      const dados = await resLista.json();
      assert.equal(dados.resumo.total, 5);
      assert.equal(dados.resumo.semLockfile, 1);

      const resSkill = await fetch(`${servidor.url}/api/skill?nome=ciclo-especificacao`);
      assert.equal(resSkill.status, 200);
      const skill = await resSkill.json();
      assert.ok(skill.conteudo.includes('Conteúdo prioritário da raiz.'));

      const resTraversal = await fetch(`${servidor.url}/api/skill?nome=../../.env`);
      assert.equal(resTraversal.status, 400);

      const resInexistente = await fetch(`${servidor.url}/api/skill?nome=nao-existe`);
      assert.equal(resInexistente.status, 400);
    } finally {
      if (proc) {
        try { proc.kill(); } catch {}
      }
      rmSync(repo, { recursive: true, force: true });
    }

    // Catraca Anti-Monólito (Artigo 14) nos módulos tocados
    const modulos = [
      'template/scripts/painel-projeto.mjs',
      'template/scripts/lib/skills-projeto.mjs',
      'template/scripts/lib/painel-script-skills.mjs',
      'template/scripts/lib/painel-html.mjs',
      'template/scripts/lib/painel-script.mjs',
      'template/scripts/lib/painel-estilos.mjs',
      'template/scripts/lib/sensores-maturidade.mjs',
    ];
    for (const arq of modulos) {
      const conteudo = readFileSync(join(raiz, arq), 'utf8');
      const uteis = contarLinhasUteisCodigo(conteudo, arq);
      assert.ok(uteis <= 350, `${arq} excedeu 350 linhas úteis (${uteis})`);
    }
  });
});
