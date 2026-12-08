/**
 * ==============================================================================
 * Gerador de Prompt UI Zero-Tokens — gerar-prompt-ui.mjs
 * ==============================================================================
 * Empacota uma instrução orientativa + o código literal de 1+ arquivos
 * em .agents/prompts-ui/<slug>.txt sem gastar tokens de saída de LLM.
 * ==============================================================================
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';

const INSTRUCAO_PADRAO =
  'Redesenhe a tela abaixo mantendo exatamente todos os campos, botões, ações, modais e estados existentes. ' +
  'Eleve o design para um padrão moderno, limpo, responsivo (desktop 1280px+ e mobile 375px), com ótimo contraste ' +
  'e sem clichês genéricos de IA (sem gradientes chamativos, glows gratuitos ou cards aninhados sem função).';

function parseArgs(argv) {
  let cwd = process.cwd();
  let instrucao = INSTRUCAO_PADRAO;
  let saida = '.agents/prompts-ui/prompt-ui.txt';
  const arquivos = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--cwd' && argv[i + 1]) {
      cwd = resolve(argv[++i]);
    } else if (arg === '--instrucao' && argv[i + 1]) {
      instrucao = argv[++i];
    } else if (arg === '--saida' && argv[i + 1]) {
      saida = argv[++i];
    } else if (!arg.startsWith('--')) {
      arquivos.push(arg);
    }
  }
  return { cwd, instrucao, saida, arquivos };
}

function ehArquivoSensivel(rel) {
  const nome = basename(rel).toLowerCase();
  return nome === '.env' || nome.startsWith('.env.') || nome.endsWith('.pem') || nome.endsWith('.key');
}

function resolverSeguro(cwd, caminhoRel) {
  const abs = resolve(cwd, caminhoRel);
  const rel = relative(cwd, abs).replace(/\\/g, '/');
  if (isAbsolute(rel) || rel.startsWith('..')) {
    throw new Error(`Caminho fora da raiz do projeto não permitido: '${caminhoRel}'`);
  }
  return { abs, rel };
}

function main() {
  const { cwd, instrucao, saida, arquivos } = parseArgs(process.argv.slice(2));
  if (arquivos.length === 0) {
    console.error('Erro: informe ao menos 1 arquivo. Ex.: node scripts/gerar-prompt-ui.mjs src/tela.tsx');
    process.exit(1);
  }

  const blocos = [instrucao.trim(), ''];
  for (const arq of arquivos) {
    const { abs, rel } = resolverSeguro(cwd, arq);
    if (ehArquivoSensivel(rel)) {
      console.error(`Erro de segurança: leitura bloqueada de arquivo sensível '${rel}'.`);
      process.exit(1);
    }
    if (!existsSync(abs)) {
      console.error(`Erro: arquivo não encontrado '${rel}'.`);
      process.exit(1);
    }
    const conteudo = readFileSync(abs, 'utf8');
    blocos.push(`=== ARQUIVO: ${rel} ===`);
    blocos.push(conteudo.trimEnd());
    blocos.push('');
  }

  const { abs: absSaida, rel: relSaida } = resolverSeguro(cwd, saida);
  mkdirSync(dirname(absSaida), { recursive: true });
  writeFileSync(absSaida, blocos.join('\n') + '\n', 'utf8');
  console.log(`Prompt UI gerado com sucesso em: ${relSaida} (${arquivos.length} arquivo(s))`);
}

main();
