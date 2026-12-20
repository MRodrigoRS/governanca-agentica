/**
 * ==============================================================================
 * Painel Web Local de Métricas Git e Tokens — painel-projeto.mjs
 * ==============================================================================
 * Uso:
 *   node scripts/painel-projeto.mjs [--no-open] [--port=0] [--lan] [--https|--no-https] [--json] [--cwd=.]
 * ==============================================================================
 */

import http from 'node:http';
import https from 'node:https';
import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { coletarMetricasProjeto } from './lib/metricas-git.mjs';
import { coletarMetricasGovernanca, lerConteudoEtapaPipeline } from './lib/metricas-governanca.mjs';
import { lerDocumentoSeguro, lerImagemSegura, listarDocumentosEPrints } from './lib/documentos-projeto.mjs';
import { lerSkillSegura, listarSkillsProjeto } from './lib/skills-projeto.mjs';
import { coletarGrafoSistema, obterAssinaturaGrafo } from './lib/grafo-sistema.mjs';
import { renderizarHtmlPainel } from './lib/painel-html.mjs';
import { gerarCertificadoAutoassinado, selecionarIpLan } from './lib/certificado-local.mjs';
import { varrerVazamentosEnv } from './lib/varrer-segredos-env.mjs';

function parseArgs(argv) {
  const opcoes = { abrir: true, porta: 0, json: false, lan: false, https: null, cwd: process.cwd() };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--no-open') opcoes.abrir = false;
    else if (arg === '--json') opcoes.json = true;
    else if (arg === '--lan') opcoes.lan = true;
    else if (arg === '--https') opcoes.https = true;
    else if (arg === '--no-https') opcoes.https = false;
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

function ehIpLoopback(ip = '') {
  const limpo = String(ip || '').replace(/^::ffff:/, '');
  return limpo === '127.0.0.1' || limpo === '::1' || limpo === 'localhost';
}

export function iniciarServidorPainel({
  cwd = process.cwd(),
  porta = 0,
  abrir = true,
  lan = false,
  https: usarHttpsOpt = null,
} = {}) {
  const html = renderizarHtmlPainel();
  const hostBind = lan ? '0.0.0.0' : '127.0.0.1';
  const usarHttps = usarHttpsOpt === null ? lan : Boolean(usarHttpsOpt);
  const ipLan = lan ? selecionarIpLan(networkInterfaces()) : null;
  let urlLanAtiva = null;
  let servidor = null;

  const manipularRequisicao = (req, res) => {
    const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
    const url = urlObj.pathname;

    if (req.method === 'GET' && url === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }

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

    if (req.method === 'GET' && url === '/api/skills') {
      try {
        responderJson(res, 200, listarSkillsProjeto(cwd));
      } catch (erro) {
        responderJson(res, 500, { erro: erro.message || 'Falha ao listar skills.' });
      }
      return;
    }

    if (req.method === 'GET' && url === '/api/skill') {
      const nome = urlObj.searchParams.get('nome') || '';
      const skill = lerSkillSegura(cwd, nome);
      if (!skill) {
        responderJson(res, 400, { erro: 'Skill inválida ou fora da whitelist.' });
        return;
      }
      responderJson(res, 200, skill);
      return;
    }

    if (req.method === 'GET' && url === '/api/grafo') {
      try {
        const apenasAssinatura = urlObj.searchParams.get('apenasAssinatura') === '1';
        const dados = apenasAssinatura ? obterAssinaturaGrafo(cwd) : coletarGrafoSistema(cwd);
        responderJson(res, 200, dados);
      } catch (erro) {
        responderJson(res, 500, { erro: erro.message || 'Falha ao gerar grafo do sistema.' });
      }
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

    if (req.method === 'POST' && url === '/api/varrer-segredos') {
      try {
        const relatorio = varrerVazamentosEnv(cwd);
        responderJson(res, 200, relatorio);
      } catch (erro) {
        responderJson(res, 500, { erro: erro.message || 'Falha ao varrer segredos do repositório.' });
      }
      return;
    }

    if (req.method === 'POST' && url === '/api/encerrar') {
      if (lan && !ehIpLoopback(req.socket?.remoteAddress)) {
        responderJson(res, 403, { erro: 'Encerramento remoto bloqueado. Encerre apenas a partir do computador local.' });
        return;
      }
      responderJson(res, 200, { encerrando: true });
      setTimeout(() => {
        servidor?.closeAllConnections?.();
        servidor?.close(() => process.exit(0));
        setTimeout(() => process.exit(0), 150).unref();
      }, 50);
      return;
    }

    responderJson(res, 404, { erro: 'Rota não encontrada.' });
  };

  if (usarHttps) {
    const ipsCert = ['127.0.0.1'];
    if (ipLan) ipsCert.push(ipLan);
    const credenciais = gerarCertificadoAutoassinado({ ips: ipsCert });
    servidor = https.createServer(credenciais, manipularRequisicao);
  } else {
    servidor = http.createServer(manipularRequisicao);
  }

  servidor.on('error', (erro) => {
    if (erro?.code === 'EADDRINUSE' && porta !== 0) {
      porta = 0;
      servidor.listen(0, hostBind);
      return;
    }
    throw erro;
  });

  servidor.listen(porta, hostBind, () => {
    const endereco = servidor.address();
    const portaReal = typeof endereco === 'object' && endereco ? endereco.port : porta;
    const protocolo = usarHttps ? 'https' : 'http';
    const urlLocal = `${protocolo}://127.0.0.1:${portaReal}`;
    console.log(`[governanca] Painel do projeto ativo em ${urlLocal}`);
    if (lan) {
      urlLanAtiva = ipLan ? `${protocolo}://${ipLan}:${portaReal}` : `${protocolo}://0.0.0.0:${portaReal}`;
      console.log(`[governanca] Acesso na rede local (Wi-Fi/celular): ${urlLanAtiva}`);
      if (usarHttps) {
        console.log(
          '[governanca] Certificado local autoassinado ativo: no celular, aceite o aviso inicial ("Avançado -> Continuar").'
        );
      }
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
