#!/usr/bin/env node
/**
 * Sincronizador SemVer exclusivo do repositório matriz (`governanca-agentica`).
 * Atualiza atomicamente os 9 ponteiros de versão (nunca distribuído em `template/`).
 *
 * Uso:
 *   npm run versao -- 4.38.0
 *   npm run versao -- 4.38.0 --dry-run
 *   npm run versao -- --check
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REGEX_SEMVER = /^\d+\.\d+\.\d+$/;

export const ALVOS_VERSAO = [
  {
    arquivo: 'package.json',
    regras: [
      {
        nome: 'package.json "version"',
        regex: /("version"\s*:\s*")\d+\.\d+\.\d+(")/,
        substituir: (v) => `$1${v}$2`,
      },
    ],
  },
  {
    arquivo: 'template/constitution.md',
    regras: [
      {
        nome: 'cabeçalho governanca:inicio',
        regex: /(<!--\s*governanca:inicio v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: 'template/AGENTS.md',
    regras: [
      {
        nome: 'cabeçalho governanca:inicio',
        regex: /(<!--\s*governanca:inicio v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: 'template/openspec/project.md.jinja',
    regras: [
      {
        nome: 'Governança vX.Y.Z',
        regex: /(Governança v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: 'template/.agents/skills/inicializar-stack/references/catalogo-stacks.md',
    regras: [
      {
        nome: 'título Governança vX.Y.Z',
        regex: /(Governança v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: 'AGENTS.md',
    regras: [
      {
        nome: 'Governança vX.Y.Z na raiz',
        regex: /(Governança v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: 'README.md',
    regras: [
      {
        nome: 'badge Governança%20vX.Y.Z',
        regex: /(Governança%20v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: '00_INDICE_E_DECISOES.md',
    regras: [
      {
        nome: 'status Versão vX.Y.Z Estável',
        regex: /(Versão v)\d+\.\d+\.\d+(\s+Estável)/,
        substituir: (v) => `$1${v}$2`,
      },
      {
        nome: 'faixa v4.1.x–vX.Y.Z',
        regex: /(v4\.1\.x–v)\d+\.\d+\.\d+/,
        substituir: (v) => `$1${v}`,
      },
    ],
  },
  {
    arquivo: 'CHANGELOG.md',
    regras: [
      {
        nome: 'título Changelog (vX.Y.Z)',
        regex: /(# Changelog — Governança Agêntica \(v)\d+\.\d+\.\d+(\))/,
        substituir: (v) => `$1${v}$2`,
      },
    ],
  },
];

export function validarSemVer(versao) {
  return typeof versao === 'string' && REGEX_SEMVER.test(versao.trim());
}

export function sincronizarVersaoMatriz(raiz, versaoAlvo, { dryRun = false, check = false } = {}) {
  const erros = [];
  const alterados = [];
  const divergentes = [];
  let versao = versaoAlvo ? versaoAlvo.trim() : null;

  if (check) {
    const caminhoPkg = join(raiz, 'package.json');
    if (!existsSync(caminhoPkg)) {
      return { ok: false, versao: null, alterados, divergentes, erros: ['Arquivo package.json não encontrado.'] };
    }
    versao = JSON.parse(readFileSync(caminhoPkg, 'utf8')).version;
  }

  if (!validarSemVer(versao)) {
    return {
      ok: false,
      versao,
      alterados,
      divergentes,
      erros: [`Versão SemVer inválida: '${versaoAlvo ?? ''}'. Use o formato X.Y.Z (ex.: 4.38.0).`],
    };
  }

  const planoEscrita = [];
  for (const alvo of ALVOS_VERSAO) {
    const abs = join(raiz, alvo.arquivo);
    if (!existsSync(abs)) {
      erros.push(`Arquivo obrigatório ausente: ${alvo.arquivo}`);
      continue;
    }
    const original = readFileSync(abs, 'utf8');
    let atualizado = original;
    for (const regra of alvo.regras) {
      if (!regra.regex.test(atualizado)) {
        erros.push(`Marcador '${regra.nome}' não encontrado em ${alvo.arquivo}`);
        continue;
      }
      atualizado = atualizado.replace(regra.regex, regra.substituir(versao));
    }
    if (atualizado !== original) {
      if (check) {
        divergentes.push(alvo.arquivo);
      } else {
        alterados.push(alvo.arquivo);
        planoEscrita.push({ abs, conteudo: atualizado });
      }
    }
  }

  if (erros.length > 0 || (check && divergentes.length > 0)) {
    return { ok: false, versao, alterados, divergentes, erros };
  }

  if (!check && !dryRun) {
    for (const item of planoEscrita) {
      writeFileSync(item.abs, item.conteudo, 'utf8');
    }
  }

  return { ok: true, versao, alterados, divergentes, erros };
}

function executarCli(argv) {
  const args = argv.slice(2);
  const check = args.includes('--check');
  const dryRun = args.includes('--dry-run');
  const versao = args.find((a) => !a.startsWith('--')) || null;

  if (!check && !versao) {
    console.error('Uso: npm run versao -- <X.Y.Z> [--dry-run] | npm run versao -- --check');
    process.exit(1);
  }

  const res = sincronizarVersaoMatriz(process.cwd(), versao, { dryRun, check });
  if (!res.ok) {
    for (const err of res.erros) console.error(`[ERRO] ${err}`);
    for (const div of res.divergentes) console.error(`[DIVERGENTE] ${div} não está sincronizado com v${res.versao}`);
    process.exit(1);
  }

  if (check) {
    console.log(`[VERSÃO] OK: todos os ${ALVOS_VERSAO.length} arquivos estão sincronizados em v${res.versao}.`);
    return;
  }

  const prefixo = dryRun ? '[DRY-RUN]' : '[VERSÃO]';
  console.log(`${prefixo} v${res.versao} — ${res.alterados.length} arquivo(s) ${dryRun ? 'seriam atualizados' : 'atualizados'}:`);
  for (const arq of res.alterados) console.log(`  - ${arq}`);
}

const ehExecucaoDireta = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (ehExecucaoDireta) {
  executarCli(process.argv);
}
