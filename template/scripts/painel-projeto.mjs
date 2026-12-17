/**
 * ==============================================================================
 * Painel Web Local de Métricas Git e Tokens — painel-projeto.mjs
 * ==============================================================================
 * Uso:
 *   node scripts/painel-projeto.mjs [--no-open] [--port=0] [--json] [--cwd=.]
 * ==============================================================================
 */

import http from 'node:http';
import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { coletarMetricasProjeto } from './lib/metricas-git.mjs';
import { coletarMetricasGovernanca, lerConteudoEtapaPipeline } from './lib/metricas-governanca.mjs';
import { lerDocumentoSeguro, lerImagemSegura, listarDocumentosEPrints } from './lib/documentos-projeto.mjs';
import { renderizarHtmlPainel } from './lib/painel-html.mjs';

function parseArgs(argv) {
  const opcoes = { abrir: true, porta: 0, json: false, lan: false, cwd: process.cwd() };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--no-open') opcoes.abrir = false;
    else if (arg === '--json') opcoes.json = true;
    else if (arg === '--lan') opcoes.lan = true;
    else if (arg.startsWith('--port=')) opcoes.porta = Number.parseInt(arg.slice(7), 10) || 0;
    else if (arg === '--port' && argv[i + 1]) {
      opcoes.porta = Number.parseInt(argv[i + 1], 10) || 0;
      i += 1;
    } else if (arg.startsWith('--cwd=')) opcoes.cwd = arg.slice(6) || process.cwd();
    else if (arg === '--cwd' && argv[i + 1]) {
      opcoes.cwd = argv[i + 1] || process.cwd();
      i += 1;
    }
  }
  return opcoes;
}

function abrirNavegador(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Fallback silencioso: usuário pode abrir a URL impressa no terminal
  }
}

function responderJson(res, status, dados) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(dados));
}

function detectarIpLan() {
  try {
    const ifaces = networkInterfaces();
    for (const lista of Object.values(ifaces)) {
      if (!Array.isArray(lista)) continue;
      for (const item of lista) {
        if (item.family === 'IPv4' && !item.internal && item.address) {
          return item.address;
        }
      }
    }
  } catch {
    return null;
  }
  return null;
}

function ehIpLoopback(ip = '') {
  const limpo = String(ip || '').replace(/^::ffff:/, '');
  return limpo === '127.0.0.1' || limpo === '::1' || limpo === 'localhost';
}

export function iniciarServidorPainel({ cwd = process.cwd(), porta = 0, abrir = true, lan = false } = {}) {
  const html = renderizarHtmlPainel();
  const hostBind = lan ? '0.0.0.0' : '127.0.0.1';
  let urlLanAtiva = null;

  const servidor = http.createServer((req, res) => {
    const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
    const url = urlObj.pathname;

    if (req.method === 'GET' && url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
      return;
    }

    if (req.method === 'GET' && url === '/api/etapa') {
      const nome = urlObj.searchParams.get('nome') || '';
      const etapa = lerConteudoEtapaPipeline(cwd, nome);
      if (!etapa) {
        responderJson(res, 400, { erro: 'Etapa inválida. Use: roadmap, proposal, design, specs, tasks ou gate2.' });
        return;
      }
      responderJson(res, 200, etapa);
      return;
    }

    if (req.method === 'GET' && url === '/api/documentos') {
      try {
        responderJson(res, 200, listarDocumentosEPrints(cwd));
      } catch (erro) {
        responderJson(res, 500, { erro: erro.message || 'Falha ao listar documentos.' });
      }
      return;
    }

    if (req.method === 'GET' && url === '/api/documento') {
      const caminho = urlObj.searchParams.get('caminho') || '';
      const doc = lerDocumentoSeguro(cwd, caminho);
      if (!doc) {
        responderJson(res, 400, { erro: 'Documento inválido ou fora da whitelist.' });
        return;
      }
      responderJson(res, 200, doc);
      return;
    }

    if (req.method === 'GET' && url === '/api/imagem') {
      const caminho = urlObj.searchParams.get('caminho') || '';
      const img = lerImagemSegura(cwd, caminho);
      if (!img) {
        responderJson(res, 400, { erro: 'Imagem inválida ou fora da whitelist.' });
        return;
      }
      res.writeHead(200, { 'Content-Type': img.mimeType, 'Cache-Control': 'no-store' });
      res.end(img.buffer);
      return;
    }

    if (req.method === 'GET' && url === '/api/governanca') {
      try {
        const governanca = coletarMetricasGovernanca(cwd);
        responderJson(res, 200, governanca);
      } catch (erro) {
        responderJson(res, 500, { erro: erro.message || 'Falha ao ler estado da governança.' });
      }
      return;
    }

    if (req.method === 'GET' && url === '/api/metricas') {
      try {
        const autor = urlObj.searchParams.get('autor') || '';
        const metricas = {
          ...coletarMetricasProjeto(cwd, { autor }),
          governanca: coletarMetricasGovernanca(cwd),
          redeLan: urlLanAtiva,
        };
        responderJson(res, 200, metricas);
      } catch (erro) {
        responderJson(res, 500, { erro: erro.message || 'Falha ao ler repositório Git.' });
      }
      return;
    }

    if (req.method === 'POST' && url === '/api/encerrar') {
      if (lan && !ehIpLoopback(req.socket?.remoteAddress)) {
        responderJson(res, 403, { erro: 'Encerramento remoto bloqueado. Encerre apenas a partir do computador local.' });
        return;
      }
      responderJson(res, 200, { encerrando: true });
      setTimeout(() => servidor.close(() => process.exit(0)), 50);
      return;
    }

    responderJson(res, 404, { erro: 'Rota não encontrada.' });
  });

  servidor.listen(porta, hostBind, () => {
    const endereco = servidor.address();
    const portaReal = typeof endereco === 'object' && endereco ? endereco.port : porta;
    const urlLocal = `http://127.0.0.1:${portaReal}`;
    console.log(`[governanca] Painel do projeto ativo em ${urlLocal}`);
    if (lan) {
      const ipLan = detectarIpLan();
      urlLanAtiva = ipLan ? `http://${ipLan}:${portaReal}` : `http://0.0.0.0:${portaReal}`;
      console.log(`[governanca] Acesso na rede local (Wi-Fi/celular): ${urlLanAtiva}`);
    }
    console.log('[governanca] Pressione Ctrl+C ou use o botão "Encerrar servidor" na página para sair.');
    if (abrir) abrirNavegador(urlLocal);
  });

  return servidor;
}

const opcoes = parseArgs(process.argv.slice(2));
if (opcoes.json) {
  try {
    const metricas = {
      ...coletarMetricasProjeto(opcoes.cwd),
      governanca: coletarMetricasGovernanca(opcoes.cwd),
    };
    console.log(JSON.stringify(metricas, null, 2));
  } catch (erro) {
    console.error(`[governanca] Erro: ${erro.message}`);
    process.exit(1);
  }
} else {
  iniciarServidorPainel(opcoes);
}
