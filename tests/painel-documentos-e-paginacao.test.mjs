import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

// PNG válido mínimo 1x1 pixel
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

function criarRepoComDocsEPrints() {
  const dir = mkdtempSync(join(tmpdir(), 'painel-docs-test-'));
  execFileSync('git', ['init'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Teste'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'teste@exemplo.com'], { cwd: dir });

  mkdirSync(join(dir, 'docs', 'entregas'), { recursive: true });
  mkdirSync(join(dir, 'docs', 'conhecimento'), { recursive: true });
  mkdirSync(join(dir, 'docs', 'relatorios', 'entregas', 'fatia-01-base', 'prints'), { recursive: true });
  mkdirSync(join(dir, 'docs', 'relatorios', 'auditoria-seguranca', '2026-12-17'), { recursive: true });
  mkdirSync(join(dir, 'openspec', 'specs', 'demo'), { recursive: true });

  writeFileSync(join(dir, 'README.md'), '# Projeto Demo\n', 'utf8');
  writeFileSync(join(dir, 'docs', 'arquitetura.md'), '# Arquitetura Real\nDiagrama C4.\n', 'utf8');
  writeFileSync(join(dir, 'docs', 'entregas', 'fatia-01-base.md'), '# Entrega 01\nO que mudou.\n', 'utf8');
  writeFileSync(join(dir, 'docs', 'conhecimento', '01-dominio.md'), '# Domínio\nRegras.\n', 'utf8');
  writeFileSync(join(dir, 'openspec', 'project.md'), '# Contexto do Projeto\n## 2. Stack Tecnológica\nNode.js\n', 'utf8');
  writeFileSync(join(dir, 'openspec', 'specs', 'demo', 'spec.md'), '# Spec Demo\n', 'utf8');
  writeFileSync(join(dir, 'docs', 'relatorios', 'entregas', 'fatia-01-base', 'prints', 'desktop.png'), PNG_1X1);
  writeFileSync(join(dir, 'docs', 'relatorios', 'auditoria-seguranca', '2026-12-17', '00-resumo-executivo.md'), '# Auditoria AppSec\nSem vulnerabilidades.\n', 'utf8');
  writeFileSync(join(dir, '.env'), 'SEGREDO_SUPER_CONFIDENCIAL=12345\n', 'utf8');

  execFileSync('git', ['add', 'README.md', 'docs/arquitetura.md'], { cwd: dir });
  execFileSync('git', ['commit', '-m', 'chore: init'], { cwd: dir });
  return dir;
}

describe('Fatia 45: Aba Documentos & Prints e Paginação no Mapa de Fatias (v4.31.0 / D73)', () => {
  test('1_indexacao_e_leitura_segura_documentos_e_prints_whitelist', async () => {
    const {
      listarDocumentosEPrints,
      lerDocumentoSeguro,
      lerImagemSegura,
    } = await import('../template/scripts/lib/documentos-projeto.mjs');

    const repo = criarRepoComDocsEPrints();
    try {
      const indice = listarDocumentosEPrints(repo);
      assert.ok(indice.documentos.some((d) => d.caminho === 'docs/arquitetura.md' && d.grupo === 'Essenciais'));
      assert.ok(indice.documentos.some((d) => d.caminho === 'openspec/project.md' && d.grupo === 'Essenciais'));
      assert.ok(indice.documentos.some((d) => d.caminho === 'docs/entregas/fatia-01-base.md' && d.grupo === 'Entregas'));
      assert.ok(indice.documentos.some((d) => d.caminho === 'docs/relatorios/auditoria-seguranca/2026-12-17/00-resumo-executivo.md' && d.grupo === 'Relatórios'));
      assert.ok(indice.documentos.some((d) => d.caminho === 'docs/conhecimento/01-dominio.md' && d.grupo === 'Conhecimento'));
      assert.ok(indice.documentos.some((d) => d.caminho === 'openspec/specs/demo/spec.md' && d.grupo === 'Governança'));
      assert.ok(!indice.documentos.some((d) => d.caminho.includes('.env')), '.env nunca pode aparecer no índice');

      assert.equal(indice.prints.length, 1);
      assert.equal(indice.prints[0].caminho, 'docs/relatorios/entregas/fatia-01-base/prints/desktop.png');

      const docOk = lerDocumentoSeguro(repo, 'docs/arquitetura.md');
      assert.ok(docOk && docOk.conteudo.includes('Arquitetura Real'));

      assert.equal(lerDocumentoSeguro(repo, '.env'), null, 'Leitura de .env deve ser bloqueada');
      assert.equal(lerDocumentoSeguro(repo, '../.env'), null, 'Path traversal deve ser bloqueado');

      const imgOk = lerImagemSegura(repo, 'docs/relatorios/entregas/fatia-01-base/prints/desktop.png');
      assert.ok(imgOk && imgOk.mimeType === 'image/png' && imgOk.buffer.length > 10);
      assert.equal(lerImagemSegura(repo, '.env'), null, 'Imagem fora da whitelist deve ser bloqueada');
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('2_rotas_http_documentos_documento_e_imagem_com_bloqueio_path_traversal', async () => {
    const repo = criarRepoComDocsEPrints();
    try {
      const proc = spawn(
        process.execPath,
        [join(dirTemplate, 'scripts', 'painel-projeto.mjs'), '--no-open', '--port', '0', '--cwd', repo],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );
      try {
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

        const rLista = await fetch(`${url}/api/documentos`);
        assert.equal(rLista.status, 200);
        const lista = await rLista.json();
        assert.ok(lista.documentos.length >= 4);
        assert.equal(lista.prints.length, 1);

        const rDoc = await fetch(`${url}/api/documento?caminho=${encodeURIComponent('docs/arquitetura.md')}`);
        assert.equal(rDoc.status, 200);
        const doc = await rDoc.json();
        assert.match(doc.conteudo, /Arquitetura Real/);

        const rBloq = await fetch(`${url}/api/documento?caminho=${encodeURIComponent('../../.env')}`);
        assert.equal(rBloq.status, 400, 'Path traversal em /api/documento deve retornar 400');

        const rImg = await fetch(
          `${url}/api/imagem?caminho=${encodeURIComponent('docs/relatorios/entregas/fatia-01-base/prints/desktop.png')}`
        );
        assert.equal(rImg.status, 200);
        assert.equal(rImg.headers.get('content-type'), 'image/png');

        const rImgBloq = await fetch(`${url}/api/imagem?caminho=${encodeURIComponent('.env')}`);
        assert.equal(rImgBloq.status, 400, 'Imagem fora da whitelist deve retornar 400');

        await fetch(`${url}/api/encerrar`, { method: 'POST' });
        await new Promise((resolve) => proc.on('exit', resolve));
      } finally {
        proc.kill();
      }
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  test('3_interface_terceira_aba_paginador_10_itens_e_teto_350_linhas', async () => {
    const { renderizarHtmlPainel } = await import('../template/scripts/lib/painel-html.mjs');
    const html = renderizarHtmlPainel();

    assert.match(html, /Documentos &amp; Prints|Documentos & Prints/, 'Deve conter 3ª aba Documentos & Prints');
    assert.match(html, /\/api\/documentos/, 'Deve consultar /api/documentos');
    assert.match(html, /\/api\/documento\?caminho=/, 'Deve consultar /api/documento');
    assert.match(html, /\/api\/imagem\?caminho=/, 'Deve consultar /api/imagem');
    assert.match(html, /ITENS_POR_PAGINA\s*=\s*10/, 'Mapa de Fatias deve paginar de 10 em 10');
    assert.match(html, /Anterior/, 'Paginador deve conter botão Anterior');
    assert.match(html, /Próxima/, 'Paginador deve conter botão Próxima');
    assert.match(html, /filtro-grupo-docs/, 'Aba Documentos deve conter caixa de combinação para filtrar tipos de documentos');
    assert.match(html, /Relatórios/, 'Combobox deve incluir o tipo Relatórios');
    assert.match(html, /abrirModalDocumento/, 'Clique em documento deve abrir em modal');

    const modulos = [
      join(dirTemplate, 'scripts', 'painel-projeto.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'documentos-projeto.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-script-docs.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-script.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-estilos.mjs'),
      join(dirTemplate, 'scripts', 'lib', 'painel-html.mjs'),
    ];
    for (const arq of modulos) {
      assert.ok(existsSync(arq), `Módulo deve existir: ${arq}`);
      const linhasUteis = readFileSync(arq, 'utf8').split(/\r?\n/).filter((l) => l.trim().length > 0).length;
      assert.ok(linhasUteis <= 350, `${arq} excedeu 350 linhas úteis (${linhasUteis})`);
    }
  });
});
