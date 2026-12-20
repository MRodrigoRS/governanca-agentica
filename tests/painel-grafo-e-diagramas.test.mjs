import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contarLinhasUteisCodigo } from '../template/scripts/lib/sensores-codigo.mjs';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function criarRepoGrafo() {
  const dir = mkdtempSync(join(tmpdir(), 'painel-grafo-test-'));
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "teste@exemplo.com"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "Teste"', { cwd: dir, stdio: 'ignore' });

  // JS/TS com hub (core.mjs), entrypoints, ciclo (a.mjs <-> b.mjs), órfão e pacote externo
  mkdirSync(join(dir, 'src', 'core'), { recursive: true });
  mkdirSync(join(dir, 'src', 'ciclo'), { recursive: true });
  mkdirSync(join(dir, 'src', 'utils'), { recursive: true });
  mkdirSync(join(dir, 'pypkg', 'sub'), { recursive: true });
  mkdirSync(join(dir, 'node_modules', 'pkg-externo'), { recursive: true });
  mkdirSync(join(dir, 'dist'), { recursive: true });
  mkdirSync(join(dir, 'docs', 'conhecimento'), { recursive: true });

  writeFileSync(
    join(dir, 'src', 'core', 'index.mjs'),
    'export const CORE = 1;\n',
    'utf8'
  );
  writeFileSync(
    join(dir, 'src', 'app.ts'),
    [
      "import fs from 'node:fs';",
      "import express from 'express';",
      "import { CORE } from './core';",
      "import { helper } from './utils/helper';",
      "import { aFn } from './ciclo/a.mjs';",
      '// import { fantasma } from "./nao-existe";',
      'export function run() { return [fs, express, CORE, helper(), aFn()]; }',
    ].join('\n'),
    'utf8'
  );
  writeFileSync(
    join(dir, 'src', 'utils', 'helper.ts'),
    "import { CORE } from '../core/index.mjs';\nexport const helper = () => CORE;\n",
    'utf8'
  );
  writeFileSync(
    join(dir, 'src', 'ciclo', 'a.mjs'),
    "import { bFn } from './b.mjs';\nimport { CORE } from '../core';\nexport const aFn = () => bFn() + CORE;\n",
    'utf8'
  );
  writeFileSync(
    join(dir, 'src', 'ciclo', 'b.mjs'),
    "import { aFn } from './a.mjs';\nexport const bFn = () => aFn();\n",
    'utf8'
  );
  writeFileSync(
    join(dir, 'src', 'utils', 'solto.mjs'),
    'export const orfao = true;\n',
    'utf8'
  );

  // Python com imports relativos
  writeFileSync(join(dir, 'pypkg', '__init__.py'), '', 'utf8');
  writeFileSync(join(dir, 'pypkg', 'base.py'), 'VALOR = 42\n', 'utf8');
  writeFileSync(join(dir, 'pypkg', 'sub', '__init__.py'), '', 'utf8');
  writeFileSync(
    join(dir, 'pypkg', 'sub', 'servico.py'),
    'import os\nfrom ..base import VALOR\nfrom . import __init__\n',
    'utf8'
  );

  // Diretórios que DEVEM ser ignorados
  writeFileSync(join(dir, 'node_modules', 'pkg-externo', 'index.js'), 'export const X = 1;\n', 'utf8');
  writeFileSync(join(dir, 'dist', 'bundle.js'), "import './x';\n", 'utf8');

  // Docs com blocos mermaid (flowchart + erDiagram + comentário %%)
  writeFileSync(
    join(dir, 'docs', 'arquitetura.md'),
    [
      '# Arquitetura',
      '',
      '## 1. Contexto (C4 Nível 1)',
      '',
      '```mermaid',
      'flowchart TD',
      '    Usuario["Usuário Final"] -->|Acessa| App["Aplicação Web"]',
      '    %% comentario ignorado --> Fantasma["Nao"]',
      '    App --> DB["Banco de Dados"]',
      '```',
      '',
      '## 2. Modelo de Dados',
      '',
      '```mermaid',
      'erDiagram',
      '    USUARIO ||--o{ PEDIDO : "realiza"',
      '    USUARIO {',
      '        int id',
      '        string nome',
      '    }',
      '    PEDIDO {',
      '        int id',
      '    }',
      '```',
    ].join('\n'),
    'utf8'
  );

  writeFileSync(
    join(dir, 'docs', 'conhecimento', 'INDICE.md'),
    [
      '# Índice',
      '',
      '## 2. Grafo de Relações',
      '',
      '```mermaid',
      'flowchart LR',
      '    Indice["INDICE.md (Mapa Mestre)"]',
      '    %% C01["01 — Ignorado"] --> C02["02 — Ignorado"]',
      '```',
    ].join('\n'),
    'utf8'
  );

  execSync('git add .', { cwd: dir, stdio: 'ignore' });
  execSync('git commit -m "chore: base grafo"', { cwd: dir, stdio: 'ignore' });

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

describe('Fatia 50: Aba Mapa & Grafo no Painel Vivo (v4.36.0 / D78)', () => {
  test('1_extrator_resolve_js_ts_python_modulos_hubs_orfaos_e_ciclos', async () => {
    const { coletarGrafoSistema } = await import('../template/scripts/lib/grafo-sistema.mjs');
    const repo = criarRepoGrafo();
    try {
      const grafo = coletarGrafoSistema(repo);
      const ids = new Set(grafo.arquivos.map((a) => a.id));

      // Ignora node_modules e dist
      assert.equal(ids.has('node_modules/pkg-externo/index.js'), false);
      assert.equal(ids.has('dist/bundle.js'), false);

      // Arquivos esperados presentes
      assert.ok(ids.has('src/core/index.mjs'));
      assert.ok(ids.has('src/app.ts'));
      assert.ok(ids.has('src/utils/helper.ts'));
      assert.ok(ids.has('src/ciclo/a.mjs'));
      assert.ok(ids.has('src/ciclo/b.mjs'));
      assert.ok(ids.has('src/utils/solto.mjs'));
      assert.ok(ids.has('pypkg/base.py'));
      assert.ok(ids.has('pypkg/sub/servico.py'));

      // Arestas relativas JS/TS e Python resolvidas (sem pacotes externos/node:)
      const temAresta = (de, para) => grafo.arestasArquivos.some((e) => e.de === de && e.para === para);
      assert.equal(temAresta('src/app.ts', 'src/core/index.mjs'), true, 'Import ./core deve resolver index.mjs');
      assert.equal(temAresta('src/app.ts', 'src/utils/helper.ts'), true, 'Import sem extensão deve resolver .ts');
      assert.equal(temAresta('src/utils/helper.ts', 'src/core/index.mjs'), true);
      assert.equal(temAresta('pypkg/sub/servico.py', 'pypkg/base.py'), true, 'Import relativo Python ..base deve resolver base.py');
      assert.equal(grafo.arestasArquivos.some((e) => e.para === 'express' || e.para === 'node:fs'), false);

      // Hub, órfão e ciclo
      const core = grafo.arquivos.find((a) => a.id === 'src/core/index.mjs');
      assert.equal(core.ehHub, true, 'core/index.mjs deve ser hub');
      assert.ok(core.inDegree >= 3);

      const solto = grafo.arquivos.find((a) => a.id === 'src/utils/solto.mjs');
      assert.equal(solto.ehOrfao, true, 'solto.mjs deve ser órfão');
      assert.equal(solto.inDegree, 0);

      const a = grafo.arquivos.find((x) => x.id === 'src/ciclo/a.mjs');
      const b = grafo.arquivos.find((x) => x.id === 'src/ciclo/b.mjs');
      assert.equal(a.emCiclo, true, 'a.mjs deve estar em ciclo');
      assert.equal(b.emCiclo, true, 'b.mjs deve estar em ciclo');
      assert.ok(grafo.ciclos.length >= 1, 'Deve registrar ciclo a <-> b');

      // Agrupamento por módulos/pastas
      const modCore = grafo.modulos.find((m) => m.id === 'src/core');
      assert.ok(modCore, 'Deve agrupar pasta src/core');
      assert.ok(modCore.inDegree >= 2);
      assert.ok(grafo.arestasModulos.some((e) => e.de === 'src' && e.para === 'src/core'));
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('2_cache_mtime_e_extracao_mermaid_com_fallback_template', async () => {
    const { coletarGrafoSistema, obterAssinaturaGrafo } = await import('../template/scripts/lib/grafo-sistema.mjs');
    const repo = criarRepoGrafo();
    try {
      const g1 = coletarGrafoSistema(repo);
      const sig1 = obterAssinaturaGrafo(repo);
      const g2 = coletarGrafoSistema(repo);
      assert.equal(g1.assinatura, g2.assinatura);
      assert.equal(sig1.assinatura, g1.assinatura);
      assert.equal(g1.geradoEm, g2.geradoEm, 'Sem mudanças em disco deve retornar cache');

      // Diagramas extraídos de docs/arquitetura.md e docs/conhecimento/INDICE.md
      assert.equal(g1.diagramas.length, 3);
      const flow = g1.diagramas.find((d) => d.caminho === 'docs/arquitetura.md' && d.tipo === 'flowchart');
      assert.ok(flow);
      assert.match(flow.titulo, /Contexto/);
      assert.equal(flow.preview.suportado, true);
      assert.equal(flow.preview.nos.some((n) => n.id === 'Fantasma'), false, 'Comentário %% deve ser ignorado');
      assert.ok(flow.preview.arestas.some((e) => e.de === 'Usuario' && e.para === 'App'));

      const er = g1.diagramas.find((d) => d.tipo === 'erDiagram');
      assert.ok(er);
      assert.equal(er.preview.suportado, true);
      assert.ok(er.preview.entidades.some((e) => e.nome === 'USUARIO'));
      assert.ok(er.preview.arestas.some((e) => e.de === 'USUARIO' && e.para === 'PEDIDO'));

      const idx = g1.diagramas.find((d) => d.caminho === 'docs/conhecimento/INDICE.md');
      assert.ok(idx);
      assert.equal(idx.preview.nos.length, 1, 'Comentários %% em INDICE.md devem ser ignorados');

      // Altera arquivo em disco e confirma invalidação do cache
      const arq = join(repo, 'src', 'utils', 'solto.mjs');
      const futuro = new Date(Date.now() + 5000);
      writeFileSync(arq, "import { CORE } from '../core/index.mjs';\nexport const orfao = CORE;\n", 'utf8');
      utimesSync(arq, futuro, futuro);
      const g3 = coletarGrafoSistema(repo);
      assert.notEqual(g3.assinatura, g1.assinatura, 'Mudança em disco deve alterar assinatura');
      const soltoNovo = g3.arquivos.find((x) => x.id === 'src/utils/solto.mjs');
      assert.equal(soltoNovo.outDegree, 1);

      // Fallback para template/docs/conhecimento/INDICE.md quando ausente na raiz
      rmSync(join(repo, 'docs', 'conhecimento', 'INDICE.md'));
      mkdirSync(join(repo, 'template', 'docs', 'conhecimento'), { recursive: true });
      writeFileSync(
        join(repo, 'template', 'docs', 'conhecimento', 'INDICE.md'),
        '## Grafo Template\n```mermaid\nflowchart LR\n  T["Template"]\n```\n',
        'utf8'
      );
      const g4 = coletarGrafoSistema(repo);
      assert.ok(g4.diagramas.some((d) => d.caminho === 'template/docs/conhecimento/INDICE.md'));
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('3_rota_http_grafo_html_aba_e_catraca_anti_monolito', async () => {
    const { renderizarHtmlPainel } = await import('../template/scripts/lib/painel-html.mjs');
    const html = renderizarHtmlPainel();
    assert.match(html, /data-aba="grafo"/, 'Deve conter botão da 5ª aba Mapa & Grafo');
    assert.match(html, /Mapa &amp; Grafo/, 'Deve exibir rótulo Mapa & Grafo');
    assert.match(html, /\/api\/grafo/, 'Deve consultar GET /api/grafo');
    assert.match(html, /Copiar Mermaid/, 'Deve oferecer botão Copiar Mermaid');
    assert.match(html, /Módulos/, 'Deve alternar entre Módulos e Arquivos');
    assert.match(html, /Arquivos/, 'Deve alternar entre Módulos e Arquivos');

    const repo = criarRepoGrafo();
    let proc = null;
    try {
      const servidor = await subirPainel(repo);
      proc = servidor.proc;

      const resGrafo = await fetch(`${servidor.url}/api/grafo`);
      assert.equal(resGrafo.status, 200);
      const dados = await resGrafo.json();
      assert.equal(dados.resumo.diagramas, 3);
      assert.ok(dados.resumo.ciclos >= 1);
      assert.ok(dados.resumo.hubs >= 1);

      const resSig = await fetch(`${servidor.url}/api/grafo?apenasAssinatura=1`);
      assert.equal(resSig.status, 200);
      const sig = await resSig.json();
      assert.equal(sig.assinatura, dados.assinatura);
      assert.equal(sig.arquivos, dados.resumo.arquivos);
      assert.equal(sig.arestasArquivos, undefined, 'Modo apenasAssinatura não deve enviar listas completas');
    } finally {
      if (proc) {
        try { proc.kill(); } catch {}
      }
      rmSync(repo, { recursive: true, force: true });
    }

    const modulos = [
      'template/scripts/painel-projeto.mjs',
      'template/scripts/lib/grafo-sistema.mjs',
      'template/scripts/lib/painel-script-grafo.mjs',
      'template/scripts/lib/painel-script-diagramas.mjs',
      'template/scripts/lib/painel-estilos-grafo.mjs',
      'template/scripts/lib/painel-html.mjs',
      'template/scripts/lib/painel-script.mjs',
      'template/scripts/lib/painel-estilos.mjs',
    ];
    for (const arq of modulos) {
      const conteudo = readFileSync(join(raiz, arq), 'utf8');
      const uteis = contarLinhasUteisCodigo(conteudo, arq);
      assert.ok(uteis <= 350, `${arq} excedeu 350 linhas úteis (${uteis})`);
    }
  });
});
