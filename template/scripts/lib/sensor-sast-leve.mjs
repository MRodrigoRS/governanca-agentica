/**
 * ==============================================================================
 * Sensor SAST Leve Determinístico — sensor-sast-leve.mjs
 * ==============================================================================
 * Bloqueia padrões de execução arbitrária e XSS direto de altíssima confiança
 * em código de produção (eval, new Function, dangerouslySetInnerHTML, v-html=),
 * aceitando válvula formal `governanca:sast-justificado: <motivo >= 15 chars>`.
 * ==============================================================================
 */

import { ehArquivoDeProducao, ehArquivoDeTeste } from './classificar-arquivos.mjs';
import { lerConteudoAlvo } from './git-diff-helper.mjs';

const EXTENSOES_SAST = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.svelte'];
const REGEX_VALVULA_SAST = /governanca:sast-justificado:\s*(.{15,})/i;

export const PADROES_SAST_LEVE = [
  { nome: 'eval(', regex: /\beval\s*\(/ },
  { nome: 'new Function(', regex: /\bnew\s+Function\s*\(/ },
  { nome: 'dangerouslySetInnerHTML', regex: /\bdangerouslySetInnerHTML\b/ },
  { nome: 'v-html=', regex: /\bv-html\s*=/ },
];

export function verificarSastLeve(cwd, listaArquivos, modoCi = false) {
  const erros = [];
  const valvulas = [];

  for (const arq of listaArquivos) {
    const min = (arq || '').toLowerCase().replace(/\\/g, '/');
    if (ehArquivoDeTeste(arq) || min.endsWith('.d.ts')) continue;
    if (min.startsWith('template/scripts/') || min.startsWith('scripts/')) continue;
    if (!ehArquivoDeProducao(arq) || !EXTENSOES_SAST.some((ext) => min.endsWith(ext))) continue;

    const conteudo = lerConteudoAlvo(cwd, arq, modoCi);
    if (!conteudo) continue;

    const encontrados = PADROES_SAST_LEVE.filter((p) => p.regex.test(conteudo)).map((p) => p.nome);
    if (encontrados.length === 0) continue;

    const matchValvula = conteudo.match(REGEX_VALVULA_SAST);
    if (matchValvula) {
      valvulas.push({
        tipo: 'governanca:sast-justificado',
        arquivo: arq,
        motivo: matchValvula[1].trim(),
      });
      continue;
    }

    erros.push(
      `Violação de Segurança SAST Leve (Artigo 7 — OWASP Top 10):\n` +
      `O arquivo de produção '${arq}' contém padrão perigoso (${encontrados.join(', ')}).\n` +
      `-> Solução: Remova execução dinâmica/HTML cru ou sanitize rigorosamente (ex.: DOMPurify) e documente a exceção com '// governanca:sast-justificado: <motivo com >= 15 caracteres>'.`
    );
  }

  return { erros, valvulas };
}
