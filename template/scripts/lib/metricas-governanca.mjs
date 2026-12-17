/**
 * ==============================================================================
 * Coletor de Estado Vivo da Governança — metricas-governanca.mjs
 * ==============================================================================
 * Lê exclusivamente arquivos em disco (zero rede, zero dependências externas)
 * para alimentar o Painel Vivo da Governança e a saída --json.
 * ==============================================================================
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { estimarTokens } from './metricas-git.mjs';
import { analisarPreferenciasMantenedor } from './preferencias-mantenedor.mjs';
import { compararSemVer, parsearCopierAnswers } from './verificar-atualizacao.mjs';

function lerTextoSeguro(caminho) {
  if (!existsSync(caminho)) return null;
  try {
    return readFileSync(caminho, 'utf8');
  } catch {
    return null;
  }
}

function contarLinhasUteis(texto) {
  if (!texto) return 0;
  return texto.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
}

function mapearStatusMarcador(marcador) {
  const m = (marcador || '').toLowerCase();
  if (m === 'x') return 'concluida';
  if (m === '~') return 'em_andamento';
  return 'pendente';
}

function coletarRoadmap(raiz) {
  const conteudo = lerTextoSeguro(join(raiz, 'openspec', 'roadmap.md'));
  if (!conteudo) {
    return { existe: false, total: 0, concluidas: 0, emAndamento: 0, pendentes: 0, percentual: 0, fatias: [] };
  }

  const porId = new Map();
  const linhas = conteudo.split(/\r?\n/);

  for (let i = 0; i < linhas.length; i += 1) {
    const linha = linhas[i];

    // Histórico compacto: - `[x]` `fatia-01-fundacao` — Descrição
    const mLista = linha.match(/^-\s+`?\[([ xX~])\]`?\s+`?(fatia-[a-z0-9-]+)`?(?:\s*[—–-]\s*(.+))?$/i);
    if (mLista) {
      const id = mLista[2];
      if (!porId.has(id)) {
        porId.set(id, {
          id,
          titulo: id,
          status: mapearStatusMarcador(mLista[1]),
          resumo: (mLista[3] || '').trim(),
        });
      }
      continue;
    }

    // Blocos Rolling Wave: ### `[x] Concluído` — `fatia-42-...` ou ### [x] fatia-35-...
    const mBloco = linha.match(/^###\s+`?\[([ xX~])\][^`—–-]*`?\s*(?:[—–-]\s*)?`?(fatia-[a-z0-9-]+)`?/i);
    if (mBloco) {
      const id = mBloco[2];
      let resumo = '';
      for (let j = i + 1; j < Math.min(linhas.length, i + 10); j += 1) {
        if (/^###\s+/.test(linhas[j])) break;
        const mObj = linhas[j].match(/Objetivo(?:\s+de\s+Valor)?:\*\*\s*(.+)$/i);
        if (mObj) {
          resumo = mObj[1].replace(/\*\*/g, '').trim();
          break;
        }
      }
      porId.set(id, {
        id,
        titulo: id,
        status: mapearStatusMarcador(mBloco[1]),
        resumo,
      });
    }
  }

  const fatias = Array.from(porId.values());
  const concluidas = fatias.filter((f) => f.status === 'concluida').length;
  const emAndamento = fatias.filter((f) => f.status === 'em_andamento').length;
  const pendentes = fatias.filter((f) => f.status === 'pendente').length;
  const total = fatias.length;
  const percentual = total > 0 ? Math.round((concluidas / total) * 100) : 0;

  return { existe: true, total, concluidas, emAndamento, pendentes, percentual, fatias };
}

function existeSpecMarkdown(dirSpecs) {
  if (!existsSync(dirSpecs)) return false;
  try {
    const entradas = readdirSync(dirSpecs);
    for (const nome of entradas) {
      const full = join(dirSpecs, nome);
      const st = statSync(full);
      if (st.isFile() && nome.endsWith('.md')) return true;
      if (st.isDirectory() && existeSpecMarkdown(full)) return true;
    }
  } catch {
    return false;
  }
  return false;
}

function coletarDeltaAtivo(raiz) {
  const dirChanges = join(raiz, 'openspec', 'changes');
  if (!existsSync(dirChanges)) return null;

  let pastas = [];
  try {
    pastas = readdirSync(dirChanges)
      .filter((nome) => nome !== 'archive' && !nome.startsWith('.'))
      .filter((nome) => {
        try {
          return statSync(join(dirChanges, nome)).isDirectory();
        } catch {
          return false;
        }
      });
  } catch {
    return null;
  }

  if (pastas.length === 0) return null;
  pastas.sort((a, b) => {
    const aFatia = a.startsWith('fatia-') ? 0 : 1;
    const bFatia = b.startsWith('fatia-') ? 0 : 1;
    return aFatia - bFatia || b.localeCompare(a);
  });

  const slug = pastas[0];
  const dirDelta = join(dirChanges, slug);
  const artefatos = {
    proposal: existsSync(join(dirDelta, 'proposal.md')),
    design: existsSync(join(dirDelta, 'design.md')),
    specs: existeSpecMarkdown(join(dirDelta, 'specs')),
    tasks: existsSync(join(dirDelta, 'tasks.md')),
  };

  const itens = [];
  const conteudoTasks = lerTextoSeguro(join(dirDelta, 'tasks.md'));
  if (conteudoTasks) {
    for (const linha of conteudoTasks.split(/\r?\n/)) {
      const m = linha.match(/^\s*-\s+\[([ xX])\]\s+(.+)$/);
      if (m) {
        itens.push({
          texto: m[2].replace(/\*\*/g, '').trim(),
          concluida: m[1].toLowerCase() === 'x',
        });
      }
    }
  }

  const total = itens.length;
  const concluidas = itens.filter((t) => t.concluida).length;
  const pendentes = total - concluidas;
  const percentual = total > 0 ? Math.round((concluidas / total) * 100) : 0;

  let estagioAtual = 'proposal';
  if (!artefatos.proposal) estagioAtual = 'proposal';
  else if (!artefatos.design) estagioAtual = 'design';
  else if (!artefatos.specs) estagioAtual = 'specs';
  else if (!artefatos.tasks) estagioAtual = 'tasks';
  else if (total > 0 && pendentes === 0) estagioAtual = 'pronto_gate2';
  else estagioAtual = 'tasks';

  return {
    slug,
    estagioAtual,
    artefatos,
    tarefas: { total, concluidas, pendentes, percentual, itens },
  };
}

function coletarHandoff(raiz) {
  const caminho = join(raiz, '.agents', 'handoff.md');
  const conteudo = lerTextoSeguro(caminho);
  if (!conteudo) return null;

  const mStatus = conteudo.match(/\*\*Status:\*\*\s*(.+)/i);
  const mProximo = conteudo.match(/\*\*Próximo passo:\*\*\s*(.+)/i);
  let atualizadoEm = null;
  try {
    atualizadoEm = statSync(caminho).mtime.toISOString();
  } catch {
    atualizadoEm = null;
  }

  return {
    status: mStatus ? mStatus[1].trim() : 'Ativo',
    proximoPasso: mProximo ? mProximo[1].trim() : '',
    atualizadoEm,
  };
}

function coletarContextoAbertura(raiz) {
  const candidatos = [];
  if (existsSync(join(raiz, 'AGENTS.md'))) candidatos.push('AGENTS.md');
  if (existsSync(join(raiz, 'constitution.md'))) candidatos.push('constitution.md');
  else if (existsSync(join(raiz, 'template', 'constitution.md'))) candidatos.push('template/constitution.md');
  if (existsSync(join(raiz, 'docs', 'preferencias.md'))) candidatos.push('docs/preferencias.md');

  const dirRules = join(raiz, '.agents', 'rules');
  if (existsSync(dirRules)) {
    try {
      for (const nome of readdirSync(dirRules).sort()) {
        if (nome.endsWith('.md')) candidatos.push(`.agents/rules/${nome}`);
      }
    } catch {
      // ignora erro de leitura
    }
  }

  const arquivos = [];
  let totalTokens = 0;
  let totalLinhas = 0;

  for (const rel of candidatos) {
    const texto = lerTextoSeguro(join(raiz, rel));
    if (texto === null) continue;
    const linhas = contarLinhasUteis(texto);
    const tokens = estimarTokens(texto);
    totalLinhas += linhas;
    totalTokens += tokens;
    arquivos.push({ caminho: rel, linhas, tokens });
  }

  const nivel = totalTokens <= 4000 ? 'enxuto' : totalTokens <= 8000 ? 'atencao' : 'alto';
  return { totalTokens, totalLinhas, nivel, arquivos };
}

function coletarMatrizRequisitos(raiz) {
  const conteudo = lerTextoSeguro(join(raiz, 'openspec', 'matriz-requisitos.md'));
  if (!conteudo) return null;

  let total = 0;
  let entregues = 0;
  let emAndamento = 0;
  let pendentes = 0;

  for (const linha of conteudo.split(/\r?\n/)) {
    if (!/\|\s*REQ-\d+/i.test(linha)) continue;
    total += 1;
    if (/\[x\]|Entregue/i.test(linha)) entregues += 1;
    else if (/\[~\]|Em andamento/i.test(linha)) emAndamento += 1;
    else pendentes += 1;
  }

  return total > 0 ? { total, entregues, emAndamento, pendentes } : null;
}

function resolverCacheAtualizacao(raiz) {
  const caminhoGit = join(raiz, '.git');
  if (!existsSync(caminhoGit)) return null;
  try {
    const st = statSync(caminhoGit);
    if (st.isDirectory()) return join(caminhoGit, 'governanca-update-cache.json');
    if (st.isFile()) {
      const m = readFileSync(caminhoGit, 'utf8').match(/^gitdir:\s*(.+)$/m);
      if (m) return join(resolve(raiz, m[1].trim()), 'governanca-update-cache.json');
    }
  } catch {
    return null;
  }
  return null;
}

function coletarAtualizacaoPassiva(raiz) {
  const answers = lerTextoSeguro(join(raiz, '.copier-answers.yml'));
  const caminhoCache = resolverCacheAtualizacao(raiz);
  if (!answers || !caminhoCache) return null;

  const { commit } = parsearCopierAnswers(answers);
  const cacheTxt = lerTextoSeguro(caminhoCache);
  if (!commit || !cacheTxt) return null;

  try {
    const cache = JSON.parse(cacheTxt);
    if (!cache || typeof cache.ultimaTag !== 'string') return null;
    const disponivel = compararSemVer(commit, cache.ultimaTag) < 0;
    return { versaoAtual: commit, versaoMaisRecente: cache.ultimaTag, disponivel };
  } catch {
    return null;
  }
}

export function coletarMetricasGovernanca(cwd = process.cwd()) {
  const raiz = resolve(cwd);
  const payload = {
    roadmap: coletarRoadmap(raiz),
    deltaAtivo: coletarDeltaAtivo(raiz),
    handoff: coletarHandoff(raiz),
    contextoAbertura: coletarContextoAbertura(raiz),
    saude: {
      matrizRequisitos: coletarMatrizRequisitos(raiz),
      atualizacao: coletarAtualizacaoPassiva(raiz),
      preferencias: analisarPreferenciasMantenedor(raiz),
    },
  };

  const assinatura = createHash('sha1').update(JSON.stringify(payload)).digest('hex').slice(0, 12);
  return {
    geradoEm: new Date().toISOString(),
    assinatura,
    ...payload,
  };
}

const ETAPAS_VALIDAS = new Set(['roadmap', 'proposal', 'design', 'specs', 'tasks', 'gate2']);

function listarSpecsTexto(dirSpecs, prefixo = '') {
  if (!existsSync(dirSpecs)) return [];
  const partes = [];
  for (const nome of readdirSync(dirSpecs).sort()) {
    const full = join(dirSpecs, nome);
    const st = statSync(full);
    if (st.isDirectory()) {
      partes.push(...listarSpecsTexto(full, prefixo ? `${prefixo}/${nome}` : nome));
    } else if (st.isFile() && nome.endsWith('.md')) {
      const rel = prefixo ? `${prefixo}/${nome}` : nome;
      partes.push(`=== specs/${rel} ===\n\n${lerTextoSeguro(full) || ''}`);
    }
  }
  return partes;
}

export function lerConteudoEtapaPipeline(cwd = process.cwd(), nomeEtapa = '') {
  if (!ETAPAS_VALIDAS.has(nomeEtapa)) return null;
  const raiz = resolve(cwd);
  const delta = coletarDeltaAtivo(raiz);
  const slug = delta ? delta.slug : null;

  if (nomeEtapa === 'roadmap') {
    const texto = lerTextoSeguro(join(raiz, 'openspec', 'roadmap.md'));
    if (!texto) return { etapa: 'roadmap', titulo: 'Roadmap', caminho: 'openspec/roadmap.md', existe: false, conteudo: '' };
    if (slug) {
      const idx = texto.indexOf(slug);
      if (idx !== -1) {
        const inicio = Math.max(0, texto.lastIndexOf('###', idx));
        const prox = texto.indexOf('\n---', idx);
        const trecho = (prox !== -1 ? texto.slice(inicio, prox) : texto.slice(inicio)).trim();
        return { etapa: 'roadmap', titulo: `Roadmap — ${slug}`, caminho: 'openspec/roadmap.md', existe: true, conteudo: trecho };
      }
    }
    return { etapa: 'roadmap', titulo: 'Roadmap', caminho: 'openspec/roadmap.md', existe: true, conteudo: texto.slice(0, 6000) };
  }

  if (!slug) {
    return { etapa: nomeEtapa, titulo: nomeEtapa.toUpperCase(), caminho: 'openspec/changes/', existe: false, conteudo: '' };
  }

  const base = join(raiz, 'openspec', 'changes', slug);
  if (nomeEtapa === 'proposal' || nomeEtapa === 'design' || nomeEtapa === 'tasks') {
    const rel = `openspec/changes/${slug}/${nomeEtapa}.md`;
    const conteudo = lerTextoSeguro(join(base, `${nomeEtapa}.md`));
    return { etapa: nomeEtapa, titulo: `${nomeEtapa.toUpperCase()} — ${slug}`, caminho: rel, existe: conteudo !== null, conteudo: conteudo || '' };
  }

  if (nomeEtapa === 'specs') {
    const blocos = listarSpecsTexto(join(base, 'specs'));
    return { etapa: 'specs', titulo: `SPECS — ${slug}`, caminho: `openspec/changes/${slug}/specs/`, existe: blocos.length > 0, conteudo: blocos.join('\n\n') };
  }

  const relEntrega = `docs/entregas/${slug}.md`;
  const conteudoEntrega = lerTextoSeguro(join(raiz, 'docs', 'entregas', `${slug}.md`));
  return { etapa: 'gate2', titulo: `Gate 2 / Entrega — ${slug}`, caminho: relEntrega, existe: conteudoEntrega !== null, conteudo: conteudoEntrega || '' };
}
