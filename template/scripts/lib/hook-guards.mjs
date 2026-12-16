/**
 * ==============================================================================
 * Guardas Determinísticos do Hook de Agente — hook-guards.mjs
 * ==============================================================================
 * Funções puras de detecção de bypass Git, comandos destrutivos, proteção de
 * `.env*` e validação de mutações de conteúdo para `hook-agente.mjs`.
 * Zero dependências externas: Node.js ESM puro.
 * ==============================================================================
 */

import { ehArquivoDeTeste, normalizarCaminho } from './classificar-arquivos.mjs';

export const FERRAMENTAS_LEITURA = new Set(['read_file', 'view_file', 'view', 'Read']);
export const MSG_BLOQUEIO_ENV =
  'A governança proíbe a leitura direta de arquivos de segredos (.env). Consulte o arquivo .env.example para obter a lista de variáveis esperadas.';

export function detectarBypassGit(comando) {
  if (!comando) return false;
  if (comando.includes('--no-verify')) return true;

  const semStrings = comando.replace(/"[^"]*"/g, '').replace(/'[^']*'/g, '');
  const ehGitCommit = /(^|\s)git\s+commit(\s|$)/i.test(semStrings);
  if (!ehGitCommit) return false;

  return /(^|\s)-[a-zA-Z]*n[a-zA-Z]*(\s|$)/.test(semStrings);
}

export function detectarComandoSensivelOuDestrutivo(comando) {
  if (!comando) return false;
  const semStrings = comando.replace(/"[^"]*"/g, '').replace(/'[^']*'/g, '');

  const ehCommitPushTagReset = /(^|\s)git\s+(commit|push|tag|reset\s+--hard)(\s|$)/i.test(semStrings);
  if (ehCommitPushTagReset) return true;

  const ehGitDestrutivo =
    /(^|\s)git\s+clean\s+(-[a-zA-Z]*f|--force)/i.test(semStrings) ||
    /(^|\s)git\s+restore\s+(\.|--staged\s+\.)/i.test(semStrings) ||
    /(^|\s)git\s+checkout\s+(--\s+)?\./i.test(semStrings);
  if (ehGitDestrutivo) return true;

  return (
    /(^|\s)(npx\s+)?prisma\s+migrate\s+reset/i.test(semStrings) ||
    /(^|\s)(npx\s+)?drizzle-kit\s+drop/i.test(semStrings) ||
    /(^|\s)supabase\s+db\s+reset/i.test(semStrings)
  );
}

export function ehLeituraDeEnv(caminho) {
  if (!caminho || typeof caminho !== 'string') return false;
  const normalizado = normalizarCaminho(caminho);
  const base = normalizado.split('/').pop();
  if (base === '.env.example' || base === '.env.template' || base === '.env.sample') {
    return false;
  }
  return base === '.env' || base.startsWith('.env.');
}

export function ehComandoLeituraEnv(comando) {
  if (!comando || typeof comando !== 'string') return false;
  const semStrings = comando.replace(/"[^"]*"/g, '').replace(/'[^']*'/g, '');
  const regex = /(^|\s)(cat|type|Get-Content|gc|more|head|tail)\s+([^\s]*\.env(?!\.(?:example|template|sample)))(\s|$)/i;
  return regex.test(comando) || regex.test(semStrings);
}

export function validarMutacaoConteudoArquivo(caminhoArquivo, conteudo) {
  if (!caminhoArquivo || typeof conteudo !== 'string') return null;

  const minusculo = normalizarCaminho(caminhoArquivo);

  // 1. Frontend: proibido location.reload (Artigo 6)
  const ehFrontend = ['.tsx', '.jsx', '.vue', '.svelte', '.html'].some((ext) => minusculo.endsWith(ext));
  if (ehFrontend) {
    if (
      conteudo.includes('location.reload(') ||
      conteudo.includes('window.location.reload(') ||
      conteudo.includes('window.location.href =')
    ) {
      return 'Violação de Padrões Frontend (Artigo 6 — Reatividade Limpa): proibido location.reload ou atualizações forçadas de tela.';
    }
  }

  // 2. Testes: proibido .only (Artigo 2)
  if (ehArquivoDeTeste(caminhoArquivo)) {
    if (conteudo.includes('.only(') || conteudo.includes('.only`') || conteudo.includes('@unittest.skip')) {
      return 'Foco Exclusivo Esquecido (Artigo 2 — Test-First): proibido usar .only em arquivos de teste.';
    }
  }

  // 3. Roadmap e Deltas do OpenSpec: proibido placeholders preguiçosos
  const ehRoadmapOuDelta =
    (minusculo.includes('openspec/roadmap/') ||
      minusculo.endsWith('openspec/roadmap.md') ||
      minusculo.includes('openspec/changes/')) &&
    minusculo.endsWith('.md');

  if (ehRoadmapOuDelta) {
    const marcadoresPreguica = [
      '<NUMERO>',
      '<TITULO_DA_FATIA>',
      '<SLUG>',
      '{{ NUMERO }}',
      '{{ TITULO_DA_FATIA }}',
      '[Descreva claramente',
      '[preencher]',
      'TODO:',
      'TBD:',
    ];
    const marcador = marcadoresPreguica.find((m) => conteudo.includes(m));
    if (marcador) {
      return `Cláusula Anti-Preguiça no Roadmap/Delta (D18 + D32): proibido gravar placeholders ou marcadores não preenchidos ('${marcador}') em artefatos do OpenSpec.`;
    }
  }

  return null;
}
