/**
 * ==============================================================================
 * Auditoria Determinística de Documentos de Entrega — auditar-entregas.mjs
 * ==============================================================================
 * Garante que toda fatia Via 2 arquivada no Gate 2 possua um documento
 * persistente em linguagem natural e prática sob docs/entregas/fatia-XX-*.md.
 * ==============================================================================
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extrairNomeFatiaCanonica } from './auditar-openspec.mjs';

const CABECALHOS_OBRIGATORIOS = [
  '## O que mudou na prática',
  '## Onde encontrar e como usar',
  '## Como testar na prática',
];

const MARCADORES_INCOMPLETOS = ['[preencher]', 'TODO:', 'TBD:'];

export function auditarDocumentosDeEntrega({ cwd = process.cwd(), subpastasArchiveStaged = [] }) {
  const erros = [];
  const pastaEntregas = join(cwd, 'docs', 'entregas');
  if (!existsSync(pastaEntregas) || subpastasArchiveStaged.length === 0) {
    return erros;
  }

  for (const sub of subpastasArchiveStaged) {
    const nomeFatia = extrairNomeFatiaCanonica(sub);
    if (!nomeFatia) continue;

    const caminhoRel = `docs/entregas/${nomeFatia}.md`;
    const caminhoAbs = join(pastaEntregas, `${nomeFatia}.md`);

    if (!existsSync(caminhoAbs)) {
      erros.push(
        `Documento Persistente de Entrega Ausente (Fatia 32 / D60):\n` +
        `A fatia '${nomeFatia}' foi arquivada em 'openspec/changes/archive/${sub}', mas o arquivo '${caminhoRel}' não foi criado.\n\n` +
        `-> Solução: Crie '${caminhoRel}' em linguagem natural e prática com as seções:\n` +
        `   ${CABECALHOS_OBRIGATORIOS.join(', ')} (mínimo 8 linhas úteis) e execute 'git add ${caminhoRel}'.`
      );
      continue;
    }

    const conteudo = readFileSync(caminhoAbs, 'utf8');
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
