import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  detectarBypassGit,
  detectarComandoSensivelOuDestrutivo,
  ehComandoLeituraEnv,
  ehEscritaDeEnv,
  validarMutacaoConteudoArquivo,
} from '../template/scripts/lib/hook-guards.mjs';
import { validarCerimoniaNoCommit } from '../template/scripts/lib/classificar-cerimonia.mjs';
import {
  verificarIntegridadeDeTestes,
  verificarLocationReload,
} from '../template/scripts/lib/sensores-codigo.mjs';

const raiz = process.cwd();
const hookScript = join(raiz, 'template', 'scripts', 'hook-agente.mjs');
const verificadorScript = join(raiz, 'template', 'scripts', 'verificar-governanca.mjs');

function criarRepoTemp(prefixo) {
  const dir = join(tmpdir(), `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "teste@exemplo.com"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "Teste"', { cwd: dir, stdio: 'ignore' });
  return dir;
}

function executarHook(subcomando, payload, cwd = raiz) {
  try {
    const stdout = execFileSync(process.execPath, [hookScript, subcomando], {
      cwd,
      input: JSON.stringify(payload || {}),
      encoding: 'utf8',
    });
    return { exitCode: 0, stdout: stdout.trim(), json: stdout.trim() ? JSON.parse(stdout) : {} };
  } catch (err) {
    return {
      exitCode: err.status ?? 1,
      stdout: err.stdout?.toString() ?? '',
      stderr: err.stderr?.toString() ?? '',
    };
  }
}

// =============================================================================
// Tarefa 1 — hook-guards.mjs (shell, .env*, bypass Git, mutações)
// =============================================================================

test('Fatia 40 T1: leitura de .env é livre e ehEscritaDeEnv exige confirmação apenas em .env reais', () => {
  const comandosLeitura = [
    'cat ".env"',
    "cat '.env'",
    'cat .env.local',
    'cat .env.production',
    'Get-Content -Path .env',
    'head -n 20 .env',
    'cat .env.example',
    'Get-Content -Path .env.template',
  ];
  for (const cmd of comandosLeitura) {
    assert.equal(ehComandoLeituraEnv(cmd), false, `Leitura deve ser permitida em: ${cmd}`);
  }

  for (const alvo of ['.env', '/app/.env.local', 'C:\\repo\\.env.production', '.env.development']) {
    assert.equal(ehEscritaDeEnv(alvo), true, `Escrita deve exigir confirmação em: ${alvo}`);
  }
  for (const exemplo of ['.env.example', '.env.template', '.env.sample', 'src/env.ts']) {
    assert.equal(ehEscritaDeEnv(exemplo), false, `Escrita deve ser livre em: ${exemplo}`);
  }
});

test('Fatia 40 T1: detectarBypassGit bloqueia git -C/-c, git.exe, LEFTHOOK=0 e cadeias sem falso positivo em git log -n', () => {
  const bypasses = [
    'git -C subpasta commit -n -m "feat: bypass"',
    'git -c core.hooksPath=/dev/null commit -m "feat: bypass"',
    'git.exe commit -n -m "feat: bypass"',
    'LEFTHOOK=0 git commit -m "feat: bypass"',
    "$env:LEFTHOOK='0'; git commit -m \"feat: bypass\"",
    'git add .;git commit -n -m "feat: bypass"',
  ];
  for (const cmd of bypasses) {
    assert.equal(detectarBypassGit(cmd), true, `Deve detectar bypass em: ${cmd}`);
  }

  // Não pode gerar falso positivo quando -n pertence a git log posterior!
  assert.equal(
    detectarBypassGit('git add -A; git commit -m "feat(x): entrega valida"; git log -n 5 --oneline'),
    false,
    'git log -n posterior ao git commit não é bypass'
  );
  assert.equal(
    detectarComandoSensivelOuDestrutivo('git -C subpasta commit -m "feat(x): entrega valida"'),
    true,
    'git -C ... commit deve continuar exigindo confirmação humana'
  );
});

test('Fatia 40 T1: validarMutacaoConteudoArquivo bloqueia location.assign/replace em .ts/.js e opcao only em testes', () => {
  const erroAssign = validarMutacaoConteudoArquivo('src/utils/nav.ts', "window.location.assign('/login');");
  assert.ok(erroAssign, 'Deve bloquear window.location.assign em .ts');

  const erroReplace = validarMutacaoConteudoArquivo('src/utils/nav.js', "location.replace('/home');");
  assert.ok(erroReplace, 'Deve bloquear location.replace em .js');

  const flagOnly = '{ ' + 'only' + ': true }';
  const erroOnly = validarMutacaoConteudoArquivo('tests/app.test.mjs', `test('caso', ${flagOnly}, () => {});`);
  assert.ok(erroOnly, 'Deve bloquear flag only do node:test');
});

// =============================================================================
// Tarefa 2 — hook-agente.mjs (PreToolUse completo, PostToolUse, PreCompact) e hooks.json
// =============================================================================

test('Fatia 40 T2: pre-tool e pre-tool-claude validam mutações em write_to_file, replace_file_content, Write e Edit', () => {
  const resAntigravity = executarHook('pre-tool', {
    toolCall: {
      name: 'write_to_file',
      args: { TargetFile: 'src/App.tsx', CodeContent: 'export function App() { location.reload(); }' },
    },
  });
  assert.equal(resAntigravity.exitCode, 0);
  assert.equal(resAntigravity.json.decision, 'deny');
  assert.match(resAntigravity.json.reason, /Reatividade Limpa/i);

  const flagOnly = '{ ' + 'only' + ': true }';
  const resClaude = executarHook('pre-tool-claude', {
    tool_name: 'Write',
    tool_input: { file_path: 'tests/a.test.mjs', content: `test('x', ${flagOnly}, () => {});` },
  });
  assert.equal(resClaude.exitCode, 2, 'pre-tool-claude deve bloquear mutação proibida com exit 2');
  assert.match(resClaude.stderr, /\.only|only/i);
});

test('Fatia 40 T2: pre-compact persiste .agents/handoff.md automaticamente sem falhar', () => {
  const dir = criarRepoTemp('test-pre-compact');
  try {
    mkdirSync(join(dir, 'openspec', 'changes', 'fatia-40-teste'), { recursive: true });
    writeFileSync(
      join(dir, 'openspec', 'changes', 'fatia-40-teste', 'tasks.md'),
      '# Tarefas\n- [x] 1. Feito\n- [ ] 2. Implementar sensor\n',
      'utf8'
    );
    writeFileSync(join(dir, 'arquivo-editado.txt'), 'conteudo\n', 'utf8');

    const res = executarHook('pre-compact', { cwd: dir }, dir);
    assert.equal(res.exitCode, 0);

    const handoffPath = join(dir, '.agents', 'handoff.md');
    assert.ok(existsSync(handoffPath), 'pre-compact deve criar .agents/handoff.md');
    const handoff = readFileSync(handoffPath, 'utf8');
    assert.match(handoff, /\*\*Status:\*\*\s*Em andamento/i);
    assert.match(handoff, /fatia-40-teste/);
    assert.match(handoff, /arquivo-editado\.txt/);
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

test('Fatia 40 T2: hooks.json (template e matriz) cobrem matchers completos, PostToolUse, PreCompact e caminho portátil', () => {
  for (const rel of ['template/.agents/hooks.json', '.agents/hooks.json']) {
    const cfg = JSON.parse(readFileSync(join(raiz, rel), 'utf8'));
    const gate = cfg['governanca-gate'];
    const matcher = gate.PreToolUse[0].matcher;
    for (const tool of ['run_command', 'Bash', 'write_to_file', 'replace_file_content', 'multi_replace_file_content', 'Write', 'Edit']) {
      assert.ok(matcher.includes(tool), `${rel} deve incluir '${tool}' no matcher de PreToolUse`);
    }
    assert.ok(Array.isArray(gate.PostToolUse) && gate.PostToolUse.length > 0, `${rel} deve declarar PostToolUse`);
    assert.ok(Array.isArray(gate.PreCompact) && gate.PreCompact.length > 0, `${rel} deve declarar PreCompact`);
  }

  // Testa execução do .agents/hooks.json da raiz tanto com cwd na raiz quanto em .agents/
  const rootCfg = JSON.parse(readFileSync(join(raiz, '.agents', 'hooks.json'), 'utf8'));
  const cmdPre = rootCfg['governanca-gate'].PreToolUse[0].hooks[0].command;
  for (const cwdTeste of [raiz, join(raiz, '.agents')]) {
    const out = execSync(cmdPre, {
      cwd: cwdTeste,
      input: JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: 'npm test' } } }),
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(out).decision, 'allow', `.agents/hooks.json deve funcionar com cwd=${cwdTeste}`);
  }
});

// =============================================================================
// Tarefa 3 — Bypass Via 2 (pasta vazia, banco/manifesto, archive simultâneo)
// =============================================================================

test('Fatia 40 T3: pasta vazia em openspec/changes/ não aprova Via 2 e banco/manifesto dispara auditoria do delta', () => {
  const dir = criarRepoTemp('test-via2-bypass');
  try {
    writeFileSync(join(dir, 'CHANGELOG.md'), '# Changelog\n\n## [Não publicado]\n', 'utf8');
    execSync('git add .', { cwd: dir, stdio: 'ignore' });
    execSync('git commit -m "chore: init"', { cwd: dir, stdio: 'ignore' });

    // Cria pasta vazia em openspec/changes/ e altera schema.prisma
    mkdirSync(join(dir, 'openspec', 'changes', 'fatia-vazia'), { recursive: true });
    mkdirSync(join(dir, 'prisma'), { recursive: true });
    writeFileSync(join(dir, 'prisma', 'schema.prisma'), 'model User { id Int @id }\n', 'utf8');
    execSync('git add prisma/schema.prisma', { cwd: dir, stdio: 'ignore' });

    const veredito = validarCerimoniaNoCommit(dir, 'feat', 'db', 'adiciona tabela de usuarios');
    assert.equal(veredito.valida, false, 'Pasta vazia em openspec/changes/ não pode aprovar Via 2');

    // Mesmo com proposal.md incompleto, commit só de banco deve disparar auditarPastaMudancaOpenSpec
    writeFileSync(join(dir, 'openspec', 'changes', 'fatia-vazia', 'proposal.md'), '# curto\n', 'utf8');
    writeFileSync(
      join(dir, 'openspec', 'roadmap.md'),
      '# Roadmap\n\n### `[~] Em Andamento` — `fatia-vazia`\n- **Objetivo de Valor:** Teste\n- **O que ENTRA:** DB\n- **O que FICA DE FORA:** Nada\n',
      'utf8'
    );
    mkdirSync(join(dir, 'docs'), { recursive: true });
    writeFileSync(join(dir, 'docs', 'arquitetura.md'), '# Arquitetura\n', 'utf8');
    execSync('git add docs/arquitetura.md', { cwd: dir, stdio: 'ignore' });

    let falhou = false;
    let stderr = '';
    try {
      execFileSync(process.execPath, [verificadorScript, '--staged'], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      falhou = true;
      stderr = err.stderr?.toString() ?? '';
    }
    assert.equal(falhou, true, 'Commit só de banco com delta incompleto deve falhar na auditoria do delta');
    assert.match(stderr, /proposal\.md|design\.md|tasks\.md|specs/i);
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

test('Fatia 40 T3: coexistence de pasta ativa e archive/ staged audita também a subpasta arquivada', () => {
  const dir = criarRepoTemp('test-archive-coexist');
  try {
    writeFileSync(join(dir, 'CHANGELOG.md'), '# Changelog\n', 'utf8');
    execSync('git add .', { cwd: dir, stdio: 'ignore' });
    execSync('git commit -m "chore: init"', { cwd: dir, stdio: 'ignore' });

    // Cria pasta ativa válida + archive/ staged com proposal.md incompleto
    const ativa = join(dir, 'openspec', 'changes', 'fatia-ativa');
    mkdirSync(join(ativa, 'specs', 'core'), { recursive: true });
    writeFileSync(join(ativa, 'proposal.md'), '## Por que\nMotivo.\n\n## O que muda\nMudanca.\n\n## Fica de Fora\nNada.\n\nLinha extra 1.\nLinha extra 2.\nLinha extra 3.\n', 'utf8');
    writeFileSync(join(ativa, 'specs', 'core', 'spec.md'), '## ADDED Requirements\n\n### Requirement: R1\nTexto.\n\n#### Scenario: S1\n- WHEN algo\n- THEN resultado\n', 'utf8');
    writeFileSync(join(ativa, 'design.md'), Array.from({ length: 20 }, (_, i) => i === 0 ? '## Contratos, Dados e Schemas' : i === 5 ? '## Interface e Estados Assíncronos' : i === 10 ? '## Regras de Negócio e Segurança' : `Detalhe técnico linha ${i}`).join('\n'), 'utf8');
    writeFileSync(join(ativa, 'tasks.md'), '- [ ] 1. Teste Vermelho\n' + Array.from({ length: 12 }, (_, i) => `Linha ${i}`).join('\n') + '\n## Roteiro de Validação Prática\n1. Rodar\n## Notas de Sessão\nOk\n', 'utf8');

    const arq = join(dir, 'openspec', 'changes', 'archive', '2026-12-16-fatia-antiga');
    mkdirSync(arq, { recursive: true });
    writeFileSync(join(arq, 'proposal.md'), '# Vazio demais\n', 'utf8');
    writeFileSync(join(arq, 'tasks.md'), '- [x] 1. Ok\n', 'utf8');

    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'app.ts'), 'export const x = 1;\n', 'utf8');
    writeFileSync(join(dir, 'CHANGELOG.md'), '# Changelog\n- item\n', 'utf8');
    mkdirSync(join(dir, 'docs', 'entregas'), { recursive: true });
    writeFileSync(
      join(dir, 'docs', 'entregas', 'fatia-antiga.md'),
      '## O que mudou na prática\nLinha 1\nLinha 2\n## Onde encontrar e como usar\nLinha 3\nLinha 4\n## Como testar na prática\nLinha 5\nLinha 6\nLinha 7\nLinha 8\n',
      'utf8'
    );
    execSync('git add .', { cwd: dir, stdio: 'ignore' });

    let falhou = false;
    let stderr = '';
    try {
      execFileSync(process.execPath, [verificadorScript, '--staged'], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      falhou = true;
      stderr = err.stderr?.toString() ?? '';
    }
    assert.equal(falhou, true, 'Deve auditar também a subpasta em archive/ mesmo havendo pasta ativa');
    assert.match(stderr, /2026-12-16-fatia-antiga/);
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

// =============================================================================
// Tarefa 4 — sensores-codigo.mjs (location.* em .ts/.js, opcao only, Anti-Mock)
// =============================================================================

test('Fatia 40 T4: verificarLocationReload detecta location.reload/assign/replace em .ts e .js', () => {
  const dir = criarRepoTemp('test-sensor-reload');
  try {
    mkdirSync(join(dir, 'src', 'utils'), { recursive: true });
    writeFileSync(join(dir, 'src', 'utils', 'nav.ts'), "export function ir() { window.location.assign('/x'); }\n", 'utf8');
    writeFileSync(join(dir, 'src', 'utils', 'reload.js'), 'export function r() { location.replace("/y"); }\n', 'utf8');
    execSync('git add .', { cwd: dir, stdio: 'ignore' });

    const res = verificarLocationReload(dir, ['src/utils/nav.ts', 'src/utils/reload.js'], false);
    assert.equal(res.erros.length, 2, 'Deve reportar violações em ambos .ts e .js');
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

test('Fatia 40 T4: verificarIntegridadeDeTestes detecta opcao only e Anti-Mock expandido (session, node:test, sinon, ORMs)', () => {
  const dir = criarRepoTemp('test-sensor-antimock');
  try {
    mkdirSync(join(dir, 'tests'), { recursive: true });
    const flagOnly = '{ ' + 'only' + ': true }';
    const casos = [
      ['tests/only.test.mjs', `import assert from 'node:assert'; test('x', ${flagOnly}, () => { assert.ok(1); });\n`, /Foco Exclusivo/i],
      ['tests/node-mock.test.mjs', "import assert from 'node:assert'; mock." + "method(prisma.user, 'findMany'); assert.ok(1);\n", /Anti-Mock/i],
      ['tests/sinon.test.ts', "import assert from 'node:assert'; sinon." + "stub(supabase, 'from'); assert.ok(1);\n", /Anti-Mock/i],
      ['tests/orms.test.ts', "import assert from 'node:assert'; vi." + "mock('typeorm'); assert.ok(1);\n", /Anti-Mock/i],
      ['tests/session.test.ts', "import assert from 'node:assert'; vi." + "spyOn(session, 'query'); assert.ok(1);\n", /Anti-Mock/i],
    ];
    for (const [arq, conteudo] of casos) {
      writeFileSync(join(dir, arq), conteudo, 'utf8');
    }
    execSync('git add .', { cwd: dir, stdio: 'ignore' });

    for (const [arq, , regexEsperado] of casos) {
      const res = verificarIntegridadeDeTestes(dir, [arq], false);
      assert.ok(res.erros.some((e) => regexEsperado.test(e)), `Deve bloquear ${arq} com padrão ${regexEsperado}`);
    }
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

// =============================================================================
// Tarefa 5 — CI de Pull Requests (template e matriz)
// =============================================================================

test('Fatia 40 T5: workflows de CI (template e matriz) auditam head.sha em PRs e matriz roda commit-msg + openspec', () => {
  const ciTemplate = readFileSync(join(raiz, 'template', '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ciTemplate, /github\.event\.pull_request\.head\.sha/, 'CI do template deve fazer checkout do head.sha em PRs');

  const ciMatriz = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ciMatriz, /github\.event\.pull_request\.head\.sha/, 'CI da matriz deve fazer checkout do head.sha em PRs');
  assert.match(ciMatriz, /validar-commit-msg\.mjs/, 'CI da matriz deve validar mensagem de commit');
  assert.match(ciMatriz, /openspec validate|validar:openspec/, 'CI da matriz deve rodar openspec validate');
});
