/**
 * ==============================================================================
 * Scanner Cruzado de Segredos (.env x Repositório) — varrer-segredos-env.mjs
 * ==============================================================================
 * Lê valores sensíveis dos arquivos .env* locais (no .gitignore) e varre os
 * arquivos rastreados ou staged do repositório para detectar vazamentos literais.
 * Nunca imprime nem retorna o valor literal dos segredos.
 * ==============================================================================
 */

import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { normalizarCaminho } from './classificar-arquivos.mjs';
import { lerConteudoAlvo } from './git-diff-helper.mjs';

const PASTAS_IGNORADAS = new Set(['.git', 'node_modules', 'dist', 'build', '.next', '.nuxt', '.output', 'coverage']);
const EXTENSOES_BINARIAS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.woff', '.woff2',
  '.ttf', '.eot', '.zip', '.gz', '.tar', '.exe', '.dll', '.so', '.dylib', '.db', '.sqlite',
]);
const LOCKFILES = new Set(['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb', 'poetry.lock', 'cargo.lock']);
const VALORES_PLACEHOLDER = /^(changeme|placeholder|example|sample|dummy|test|undefined|null|none|todo|tbd|sua_chave|seu_token|your_api_key|your_secret|x+)$/i;
const PREFIXOS_VARIAVEIS_PUBLICAS = /^(NEXT_PUBLIC_|VITE_|PUBLIC_|NUXT_PUBLIC_|EXPO_PUBLIC_|ASTRO_PUBLIC_|REACT_APP_)/;

export function ehArquivoEnvMonitorado(caminho) {
  const base = normalizarCaminho(caminho).split('/').pop() || '';
  if (base === '.env.example' || base === '.env.template' || base === '.env.sample') return false;
  return base === '.env' || base.startsWith('.env.');
}

function ehValorMonitoravel(valorBruto) {
  if (!valorBruto || typeof valorBruto !== 'string') return false;
  let limpo = valorBruto.trim();
  if ((limpo.startsWith('"') && limpo.endsWith('"')) || (limpo.startsWith("'") && limpo.endsWith("'"))) {
    limpo = limpo.slice(1, -1).trim();
  }
  if (limpo.length < 8) return false;
  if (/^\d+$/.test(limpo)) return false;
  if (/^(true|false|yes|no|sim|nao|development|production|test|staging)$/i.test(limpo)) return false;
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(?:\/[^\s@]*)?$/i.test(limpo)) return false;
  if (/^(?:\$\{[^}]+\}|<[^>]+>)$/.test(limpo)) return false;
  if (VALORES_PLACEHOLDER.test(limpo)) return false;
  return limpo;
}

export function listarArquivosEnvLocais(cwd = process.cwd()) {
  const encontrados = [];
  function percorrer(dir) {
    let entradas = [];
    try {
      entradas = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entradas) {
      if (PASTAS_IGNORADAS.has(ent.name)) continue;
      const completo = join(dir, ent.name);
      if (ent.isDirectory()) {
        percorrer(completo);
      } else if (ent.isFile() && ehArquivoEnvMonitorado(ent.name)) {
        encontrados.push(relative(cwd, completo).replace(/\\/g, '/'));
      }
    }
  }
  percorrer(cwd);
  return encontrados.sort();
}

export function coletarSegredosEnv(cwd = process.cwd()) {
  const arquivosEnv = listarArquivosEnvLocais(cwd);
  const segredos = [];
  const vistos = new Set();

  for (const relEnv of arquivosEnv) {
    let conteudo = '';
    try {
      conteudo = readFileSync(join(cwd, relEnv), 'utf8');
    } catch {
      continue;
    }
    for (const linhaRaw of conteudo.split(/\r?\n/)) {
      const linha = linhaRaw.trim();
      if (!linha || linha.startsWith('#')) continue;
      const semExport = linha.startsWith('export ') ? linha.slice(7).trim() : linha;
      const idx = semExport.indexOf('=');
      if (idx <= 0) continue;
      const variavel = semExport.slice(0, idx).trim();
      if (PREFIXOS_VARIAVEIS_PUBLICAS.test(variavel)) continue;
      const valorBruto = semExport.slice(idx + 1);
      const valor = ehValorMonitoravel(valorBruto);
      if (!valor) continue;
      const chaveDedupe = `${variavel}::${valor}`;
      if (vistos.has(chaveDedupe)) continue;
      vistos.add(chaveDedupe);
      segredos.push({ variavel, valor, origemEnv: relEnv });
    }
  }

  return segredos.sort((a, b) => b.valor.length - a.valor.length);
}

function deveIgnorarArquivoVarredura(caminho) {
  const norm = normalizarCaminho(caminho);
  const base = norm.split('/').pop() || '';
  if (ehArquivoEnvMonitorado(norm)) return true;
  if (LOCKFILES.has(base)) return true;
  if (norm.split('/').some((seg) => PASTAS_IGNORADAS.has(seg))) return true;
  const ponto = base.lastIndexOf('.');
  if (ponto >= 0 && EXTENSOES_BINARIAS.has(base.slice(ponto))) return true;
  return false;
}

function listarArquivosRastreadosOuDisco(cwd) {
  try {
    const out = execSync('git ls-files --cached --others --exclude-standard', { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const lista = [...new Set(out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))];
    if (lista.length > 0) return lista;
  } catch {}

  const arquivos = [];
  function percorrer(dir) {
    let entradas = [];
    try {
      entradas = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entradas) {
      if (PASTAS_IGNORADAS.has(ent.name)) continue;
      const completo = join(dir, ent.name);
      if (ent.isDirectory()) {
        percorrer(completo);
      } else if (ent.isFile()) {
        arquivos.push(relative(cwd, completo).replace(/\\/g, '/'));
      }
    }
  }
  percorrer(cwd);
  return arquivos;
}

export function varrerVazamentosEnv(cwd = process.cwd(), { arquivosAlvo = null, usarGitConteudo = false, modoCi = false } = {}) {
  const arquivosEnv = listarArquivosEnvLocais(cwd);
  const segredos = coletarSegredosEnv(cwd);

  if (segredos.length === 0) {
    return {
      limpo: true,
      modoCiSemEnvLocal: Boolean(modoCi && arquivosEnv.length === 0),
      totalArquivos: 0,
      totalSegredosMonitorados: 0,
      totalArquivosEnv: arquivosEnv.length,
      arquivosEnv,
      vazamentos: [],
    };
  }

  const candidatos = (Array.isArray(arquivosAlvo) ? arquivosAlvo : listarArquivosRastreadosOuDisco(cwd))
    .filter((arq) => !deveIgnorarArquivoVarredura(arq));

  const vazamentos = [];
  let totalArquivos = 0;

  for (const arquivo of candidatos) {
    let conteudo = null;
    if (usarGitConteudo) {
      conteudo = lerConteudoAlvo(cwd, arquivo, modoCi);
    } else {
      const abs = join(cwd, arquivo);
      if (existsSync(abs)) {
        try {
          conteudo = readFileSync(abs, 'utf8');
        } catch {}
      }
    }
    if (typeof conteudo !== 'string' || !conteudo || conteudo.includes('\0')) continue;
    totalArquivos++;

    const linhas = conteudo.split(/\r?\n/);
    for (let i = 0; i < linhas.length; i++) {
      const linhaTexto = linhas[i];
      if (!linhaTexto) continue;
      for (const seg of segredos) {
        if (linhaTexto.includes(seg.valor)) {
          vazamentos.push({
            arquivo,
            linha: i + 1,
            variavel: seg.variavel,
            origemEnv: seg.origemEnv,
          });
        }
      }
    }
  }

  return {
    limpo: vazamentos.length === 0,
    modoCiSemEnvLocal: false,
    totalArquivos,
    totalSegredosMonitorados: segredos.length,
    totalArquivosEnv: arquivosEnv.length,
    arquivosEnv,
    vazamentos,
  };
}

export function verificarVazamentoEnvNoCommit(cwd = process.cwd(), listaArquivos = [], modoCi = false) {
  if (modoCi && listarArquivosEnvLocais(cwd).length === 0) return [];
  const relatorio = varrerVazamentosEnv(cwd, {
    arquivosAlvo: listaArquivos,
    usarGitConteudo: true,
    modoCi,
  });
  if (relatorio.limpo) return [];

  const detalhes = relatorio.vazamentos
    .map((v) => `  - ${v.arquivo}:${v.linha} (valor da variável '${v.variavel}' de '${v.origemEnv}')`)
    .join('\n');

  return [
    `Vazamento Cruzado de Segredos (.env × Repositório — Artigo 4):\n` +
      `Detectado valor literal vindo de arquivo .env* local dentro dos arquivos alterados:\n` +
      `${detalhes}\n\n` +
      `-> Solução: Substitua o valor literal por process.env.<VARIAVEL> (ou placeholder seguro em exemplos) sem expor a credencial no repositório.`,
  ];
}
