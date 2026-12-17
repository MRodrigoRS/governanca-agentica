/**
 * ==============================================================================
 * Coletor de Métricas Git e Estimativa de Tokens — metricas-git.mjs
 * ==============================================================================
 * Zero dependências externas (Node.js ESM nativo + binário git).
 * ==============================================================================
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import {
  ehArquivoDeDocumentacaoOuGovernanca,
  ehArquivoDeTeste,
  normalizarCaminho,
} from './classificar-arquivos.mjs';

const LOCKFILES_IGNORADOS = new Set([
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'bun.lock',
  'bun.lockb',
  'cargo.lock',
  'poetry.lock',
  'uv.lock',
  'pipfile.lock',
  'composer.lock',
  'gemfile.lock',
]);

const EXTENSOES_BINARIAS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.pdf', '.zip', '.tar', '.gz', '.7z', '.rar',
  '.exe', '.dll', '.so', '.dylib', '.bin', '.wasm',
  '.mp3', '.mp4', '.wav', '.ogg', '.webm',
]);

const LIMITE_ARQUIVO_GRANDE = 350;
const LIMITE_BYTES_ARQUIVO = 1024 * 1024; // 1 MB

export function ehArquivoIgnorado(caminho) {
  const norm = normalizarCaminho(caminho);
  const nome = norm.split('/').pop() || '';
  if (!norm) return true;
  if (
    norm.startsWith('.git/') ||
    norm.startsWith('node_modules/') ||
    norm.includes('/node_modules/') ||
    norm.startsWith('dist/') ||
    norm.startsWith('build/') ||
    norm.startsWith('.next/') ||
    norm.startsWith('coverage/')
  ) {
    return true;
  }
  if (LOCKFILES_IGNORADOS.has(nome)) return true;
  const ponto = nome.lastIndexOf('.');
  if (ponto !== -1 && EXTENSOES_BINARIAS.has(nome.slice(ponto))) {
    return true;
  }
  return false;
}

export function estimarTokens(texto) {
  if (!texto || typeof texto !== 'string') return 0;
  const limpo = texto.replace(/\r\n/g, '\n');
  if (!limpo.length) return 0;
  return Math.max(1, Math.ceil(limpo.length / 4));
}

function contarLinhasUteis(texto) {
  if (!texto) return 0;
  return texto.split(/\r?\n/).filter((linha) => linha.trim().length > 0).length;
}

function classificarCategoria(caminho) {
  if (ehArquivoDeTeste(caminho)) return 'testes';
  if (ehArquivoDeDocumentacaoOuGovernanca(caminho)) return 'documentacao';
  return 'producao';
}

function executarGit(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function analisarHistoricoCommits(raizRepo, limiteCommits, autorFiltro = '') {
  const argsLog = ['log', '--no-merges'];
  if (limiteCommits > 0) argsLog.push('-n', String(limiteCommits));
  argsLog.push('--numstat', '--format=@@@%H|%aI|%an|%s');

  let saida = '';
  try {
    saida = executarGit(argsLog, raizRepo);
  } catch {
    return {
      totalCommits: 0,
      totalAutores: 0,
      autores: [],
      adicoesTotais: 0,
      remocoesTotais: 0,
      serieTemporal: [],
      evolucaoTrade: [],
      hotspots: [],
      commitsRecentes: [],
    };
  }

  const autoresMap = new Map();
  const porDia = new Map();
  const porArquivo = new Map();
  const commits = [];
  let atual = null;
  let incluirAtual = false;
  let adicoesTotais = 0;
  let remocoesTotais = 0;

  for (const linha of saida.split(/\r?\n/)) {
    if (linha.startsWith('@@@')) {
      if (atual && incluirAtual) commits.push(atual);
      const [hash, dataIso, autorBruto, ...rest] = linha.slice(3).split('|');
      const autor = autorBruto || 'Desconhecido';
      const mensagem = rest.join('|');
      const dia = (dataIso || '').slice(0, 10) || 'sem-data';
      autoresMap.set(autor, (autoresMap.get(autor) || 0) + 1);
      incluirAtual = !autorFiltro || autor === autorFiltro;
      atual = incluirAtual ? { hash, data: dataIso, dia, autor, mensagem, adicoes: 0, remocoes: 0 } : null;
      if (incluirAtual) {
        if (!porDia.has(dia)) {
          porDia.set(dia, { data: dia, commits: 0, adicoes: 0, remocoes: 0, saldo: 0 });
        }
        porDia.get(dia).commits += 1;
      }
      continue;
    }

    if (!atual || !incluirAtual || !linha.trim()) continue;
    const partes = linha.split('\t');
    if (partes.length < 3) continue;
    const [addRaw, delRaw, ...caminhoPartes] = partes;
    const caminho = caminhoPartes.join('\t');
    if (ehArquivoIgnorado(caminho)) continue;

    const add = addRaw === '-' ? 0 : Number.parseInt(addRaw, 10) || 0;
    const del = delRaw === '-' ? 0 : Number.parseInt(delRaw, 10) || 0;
    atual.adicoes += add;
    atual.remocoes += del;
    adicoesTotais += add;
    remocoesTotais += del;

    const regDia = porDia.get(atual.dia);
    regDia.adicoes += add;
    regDia.remocoes += del;
    regDia.saldo += add - del;

    if (!porArquivo.has(caminho)) {
      porArquivo.set(caminho, { caminho, alteracoes: 0, adicoes: 0, remocoes: 0 });
    }
    const regArq = porArquivo.get(caminho);
    regArq.alteracoes += 1;
    regArq.adicoes += add;
    regArq.remocoes += del;
  }

  if (atual && incluirAtual) commits.push(atual);

  const autores = Array.from(autoresMap.entries())
    .map(([nome, qtd]) => ({ nome, commits: qtd }))
    .sort((a, b) => b.commits - a.commits || a.nome.localeCompare(b.nome));
  const serieTemporal = Array.from(porDia.values()).sort((a, b) => a.data.localeCompare(b.data));
  const hotspots = Array.from(porArquivo.values())
    .sort((a, b) => b.alteracoes - a.alteracoes || b.adicoes + b.remocoes - (a.adicoes + a.remocoes))
    .slice(0, 15);

  let acumulado = 0;
  const evolucaoTrade = commits
    .slice()
    .reverse()
    .map((c, idx) => {
      const aberto = acumulado;
      const delta = c.adicoes - c.remocoes;
      const fechado = aberto + delta;
      acumulado = fechado;
      return {
        indice: idx + 1,
        hash: c.hash,
        data: c.data,
        autor: c.autor,
        mensagem: c.mensagem,
        adicoes: c.adicoes,
        remocoes: c.remocoes,
        delta,
        aberto,
        fechado,
      };
    });

  return {
    totalCommits: commits.length,
    totalAutores: autorFiltro ? (commits.length > 0 ? 1 : 0) : autores.length,
    autores,
    adicoesTotais,
    remocoesTotais,
    serieTemporal,
    evolucaoTrade,
    hotspots,
    commitsRecentes: commits.map(({ dia: _dia, ...c }) => c),
  };
}

function analisarArquivosAtuais(raizRepo) {
  const saida = executarGit(['ls-files', '-z'], raizRepo);
  const caminhos = saida.split('\0').filter(Boolean);

  const categorias = {
    producao: { arquivos: 0, linhas: 0, tokens: 0 },
    testes: { arquivos: 0, linhas: 0, tokens: 0 },
    documentacao: { arquivos: 0, linhas: 0, tokens: 0 },
  };
  const analisados = [];
  let linhasUteis = 0;
  let tokensEstimados = 0;

  for (const caminho of caminhos) {
    if (ehArquivoIgnorado(caminho)) continue;
    const completo = join(raizRepo, caminho);
    if (!existsSync(completo)) continue;

    let stat;
    try {
      stat = statSync(completo);
    } catch {
      continue;
    }
    if (!stat.isFile() || stat.size > LIMITE_BYTES_ARQUIVO) continue;

    let conteudo;
    try {
      conteudo = readFileSync(completo, 'utf8');
    } catch {
      continue;
    }
    if (conteudo.includes('\0')) continue; // binário

    const linhas = contarLinhasUteis(conteudo);
    const tokens = estimarTokens(conteudo);
    const categoria = classificarCategoria(caminho);

    linhasUteis += linhas;
    tokensEstimados += tokens;
    categorias[categoria].arquivos += 1;
    categorias[categoria].linhas += linhas;
    categorias[categoria].tokens += tokens;

    analisados.push({
      caminho,
      categoria,
      linhasUteis: linhas,
      tokensEstimados: tokens,
      acimaLimite350: categoria === 'producao' && linhas > LIMITE_ARQUIVO_GRANDE,
    });
  }

  analisados.sort((a, b) => b.tokensEstimados - a.tokensEstimados);

  return {
    totalArquivos: analisados.length,
    linhasUteis,
    tokensEstimados,
    categorias,
    topArquivos: analisados.slice(0, 20),
  };
}

export function coletarMetricasProjeto(cwd = process.cwd(), { limiteCommits = 0, autor = '' } = {}) {
  let raizRepo;
  try {
    raizRepo = executarGit(['rev-parse', '--show-toplevel'], cwd).trim();
  } catch {
    throw new Error('O diretório atual não pertence a um repositório Git válido.');
  }

  let branch = 'HEAD';
  try {
    branch = executarGit(['rev-parse', '--abbrev-ref', 'HEAD'], raizRepo).trim() || 'HEAD';
  } catch {
    branch = 'HEAD';
  }

  const autorLimpo = typeof autor === 'string' ? autor.trim() : '';
  const historico = analisarHistoricoCommits(raizRepo, limiteCommits, autorLimpo);
  const snapshot = analisarArquivosAtuais(raizRepo);

  return {
    geradoEm: new Date().toISOString(),
    autorFiltrado: autorLimpo || null,
    autores: historico.autores,
    projeto: {
      nome: basename(raizRepo),
      raiz: raizRepo,
      branch,
    },
    resumo: {
      totalCommits: historico.totalCommits,
      totalAutores: historico.totalAutores,
      totalArquivos: snapshot.totalArquivos,
      linhasUteis: snapshot.linhasUteis,
      tokensEstimados: snapshot.tokensEstimados,
      adicoesTotais: historico.adicoesTotais,
      remocoesTotais: historico.remocoesTotais,
    },
    categorias: snapshot.categorias,
    serieTemporal: historico.serieTemporal,
    evolucaoTrade: historico.evolucaoTrade,
    topArquivos: snapshot.topArquivos,
    hotspots: historico.hotspots,
    commitsRecentes: historico.commitsRecentes,
  };
}
