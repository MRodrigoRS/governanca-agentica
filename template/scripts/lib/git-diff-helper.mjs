/**
 * ==============================================================================
 * Helper Portátil de Git Diff e Conteúdo — git-diff-helper.mjs
 * ==============================================================================
 * Abstrai a leitura de arquivos modificados e conteúdos entre o modo local
 * (--staged / index) e o modo CI (--ci / HEAD~1..HEAD), eliminando falsos verdes.
 * ==============================================================================
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function executarGit(cwd, args) {
  return execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
}

function possuiCommitAnterior(cwd) {
  try {
    execFileSync('git', ['rev-parse', '--verify', 'HEAD~1'], { cwd, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function parsearNameStatus(saida) {
  if (!saida) return [];
  return saida
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter((linha) => linha.length > 0)
    .map((linha) => {
      const colunas = linha.split('\t');
      const status = (colunas[0] || '').trim();
      const caminhoBruto = (colunas[colunas.length - 1] || '').trim();
      const ehRenomeacaoOuCopia = (status.startsWith('R') || status.startsWith('C')) && colunas.length >= 3;
      const arquivoAnterior = ehRenomeacaoOuCopia ? colunas[1].trim().replace(/\\/g, '/') : null;
      return {
        status,
        arquivo: caminhoBruto.replace(/\\/g, '/'),
        arquivoAnterior,
      };
    });
}

export function obterArquivosModificados(cwd = process.cwd(), modoCi = false) {
  try {
    let args = ['diff', '--cached', '--name-status'];
    if (modoCi) {
      args = possuiCommitAnterior(cwd)
        ? ['diff', '--name-status', 'HEAD~1', 'HEAD']
        : ['show', '--name-status', '--format=', 'HEAD'];
    }
    const saida = executarGit(cwd, args).trim();
    return parsearNameStatus(saida);
  } catch {
    return [];
  }
}

export function obterListaArquivosModificados(cwd = process.cwd(), modoCi = false) {
  return obterArquivosModificados(cwd, modoCi).map((item) => item.arquivo);
}

export function lerConteudoAlvo(cwd, arquivo, modoCi = false) {
  const ref = modoCi ? `HEAD:${arquivo}` : `:${arquivo}`;
  try {
    return executarGit(cwd, ['show', ref]);
  } catch {
    const caminhoFisico = join(cwd, arquivo);
    if (existsSync(caminhoFisico)) {
      try {
        return readFileSync(caminhoFisico, 'utf8');
      } catch {
        return '';
      }
    }
    return '';
  }
}

export function lerConteudoAnterior(cwd, arquivo, modoCi = false) {
  const ref = modoCi ? `HEAD~1:${arquivo}` : `HEAD:${arquivo}`;
  try {
    return executarGit(cwd, ['show', ref]);
  } catch {
    return null;
  }
}

export function obterDiffUnificadoArquivo(cwd, arquivo, modoCi = false) {
  try {
    let args = ['diff', '--cached', '-U0', '--', arquivo];
    if (modoCi) {
      args = possuiCommitAnterior(cwd)
        ? ['diff', '-U0', 'HEAD~1', 'HEAD', '--', arquivo]
        : ['show', '--format=', '-U0', 'HEAD', '--', arquivo];
    }
    return executarGit(cwd, args);
  } catch {
    return '';
  }
}

export function obterCaminhosRemovidosOuRenomeadosGit(cwd = process.cwd(), modoCi = false) {
  const removidos = new Set();
  if (modoCi && !possuiCommitAnterior(cwd)) return removidos;
  for (const item of obterArquivosModificados(cwd, modoCi)) {
    if (item.status === 'D' && item.arquivo) {
      removidos.add(item.arquivo);
    } else if (item.status.startsWith('R') && item.arquivoAnterior) {
      removidos.add(item.arquivoAnterior);
    }
  }
  return removidos;
}
