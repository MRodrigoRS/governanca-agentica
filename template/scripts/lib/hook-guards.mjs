/**
 * ==============================================================================
 * Guardas Determinísticos do Hook de Agente — hook-guards.mjs
 * ==============================================================================
 * Funções puras de detecção de bypass Git, comandos destrutivos, proteção de
 * `.env*`, validação de mutações de conteúdo e persistência `PreCompact`.
 * Zero dependências externas: Node.js ESM puro.
 * ==============================================================================
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ehArquivoDeTeste, normalizarCaminho } from './classificar-arquivos.mjs';

export const FERRAMENTAS_LEITURA = new Set(['read_file', 'view_file', 'view', 'Read']);
export const FERRAMENTAS_MUTACAO = new Set([
  'write_file',
  'edit_file',
  'write_to_file',
  'replace_file_content',
  'multi_replace_file_content',
  'Write',
  'Edit',
]);
export const MSG_CONFIRMACAO_ESCRITA_ENV =
  'A governança exige autorização humana explícita antes de criar ou editar arquivos de ambiente/segredos (.env*).';

const GIT_PREFIXO = String.raw`(?:^|\s)git(?:\.exe)?(?:\s+(?:-[Cc]\s+\S+|--git-dir(?:=\S+|\s+\S+)|--work-tree(?:=\S+|\s+\S+)))*\s+`;
const REGEX_GIT_COMMIT = new RegExp(`${GIT_PREFIXO}commit(?:\\s|$)`, 'i');
const REGEX_GIT_SENSIVEL = new RegExp(`${GIT_PREFIXO}(?:commit|push|tag|reset\\s+--hard)(?:\\s|$)`, 'i');
const REGEX_GIT_CLEAN = new RegExp(`${GIT_PREFIXO}clean\\s+(?:-[a-zA-Z]*f|--force)`, 'i');
const REGEX_GIT_RESTORE = new RegExp(`${GIT_PREFIXO}restore\\s+(?:\\.|--staged\\s+\\.)`, 'i');
const REGEX_GIT_CHECKOUT = new RegExp(`${GIT_PREFIXO}checkout\\s+(?:--\\s+)?\\.`, 'i');
const REGEX_ESCRITA_SHELL_ENV = /(?:>{1,2}|\btee(?:\s+-a)?\b|\bsed\s+-i\b|\b(?:cp|mv|install|truncate)\b)[^\n]*(?:^|[\s"'/=\\])(\.env(?:\.[a-zA-Z0-9_.-]+)?)(?:$|[\s"'])/i;

export function segmentarComandosShell(comando) {
  if (!comando || typeof comando !== 'string') return [];
  const segmentos = [];
  let atual = '';
  let aspa = null;

  for (let i = 0; i < comando.length; i++) {
    const ch = comando[i];
    if (aspa) {
      atual += ch;
      if (ch === aspa && comando[i - 1] !== '\\') aspa = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      aspa = ch;
      atual += ch;
      continue;
    }
    if (ch === ';' || ch === '\n' || ch === '|') {
      if (ch === '|' && comando[i + 1] === '|') i++;
      if (atual.trim()) segmentos.push(atual.trim());
      atual = '';
      continue;
    }
    if (ch === '&' && comando[i + 1] === '&') {
      i++;
      if (atual.trim()) segmentos.push(atual.trim());
      atual = '';
      continue;
    }
    atual += ch;
  }
  if (atual.trim()) segmentos.push(atual.trim());

  return segmentos.map((bruto) => ({
    bruto,
    semStrings: bruto.replace(/"[^"]*"/g, '').replace(/'[^']*'/g, ''),
  }));
}

export function detectarBypassGit(comando) {
  if (!comando || typeof comando !== 'string') return false;
  for (const { bruto, semStrings } of segmentarComandosShell(comando)) {
    if (semStrings.includes('--no-verify')) return true;
    if (/(^|\s)(\$env:)?LEFTHOOK\s*=\s*['"]?0['"]?(\s|$)/i.test(bruto)) return true;
    if (/(^|\s)git(\.exe)?\s+.*-c\s+['"]?core\.hooksPath=/i.test(bruto)) return true;
    if (REGEX_GIT_COMMIT.test(semStrings) && /(^|\s)-[a-zA-Z]*n[a-zA-Z]*(\s|$)/.test(semStrings)) {
      return true;
    }
  }
  return false;
}

export function detectarComandoSensivelOuDestrutivo(comando) {
  if (!comando || typeof comando !== 'string') return false;
  for (const { semStrings } of segmentarComandosShell(comando)) {
    if (
      REGEX_GIT_SENSIVEL.test(semStrings) ||
      REGEX_GIT_CLEAN.test(semStrings) ||
      REGEX_GIT_RESTORE.test(semStrings) ||
      REGEX_GIT_CHECKOUT.test(semStrings) ||
      /(^|\s)(npx\s+)?prisma\s+migrate\s+reset/i.test(semStrings) ||
      /(^|\s)(npx\s+)?drizzle-kit\s+drop/i.test(semStrings) ||
      /(^|\s)supabase\s+db\s+reset/i.test(semStrings)
    ) {
      return true;
    }
  }
  return false;
}

export function ehArquivoEnvPrivado(caminho) {
  if (!caminho || typeof caminho !== 'string') return false;
  const limpo = caminho.trim().replace(/^["']|["']$/g, '');
  const normalizado = normalizarCaminho(limpo);
  const base = normalizado.split('/').pop();
  if (base === '.env.example' || base === '.env.template' || base === '.env.sample') {
    return false;
  }
  return base === '.env' || base.startsWith('.env.');
}

export function ehEscritaDeEnv(caminho) {
  return ehArquivoEnvPrivado(caminho);
}

export function ehComandoEscritaEnv(comando) {
  if (!comando || typeof comando !== 'string') return false;
  for (const { bruto } of segmentarComandosShell(comando)) {
    const match = bruto.match(REGEX_ESCRITA_SHELL_ENV);
    if (match && ehArquivoEnvPrivado(match[1])) {
      return true;
    }
  }
  return false;
}

export function ehLeituraDeEnv() {
  return false;
}

export function ehComandoLeituraEnv() {
  return false;
}

export function extrairCaminhoMutacao(args = {}) {
  return args.Path || args.TargetFile || args.AbsolutePath || args.path || args.file_path || '';
}

export function extrairConteudoMutacao(args = {}) {
  const partes = [];
  for (const chave of ['Content', 'Replacement', 'CodeContent', 'ReplacementContent', 'new_string', 'content']) {
    if (typeof args[chave] === 'string' && args[chave]) partes.push(args[chave]);
  }
  if (Array.isArray(args.Edits)) {
    for (const e of args.Edits) {
      if (typeof e?.Replacement === 'string') partes.push(e.Replacement);
    }
  }
  if (Array.isArray(args.ReplacementChunks)) {
    for (const c of args.ReplacementChunks) {
      if (typeof c?.ReplacementContent === 'string') partes.push(c.ReplacementContent);
    }
  }
  return partes.join('\n');
}

export function validarMutacaoConteudoArquivo(caminhoArquivo, conteudo) {
  if (!caminhoArquivo || typeof conteudo !== 'string') return null;

  const minusculo = normalizarCaminho(caminhoArquivo);
  const ehScriptGovernanca =
    minusculo.includes('scripts/verificar-governanca.mjs') ||
    minusculo.includes('scripts/hook-agente.mjs') ||
    minusculo.includes('scripts/lib/');

  // 1. Frontend e JS/TS de app: proibido location.reload/assign/replace (Artigo 6) e @ts-nocheck/@ts-ignore (Artigo 1)
  const ehFrontendOuJs = ['.tsx', '.jsx', '.vue', '.svelte', '.html', '.ts', '.js', '.mts', '.cts'].some((ext) =>
    minusculo.endsWith(ext)
  );
  if (ehFrontendOuJs && !ehArquivoDeTeste(caminhoArquivo) && !ehScriptGovernanca) {
    if (
      /\b(?:window\.)?location\.(?:reload|assign|replace)\s*\(/.test(conteudo) ||
      conteudo.includes('window.location.href =')
    ) {
      return 'Violação de Padrões Frontend (Artigo 6 — Reatividade Limpa): proibido location.reload, location.assign, location.replace ou atualizações forçadas de tela.';
    }
    if (!minusculo.endsWith('.d.ts') && /(?:\/\/|\/\*)\s*@ts-(?:nocheck|ignore)\b/.test(conteudo)) {
      return 'Supressão Cega de Tipagem (Artigo 1 — Tipagem Estrita): proibido @ts-nocheck ou @ts-ignore em código de produção. Corrija o tipo ou use @ts-expect-error com justificativa quando aplicável.';
    }
  }

  // 2. Testes: proibido .only, .skip ou equivalentes (Artigo 2)
  if (ehArquivoDeTeste(caminhoArquivo)) {
    if (
      conteudo.includes('.only(') ||
      conteudo.includes('.only`') ||
      /\{\s*only\s*:\s*true\s*\}/.test(conteudo)
    ) {
      return 'Foco Exclusivo Esquecido (Artigo 2 — Test-First): proibido usar .only ou { only: true } em arquivos de teste.';
    }
    if (
      /\.skip\s*\(|\.skip`|\b(?:xit|xdescribe|xtest)\s*\(|\{\s*skip\s*:\s*true\s*\}|@(?:unittest\.skip|pytest\.mark\.skip)\b/.test(
        conteudo
      )
    ) {
      return 'Teste Desativado (Artigo 2 — Proibição de Testes Mentirosos): proibido usar .skip, xit, xdescribe, { skip: true } ou @pytest.mark.skip em arquivos de teste.';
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

export function persistirHandoffPreCompact(raiz) {
  try {
    const pastaAgents = join(raiz, '.agents');
    if (!existsSync(pastaAgents)) mkdirSync(pastaAgents, { recursive: true });
    const arqHandoff = join(pastaAgents, 'handoff.md');

    let contextoManual = '';
    let proximoPassoManual = '';
    if (existsSync(arqHandoff)) {
      const atual = readFileSync(arqHandoff, 'utf8');
      const mStatus = atual.match(/\*\*Status:\*\*\s*(.+)/i);
      if (mStatus && !/conclu[ií]do|nenhum|limpo|inativo/i.test(mStatus[1])) {
        const mCtx = atual.match(/\*\*Contexto:\*\*\s*(.+)/i);
        const mProx = atual.match(/\*\*Próximo passo:\*\*\s*(.+)/i);
        if (mCtx) contextoManual = mCtx[1].trim();
        if (mProx) proximoPassoManual = mProx[1].trim();
      }
    }

    const pastaChanges = join(raiz, 'openspec', 'changes');
    let ativas = [];
    if (existsSync(pastaChanges)) {
      ativas = readdirSync(pastaChanges).filter((f) => f !== 'archive' && !f.startsWith('.'));
    }

    let arquivosGit = [];
    try {
      const saida = execFileSync('git', ['-c', 'core.quotePath=false', 'status', '--short'], {
        cwd: raiz,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      arquivosGit = saida
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 20);
    } catch {}

    const contexto =
      contextoManual ||
      (ativas.length > 0
        ? `Compactação automática com delta ativo: ${ativas.join(', ')}`
        : 'Compactação automática de sessão sem delta ativo');
    const proximoPasso =
      proximoPassoManual ||
      (ativas.length > 0
        ? `Retomar openspec/changes/${ativas[0]}/tasks.md via /retomar`
        : 'Revisar working tree e retomar tarefa atual');

    const conteudo = [
      '# Handoff de Sessão (PreCompact)',
      '',
      `- **Status:** Em andamento`,
      `- **Atualizado em:** ${new Date().toISOString()}`,
      `- **Contexto:** ${contexto}`,
      `- **Arquivos tocados:** ${arquivosGit.length > 0 ? arquivosGit.join('; ') : 'Working tree limpo'}`,
      `- **Próximo passo:** ${proximoPasso}`,
      '',
    ].join('\n');

    writeFileSync(arqHandoff, conteudo, 'utf8');
    return true;
  } catch {
    return false;
  }
}
