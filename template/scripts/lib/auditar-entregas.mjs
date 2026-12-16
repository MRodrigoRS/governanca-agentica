/**
 * ==============================================================================
 * Auditoria Determinística de Documentos de Entrega — auditar-entregas.mjs
 * ==============================================================================
 * Garante que toda fatia Via 2 arquivada no Gate 2 possua um documento
 * persistente em linguagem natural e prática sob docs/entregas/fatia-XX-*.md.
 * ==============================================================================
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extrairNomeFatiaCanonica } from './auditar-openspec.mjs';

const CABECALHOS_OBRIGATORIOS = [
  '## O que mudou na prática',
  '## Onde encontrar e como usar',
  '## Como testar na prática',
];

const MARCADORES_INCOMPLETOS = ['[preencher]', 'TODO:', 'TBD:'];

function lerEntregaNoAlvoGit(cwd, caminhoRel, modoCi) {
  const ref = modoCi ? `HEAD:${caminhoRel}` : `:${caminhoRel}`;
  try {
    return execFileSync('git', ['-c', 'core.quotePath=false', 'show', ref], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

export function auditarDocumentosDeEntrega({
  cwd = process.cwd(),
  subpastasArchiveStaged = [],
  modoCi = false,
  validarNoGit = false,
}) {
  const erros = [];
  const pastaEntregas = join(cwd, 'docs', 'entregas');
  if (!existsSync(pastaEntregas) || subpastasArchiveStaged.length === 0) {
    return erros;
  }

  const usarGit = validarNoGit && existsSync(join(cwd, '.git'));

  for (const sub of subpastasArchiveStaged) {
    const nomeFatia = extrairNomeFatiaCanonica(sub);
    if (!nomeFatia) continue;

    const caminhoRel = `docs/entregas/${nomeFatia}.md`;
    const caminhoAbs = join(pastaEntregas, `${nomeFatia}.md`);

    let conteudo = null;
    if (usarGit) {
      conteudo = lerEntregaNoAlvoGit(cwd, caminhoRel, modoCi);
    } else if (existsSync(caminhoAbs)) {
      conteudo = readFileSync(caminhoAbs, 'utf8');
    }

    if (conteudo === null) {
      const detalhe =
        usarGit && existsSync(caminhoAbs)
          ? `o arquivo '${caminhoRel}' existe no disco, mas não foi adicionado ao commit (staged)`
          : `o arquivo '${caminhoRel}' não foi criado`;
      erros.push(
        `Documento Persistente de Entrega Ausente (Fatia 32 / D60):\n` +
        `A fatia '${nomeFatia}' foi arquivada em 'openspec/changes/archive/${sub}', mas ${detalhe}.\n\n` +
        `-> Solução: Crie '${caminhoRel}' em linguagem natural e prática com as seções:\n` +
        `   ${CABECALHOS_OBRIGATORIOS.join(', ')} (mínimo 8 linhas úteis) e execute 'git add ${caminhoRel}'.`
      );
      continue;
    }

    const linhasUteis = conteudo
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const faltantes = CABECALHOS_OBRIGATORIOS.filter((cab) => !conteudo.includes(cab));
    const marcador = MARCADORES_INCOMPLETOS.find((m) => conteudo.includes(m));

    if (linhasUteis.length < 8 || faltantes.length > 0 || marcador) {
      const motivos = [];
      if (linhasUteis.length < 8) motivos.push(`apenas ${linhasUteis.length} linhas úteis (mínimo: 8)`);
      if (faltantes.length > 0) motivos.push(`seções ausentes: ${faltantes.join(', ')}`);
      if (marcador) motivos.push(`marcador pendente '${marcador}'`);

      erros.push(
        `Documento Persistente de Entrega Incompleto (Fatia 32 / D60):\n` +
        `O arquivo '${caminhoRel}' está incompleto (${motivos.join('; ')}).\n\n` +
        `-> Solução: Preencha '${caminhoRel}' em linguagem humana com o que mudou na prática, onde encontrar/como usar e como testar.`
      );
    }
  }

  return erros;
}
