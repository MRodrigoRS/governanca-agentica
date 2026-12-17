/**
 * ==============================================================================
 * Leitor Enxuto de Preferências do Mantenedor — preferencias-mantenedor.mjs
 * ==============================================================================
 * Analisa `docs/preferencias.md` (zero dependências, somente leitura) contando
 * itens ativos, linhas úteis e gerando resumo compacto para o SessionStart.
 * ==============================================================================
 */

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const LIMITE_LINHAS_PREFERENCIAS = 50;
const CAMINHO_RELATIVO = 'docs/preferencias.md';

export function analisarPreferenciasMantenedor(cwd = process.cwd()) {
  const raiz = resolve(cwd);
  const caminhoCompleto = join(raiz, 'docs', 'preferencias.md');

  if (!existsSync(caminhoCompleto)) {
    return {
      existe: false,
      caminho: CAMINHO_RELATIVO,
      linhasUteis: 0,
      itensAtivos: 0,
      acimaLimite50: false,
    };
  }

  let conteudo = '';
  try {
    conteudo = readFileSync(caminhoCompleto, 'utf8');
  } catch {
    return {
      existe: false,
      caminho: CAMINHO_RELATIVO,
      linhasUteis: 0,
      itensAtivos: 0,
      acimaLimite50: false,
    };
  }

  const semComentarios = conteudo.replace(/<!--[\s\S]*?-->/g, '');
  const linhas = semComentarios.split(/\r?\n/);
  let linhasUteis = 0;
  let itensAtivos = 0;

  for (const linha of linhas) {
    const limpa = linha.trim();
    if (!limpa) continue;
    linhasUteis += 1;

    if (/^-\s+/.test(limpa) && !/^-\s+_\(ex\.:/i.test(limpa) && !limpa.includes('[preencher]')) {
      itensAtivos += 1;
    }
  }

  return {
    existe: true,
    caminho: CAMINHO_RELATIVO,
    linhasUteis,
    itensAtivos,
    acimaLimite50: linhasUteis > LIMITE_LINHAS_PREFERENCIAS,
  };
}

export function formatarResumoPreferenciasSessao(cwd = process.cwd()) {
  const info = analisarPreferenciasMantenedor(cwd);
  if (!info.existe || info.itensAtivos === 0) return '';

  const sufixoLimite = info.acimaLimite50 ? ` [AVISO: > ${LIMITE_LINHAS_PREFERENCIAS} linhas]` : '';
  return ` Preferências ativas em ${CAMINHO_RELATIVO} (${info.itensAtivos} ${info.itensAtivos === 1 ? 'item' : 'itens'}; consulte no Gate 0/1).${sufixoLimite}`;
}
