/**
 * ==============================================================================
 * Verificador Não-Bloqueante de Atualização da Governança — verificar-atualizacao.mjs
 * ==============================================================================
 * Lê `.copier-answers.yml`, compara `_commit` com a tag SemVer mais recente do
 * repositório matriz via `git ls-remote --tags` (timeout curto e cache de 24h
 * em `.git/governanca-update-cache.json`). Nunca lança erro nem bloqueia fluxo.
 * ==============================================================================
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const URL_MATRIZ_PADRAO = 'https://github.com/MRodrigoRS/governanca-agentica.git';
const TTL_CACHE_PADRAO_MS = 24 * 60 * 60 * 1000;
const TIMEOUT_GIT_MS = 2000;

export function parsearCopierAnswers(conteudo) {
  if (!conteudo || typeof conteudo !== 'string') {
    return { commit: null, srcPath: null };
  }

  let commit = null;
  let srcPath = null;

  for (const linha of conteudo.split(/\r?\n/)) {
    const limpa = linha.trim();
    if (!limpa || limpa.startsWith('#')) continue;

    const mCommit = limpa.match(/^_commit:\s*(.+)$/);
    if (mCommit) {
      commit = mCommit[1].trim().replace(/^["']|["']$/g, '');
      continue;
    }

    const mSrc = limpa.match(/^_src_path:\s*(.+)$/);
    if (mSrc) {
      srcPath = mSrc[1].trim().replace(/^["']|["']$/g, '');
    }
  }

  return { commit, srcPath };
}

export function normalizarOrigemGit(srcPath) {
  if (!srcPath || typeof srcPath !== 'string') return URL_MATRIZ_PADRAO;

  const limpo = srcPath.trim();
  if (limpo.startsWith('gh:')) {
    const repo = limpo.slice(3).replace(/\.git$/, '').replace(/^\/+/, '');
    return repo ? `https://github.com/${repo}.git` : URL_MATRIZ_PADRAO;
  }

  if (/^(https?:\/\/|git@|ssh:\/\/)/.test(limpo)) {
    return limpo;
  }

  return URL_MATRIZ_PADRAO;
}

export function extrairSemVer(tag) {
  if (!tag || typeof tag !== 'string') return null;

  // Aceita v4.24.0, 4.24.0, v4.12.0-1-gf230f0d, v4.25.0-alpha.1
  const match = tag.trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/);
  if (!match) return null;

  const sufixo = match[4] || '';
  const ehPreRelease = /^(alpha|beta|rc)/i.test(sufixo);

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    ehPreRelease,
    texto: `v${match[1]}.${match[2]}.${match[3]}${ehPreRelease ? `-${sufixo}` : ''}`,
  };
}

export function compararSemVer(a, b) {
  const va = typeof a === 'string' ? extrairSemVer(a) : a;
  const vb = typeof b === 'string' ? extrairSemVer(b) : b;
  if (!va || !vb) return 0;

  if (va.major !== vb.major) return va.major < vb.major ? -1 : 1;
  if (va.minor !== vb.minor) return va.minor < vb.minor ? -1 : 1;
  if (va.patch !== vb.patch) return va.patch < vb.patch ? -1 : 1;

  if (va.ehPreRelease !== vb.ehPreRelease) {
    return va.ehPreRelease ? -1 : 1;
  }
  return 0;
}

function resolverCaminhoCache(raiz) {
  const caminhoGit = join(raiz, '.git');
  if (!existsSync(caminhoGit)) return null;

  try {
    const st = statSync(caminhoGit);
    if (st.isDirectory()) {
      return join(caminhoGit, 'governanca-update-cache.json');
    }
    if (st.isFile()) {
      const conteudo = readFileSync(caminhoGit, 'utf8');
      const m = conteudo.match(/^gitdir:\s*(.+)$/m);
      if (m) {
        return join(resolve(raiz, m[1].trim()), 'governanca-update-cache.json');
      }
    }
  } catch {
    return null;
  }
  return null;
}

function lerCache(caminhoCache, agoraMs, ttlMs) {
  if (!caminhoCache || !existsSync(caminhoCache)) return null;
  try {
    const dados = JSON.parse(readFileSync(caminhoCache, 'utf8'));
    if (
      typeof dados?.ultimaChecagemMs === 'number' &&
      typeof dados?.ultimaTag === 'string' &&
      agoraMs - dados.ultimaChecagemMs < ttlMs
    ) {
      return dados.ultimaTag;
    }
  } catch {
    return null;
  }
  return null;
}

function gravarCache(caminhoCache, agoraMs, ultimaTag) {
  if (!caminhoCache || !ultimaTag) return;
  try {
    mkdirSync(resolve(caminhoCache, '..'), { recursive: true });
    writeFileSync(
      caminhoCache,
      JSON.stringify({ ultimaChecagemMs: agoraMs, ultimaTag }),
      'utf8'
    );
  } catch {
    // Falha silenciosa: cache é apenas otimização
  }
}

function selecionarMaiorTagEstavel(saidaLsRemote) {
  if (!saidaLsRemote || typeof saidaLsRemote !== 'string') return null;

  let melhor = null;
  for (const linha of saidaLsRemote.split(/\r?\n/)) {
    const m = linha.match(/refs\/tags\/([^\s^]+)$/);
    if (!m) continue;
    const parsed = extrairSemVer(m[1]);
    if (!parsed || parsed.ehPreRelease) continue;

    if (!melhor || compararSemVer(parsed, melhor) > 0) {
      melhor = parsed;
    }
  }
  return melhor ? melhor.texto : null;
}

function executarLsRemotePadrao(urlOrigem) {
  return execFileSync('git', ['ls-remote', '--tags', '--refs', urlOrigem], {
    timeout: TIMEOUT_GIT_MS,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
}

export function verificarAtualizacaoGovernanca(raiz, opcoes = {}) {
  const resultadoVazio = {
    temAtualizacao: false,
    versaoAtual: null,
    versaoMaisRecente: null,
    mensagem: '',
  };

  if (!raiz) return resultadoVazio;

  const caminhoAnswers = join(raiz, '.copier-answers.yml');
  if (!existsSync(caminhoAnswers)) return resultadoVazio;

  let answers;
  try {
    answers = parsearCopierAnswers(readFileSync(caminhoAnswers, 'utf8'));
  } catch {
    return resultadoVazio;
  }

  const versaoAtualParsed = extrairSemVer(answers.commit);
  if (!versaoAtualParsed) return resultadoVazio;

  const agoraMs = typeof opcoes.agoraMs === 'number' ? opcoes.agoraMs : Date.now();
  const ttlMs = typeof opcoes.ttlMs === 'number' ? opcoes.ttlMs : TTL_CACHE_PADRAO_MS;
  const executarLsRemote = opcoes.executarLsRemote || executarLsRemotePadrao;
  const caminhoCache = resolverCaminhoCache(raiz);

  let ultimaTag = lerCache(caminhoCache, agoraMs, ttlMs);
  if (!ultimaTag) {
    try {
      const urlOrigem = normalizarOrigemGit(answers.srcPath);
      const saida = executarLsRemote(urlOrigem);
      ultimaTag = selecionarMaiorTagEstavel(saida);
      if (ultimaTag) {
        gravarCache(caminhoCache, agoraMs, ultimaTag);
      }
    } catch {
      return resultadoVazio;
    }
  }

  if (!ultimaTag || compararSemVer(versaoAtualParsed, ultimaTag) >= 0) {
    return resultadoVazio;
  }

  const versaoAtual = versaoAtualParsed.texto;
  return {
    temAtualizacao: true,
    versaoAtual,
    versaoMaisRecente: ultimaTag,
    mensagem: `Atualização da Governança disponível: ${versaoAtual} → ${ultimaTag} (use /atualizar-governanca ou uvx copier update).`,
  };
}
