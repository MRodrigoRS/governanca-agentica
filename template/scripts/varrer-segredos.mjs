#!/usr/bin/env node

/**
 * ==============================================================================
 * Executável CLI de Varredura Cruzada de Segredos — varrer-segredos.mjs
 * ==============================================================================
 * Varre o repositório inteiro (arquivos rastreados ou no disco) comparando contra
 * os valores sensíveis de .env / .env.* locais sem jamais imprimir os segredos.
 * ==============================================================================
 */

import { resolve } from 'node:path';
import { varrerVazamentosEnv } from './lib/varrer-segredos-env.mjs';

function parseArgs(argv) {
  const opcoes = { cwd: process.cwd(), json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') opcoes.json = true;
    else if (arg === '--cwd' && argv[i + 1]) opcoes.cwd = resolve(argv[++i]);
    else if (arg.startsWith('--cwd=')) opcoes.cwd = resolve(arg.slice(6));
  }
  return opcoes;
}

const opcoes = parseArgs(process.argv.slice(2));
const relatorio = varrerVazamentosEnv(opcoes.cwd);

if (opcoes.json) {
  console.log(JSON.stringify(relatorio, null, 2));
  process.exit(relatorio.limpo ? 0 : 1);
}

if (relatorio.totalArquivosEnv === 0) {
  console.log('[governanca] Nenhum arquivo .env* privado encontrado neste diretório. Nada a comparar.');
  process.exit(0);
}

if (relatorio.limpo) {
  console.log(
    `[governanca] Varredura limpa: ${relatorio.totalSegredosMonitorados} variável(is) sensível(is) de [${relatorio.arquivosEnv.join(', ')}] verificada(s) em ${relatorio.totalArquivos} arquivo(s). Nenhum vazamento detectado.`
  );
  process.exit(0);
}

console.error(
  `[governanca] ALERTA DE VAZAMENTO (.env x Repositório): ${relatorio.vazamentos.length} ocorrência(s) encontrada(s):`
);
for (const v of relatorio.vazamentos) {
  console.error(`  - ${v.arquivo}:${v.linha} -> variável '${v.variavel}' (${v.origemEnv})`);
}
console.error('-> Remova os valores literais e referencie-os apenas via variáveis de ambiente.');
process.exit(1);
