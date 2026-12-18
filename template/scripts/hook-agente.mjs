#!/usr/bin/env node

/**
 * ==============================================================================
 * Hook Nativo de Ciclo de Vida do Agente — hook-agente.mjs
 * ==============================================================================
 * Executado pelos hooks nativos de IDE/Agentes (Antigravity e Claude Code):
 * - Intercepta ferramentas antes da execução (PreToolUse) para impedir --no-verify,
 *   -n, mutações de arquivos proibidas e forçar aprovação humana em commits/pushes
 *   e comandos destrutivos (Artigo 11 / Artigo 7 / Artigo 6).
 * - Inspeciona mutações pós-edição (PostToolUse no Claude Code).
 * - Injeta diagnóstico e lembretes de contexto no início da sessão (SessionStart).
 * ==============================================================================
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { formatarTelemetriaMatriz } from './lib/auditar-matriz-requisitos.mjs';
import { formatarResumoPreferenciasSessao } from './lib/preferencias-mantenedor.mjs';
import { verificarAtualizacaoGovernanca } from './lib/verificar-atualizacao.mjs';
import {
  FERRAMENTAS_MUTACAO,
  MSG_CONFIRMACAO_ESCRITA_ENV,
  detectarBypassGit,
  detectarComandoSensivelOuDestrutivo,
  ehComandoEscritaEnv,
  ehEscritaDeEnv,
  extrairCaminhoMutacao,
  extrairConteudoMutacao,
  persistirHandoffPreCompact,
  validarMutacaoConteudoArquivo,
} from './lib/hook-guards.mjs';

function lerStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

const subcomando = process.argv[2] || 'pre-tool';
const entradaBruta = lerStdin();
let payload = {};
try {
  if (entradaBruta.trim()) {
    payload = JSON.parse(entradaBruta);
  }
} catch {
  payload = {};
}

function obterRaizProjeto(p) {
  if (p?.workspacePaths?.[0]) return p.workspacePaths[0];
  if (p?.cwd) return p.cwd;
  if (process.env.CLAUDE_PROJECT_DIR) return process.env.CLAUDE_PROJECT_DIR;
  if (existsSync(join(process.cwd(), 'openspec')) || existsSync(join(process.cwd(), 'scripts'))) {
    return process.cwd();
  }
  const pai = join(process.cwd(), '..');
  if (existsSync(join(pai, 'openspec')) || existsSync(join(pai, 'scripts'))) {
    return pai;
  }
  return process.cwd();
}

function extrairLinhaComando(p) {
  if (p?.toolCall?.args?.CommandLine) {
    return p.toolCall.args.CommandLine;
  }
  if (p?.tool_input?.command) {
    return p.tool_input.command;
  }
  if (p?.tool_input?.CommandLine) {
    return p.tool_input.CommandLine;
  }
  return '';
}

function processarPreToolAntigravity() {
  const nomeFerramenta = payload?.toolCall?.name || payload?.tool_name || payload?.tool;
  const args = payload?.toolCall?.args || payload?.tool_input || payload?.args || {};

  if (FERRAMENTAS_MUTACAO.has(nomeFerramenta)) {
    const caminho = extrairCaminhoMutacao(args);
    if (ehEscritaDeEnv(caminho)) {
      console.log(JSON.stringify({ decision: 'force_ask', reason: MSG_CONFIRMACAO_ESCRITA_ENV }));
      process.exit(0);
    }
    const conteudo = extrairConteudoMutacao(args);
    const erroMutacao = validarMutacaoConteudoArquivo(caminho, conteudo);
    if (erroMutacao) {
      console.log(JSON.stringify({ decision: 'deny', reason: erroMutacao }));
      process.exit(0);
    }
  }

  const comando = extrairLinhaComando(payload);
  if (comando) {
    if (detectarBypassGit(comando)) {
      console.log(JSON.stringify({ decision: 'deny', reason: 'A governança proíbe terminantemente o uso de --no-verify ou -n para burlar os hooks determinísticos locais (Artigo 11 / D15).' }));
      process.exit(0);
    }

    if (ehComandoEscritaEnv(comando)) {
      console.log(JSON.stringify({ decision: 'force_ask', reason: MSG_CONFIRMACAO_ESCRITA_ENV }));
      process.exit(0);
    }

    if (detectarComandoSensivelOuDestrutivo(comando)) {
      console.log(JSON.stringify({ decision: 'force_ask', reason: 'A Governança (Artigo 11 / Artigo 7) exige autorização humana explícita antes de realizar commits, pushes, tags, limpezas de árvore ou resets de banco no repositório.' }));
      process.exit(0);
    }
  }

  console.log(JSON.stringify({ decision: 'allow' }));
  process.exit(0);
}

function processarPreToolClaude() {
  const nomeFerramenta = payload?.tool_name || payload?.tool;
  const args = payload?.tool_input || {};

  if (FERRAMENTAS_MUTACAO.has(nomeFerramenta)) {
    const caminho = extrairCaminhoMutacao(args);
    if (ehEscritaDeEnv(caminho)) {
      console.log(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'ask',
          permissionDecisionReason: MSG_CONFIRMACAO_ESCRITA_ENV,
        },
      }));
      process.exit(0);
    }
    const conteudo = extrairConteudoMutacao(args);
    const erroMutacao = validarMutacaoConteudoArquivo(caminho, conteudo);
    if (erroMutacao) {
      console.error(erroMutacao);
      process.exit(2);
    }
  }

  const comando = extrairLinhaComando(payload);
  if (comando) {
    if (detectarBypassGit(comando)) {
      console.error('A governança proíbe terminantemente o uso de --no-verify ou -n para burlar os hooks determinísticos locais (Artigo 11 / D15).');
      process.exit(2);
    }

    if (ehComandoEscritaEnv(comando)) {
      console.log(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'ask',
          permissionDecisionReason: MSG_CONFIRMACAO_ESCRITA_ENV,
        },
      }));
      process.exit(0);
    }

    if (detectarComandoSensivelOuDestrutivo(comando)) {
      console.log(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'ask',
          permissionDecisionReason: 'A Governança (Artigo 11 / Artigo 7) exige autorização humana explícita antes de realizar commits, pushes, tags, limpezas de árvore ou resets de banco no repositório.',
        },
      }));
      process.exit(0);
    }
  }

  console.log(JSON.stringify({}));
  process.exit(0);
}

function processarPostToolClaude() {
  const filePath = payload?.tool_input?.file_path || payload?.tool_input?.path;
  const raiz = obterRaizProjeto(payload);
  if (filePath) {
    const caminhoCompleto = resolve(raiz, filePath);
    if (existsSync(caminhoCompleto)) {
      try {
        const conteudo = readFileSync(caminhoCompleto, 'utf8');
        const erroMutacao = validarMutacaoConteudoArquivo(filePath, conteudo);
        if (erroMutacao) {
          console.log(JSON.stringify({ decision: 'block', reason: `[GOVERNANÇA] ${erroMutacao}` }));
          process.exit(0);
        }

        if (filePath.endsWith('.mjs') || filePath.endsWith('.cjs')) {
          try {
            execFileSync(process.execPath, ['--check', caminhoCompleto], { stdio: 'pipe' });
          } catch (erroSintaxe) {
            console.log(JSON.stringify({
              decision: 'block',
              reason: `[GOVERNANÇA] Erro de sintaxe detectado em '${filePath}': ${erroSintaxe.stderr?.toString()?.trim() || erroSintaxe.message}`
            }));
            process.exit(0);
          }
        }
      } catch {}
    }
  }

  console.log(JSON.stringify({}));
  process.exit(0);
}

function resumirHandoffAvulso(raiz) {
  const arqHandoff = join(raiz, '.agents', 'handoff.md');
  if (!existsSync(arqHandoff)) return '';

  try {
    const conteudo = readFileSync(arqHandoff, 'utf8');
    if (!conteudo.trim()) return '';

    const mStatus = conteudo.match(/\*\*Status:\*\*\s*(.+)/i);
    if (mStatus && /conclu[ií]do|nenhum|limpo|inativo/i.test(mStatus[1])) {
      return '';
    }

    const mContexto = conteudo.match(/\*\*Contexto:\*\*\s*(.+)/i);
    const mPasso = conteudo.match(/\*\*Próximo passo:\*\*\s*(.+)/i);
    if (!mContexto && !mPasso) return '';

    const partes = [];
    if (mContexto) partes.push(mContexto[1].trim());
    if (mPasso) partes.push(`Próximo passo: ${mPasso[1].trim()}`);
    return ` Handoff ativo (.agents/handoff.md): ${partes.join(' | ')}.`;
  } catch {
    return '';
  }
}

function obterMensagemSessao(raiz) {
  const telemetriaMatriz = formatarTelemetriaMatriz(raiz);
  let mensagemStatus = telemetriaMatriz
    ? `Governança Agêntica Ativa. ${telemetriaMatriz}`
    : 'Governança Agêntica Ativa.';

  try {
    const atualizacao = verificarAtualizacaoGovernanca(raiz);
    if (atualizacao.temAtualizacao) {
      mensagemStatus += ` ${atualizacao.mensagem}`;
    }
  } catch {
    // Falha silenciosa em SessionStart
  }

  mensagemStatus += formatarResumoPreferenciasSessao(raiz);

  let possuiMudancaAtiva = false;

  const pastaMudancas = join(raiz, 'openspec', 'changes');
  if (existsSync(pastaMudancas)) {
    try {
      const ativas = readdirSync(pastaMudancas).filter(
        (f) => f !== 'archive' && !f.startsWith('.')
      );
      if (ativas.length > 0) {
        possuiMudancaAtiva = true;
        const resumos = [];
        for (const mudanca of ativas) {
          const arqTasks = join(pastaMudancas, mudanca, 'tasks.md');
          if (existsSync(arqTasks)) {
            try {
              const conteudo = readFileSync(arqTasks, 'utf8');
              const linhas = conteudo.split('\n');
              let total = 0;
              let concluidas = 0;
              let primeiraPendente = null;
              let proximoPasso = null;

              for (const linha of linhas) {
                const mTarefa = linha.match(/^\s*-\s*\[([ xX])\]\s*(.+)/);
                if (mTarefa) {
                  total++;
                  if (mTarefa[1].toLowerCase() === 'x') {
                    concluidas++;
                  } else if (!primeiraPendente) {
                    primeiraPendente = mTarefa[2].trim();
                  }
                }
                const mPasso = linha.match(/\*\*Próximo passo:\*\*\s*(.+)/i);
                if (mPasso && !proximoPasso) {
                  proximoPasso = mPasso[1].trim();
                }
              }

              let bloco = `${mudanca}: ${concluidas}/${total} tarefas concluídas.`;
              if (primeiraPendente) {
                bloco += ` Próxima: ${primeiraPendente}.`;
              }
              if (proximoPasso) {
                bloco += ` Próximo passo: ${proximoPasso}.`;
              }
              resumos.push(bloco);
            } catch {
              resumos.push(mudanca);
            }
          } else {
            resumos.push(mudanca);
          }
        }
        mensagemStatus += ` Mudança ativa detectada em openspec/changes/: ${resumos.join(' ')}`;
      }
    } catch {}
  }

  if (!possuiMudancaAtiva) {
    mensagemStatus += resumirHandoffAvulso(raiz);
  }

  mensagemStatus +=
    ' Lembre-se: obedeça rigorosamente a constitution.md e AGENTS.md. É proibido deduzir escopo de cabeça (Artigo 12).';

  if (mensagemStatus.length > 600) {
    mensagemStatus = mensagemStatus.slice(0, 597) + '...';
  }

  return mensagemStatus;
}

function processarSessionStart() {
  const mensagemStatus = obterMensagemSessao(obterRaizProjeto(payload));
  console.log(JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: mensagemStatus } }] }));
  process.exit(0);
}

function processarSessionStartClaude() {
  const mensagemStatus = obterMensagemSessao(obterRaizProjeto(payload));
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: mensagemStatus } }));
  process.exit(0);
}

function processarPreCompact() {
  persistirHandoffPreCompact(obterRaizProjeto(payload));
  console.log(JSON.stringify({}));
  process.exit(0);
}

switch (subcomando) {
  case 'pre-tool':
    processarPreToolAntigravity();
    break;
  case 'pre-tool-claude':
    processarPreToolClaude();
    break;
  case 'post-tool-claude':
    processarPostToolClaude();
    break;
  case 'pre-compact':
    processarPreCompact();
    break;
  case 'session-start':
    processarSessionStart();
    break;
  case 'session-start-claude':
    processarSessionStartClaude();
    break;
  default:
    console.log(JSON.stringify({ decision: 'allow' }));
    process.exit(0);
}
