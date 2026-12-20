/**
 * ==============================================================================
 * Extrator Determinístico de Grafo e Diagramas — grafo-sistema.mjs
 * ==============================================================================
 * Varre imports relativos JS/TS e Python, agrupa por módulos/pastas, detecta
 * hubs, órfãos e ciclos (DFS), mantém cache leve por assinatura de mtime e
 * extrai blocos `mermaid` de docs/arquitetura.md e docs/conhecimento/INDICE.md.
 * Zero dependências externas (Node.js ESM nativo).
 * ==============================================================================
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const DIRS_IGNORADOS = new Set([
  'node_modules', '.git', 'dist', 'build', 'coverage',
  '.next', '.nuxt', '.venv', 'venv', '__pycache__', 'target', '.godot', 'tmp',
]);

const EXTS_JS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx']);
const EXTS_RESOLUCAO_JS = ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.jsx'];
const cachePorCwd = new Map();

const normPosix = (p) => String(p || '').replace(/\\/g, '/');

function ehArquivoTeste(rel) {
  return /(^|\/)(tests?|__tests__)\/|\.(test|spec)\.[cm]?[jt]sx?$|(^|\/)test_[^/]+\.py$/i.test(rel);
}

function listarArquivosCodigo(cwd, dirAtual = cwd, saida = []) {
  let entradas = [];
  try {
    entradas = readdirSync(dirAtual, { withFileTypes: true });
  } catch {
    return saida;
  }
  for (const ent of entradas) {
    if (ent.isSymbolicLink()) continue;
    const completo = path.join(dirAtual, ent.name);
    if (ent.isDirectory()) {
      if (!DIRS_IGNORADOS.has(ent.name)) listarArquivosCodigo(cwd, completo, saida);
      continue;
    }
    if (!ent.isFile()) continue;
    const ext = path.extname(ent.name).toLowerCase();
    if (EXTS_JS.has(ext) || ext === '.py') {
      saida.push({ rel: normPosix(path.relative(cwd, completo)), abs: completo, ext });
    }
  }
  return saida;
}

function listarDocsDiagramas(cwd) {
  const candidatos = ['docs/arquitetura.md'];
  if (existsSync(path.join(cwd, 'docs', 'conhecimento', 'INDICE.md'))) {
    candidatos.push('docs/conhecimento/INDICE.md');
  } else if (existsSync(path.join(cwd, 'template', 'docs', 'conhecimento', 'INDICE.md'))) {
    candidatos.push('template/docs/conhecimento/INDICE.md');
  }
  return candidatos
    .map((rel) => ({ rel, abs: path.join(cwd, rel) }))
    .filter((item) => existsSync(item.abs));
}

function calcularAssinatura(arquivosCodigo, docsDiagramas) {
  const hash = createHash('sha1');
  for (const item of [...arquivosCodigo, ...docsDiagramas].sort((a, b) => a.rel.localeCompare(b.rel))) {
    try {
      const st = statSync(item.abs);
      hash.update(`${item.rel}:${st.mtimeMs}:${st.size}\n`);
    } catch {
      hash.update(`${item.rel}:missing\n`);
    }
  }
  return hash.digest('hex').slice(0, 16);
}

function resolverImportJs(origemRel, especificador, mapaIds) {
  if (!especificador || (!especificador.startsWith('./') && !especificador.startsWith('../'))) return null;
  const limpo = especificador.split('?')[0].split('#')[0];
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(origemRel), limpo));
  if (mapaIds.has(base)) return base;
  for (const ext of EXTS_RESOLUCAO_JS) {
    if (mapaIds.has(base + ext)) return base + ext;
  }
  for (const ext of EXTS_RESOLUCAO_JS) {
    const idx = path.posix.join(base, `index${ext}`);
    if (mapaIds.has(idx)) return idx;
  }
  return null;
}

function resolverImportPython(origemRel, pontos, modulo, nomes, mapaIds) {
  let dir = path.posix.dirname(origemRel);
  for (let i = 1; i < pontos.length; i += 1) dir = path.posix.dirname(dir);
  const alvos = [];
  if (modulo) {
    const base = path.posix.normalize(path.posix.join(dir, modulo.replace(/\./g, '/')));
    alvos.push(`${base}.py`, `${base}/__init__.py`);
  } else {
    for (const nome of nomes.split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
      const base = path.posix.normalize(path.posix.join(dir, nome));
      alvos.push(`${base}.py`, `${base}/__init__.py`);
    }
  }
  return alvos.filter((cand) => mapaIds.has(cand));
}

function extrairImports(origemRel, ext, conteudo, mapaIds) {
  const destinos = new Set();
  if (ext === '.py') {
    const linhas = conteudo.split(/\r?\n/);
    for (const linha of linhas) {
      const l = linha.trim();
      if (!l || l.startsWith('#')) continue;
      const m = l.match(/^from\s+(\.+)([A-Za-z0-9_.]*)\s+import\s+(.+)$/);
      if (m) {
        for (const r of resolverImportPython(origemRel, m[1], m[2], m[3], mapaIds)) {
          if (r !== origemRel) destinos.add(r);
        }
      }
    }
    return [...destinos];
  }
  const semComentarios = conteudo
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  const regexes = [
    /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /\b(?:require|import)\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of regexes) {
    let m;
    while ((m = re.exec(semComentarios)) !== null) {
      const resolvido = resolverImportJs(origemRel, m[1], mapaIds);
      if (resolvido && resolvido !== origemRel) destinos.add(resolvido);
    }
  }
  return [...destinos];
}

function detectarCiclos(ids, adj) {
  const cor = new Map();
  const pilha = [];
  const ciclosUnicos = new Set();
  const ciclos = [];
  const nosEmCiclo = new Set();
  const arestasEmCiclo = new Set();

  function dfs(u) {
    cor.set(u, 1);
    pilha.push(u);
    for (const v of adj.get(u) || []) {
      const c = cor.get(v) || 0;
      if (c === 1) {
        const idx = pilha.indexOf(v);
        if (idx >= 0) {
          const ciclo = pilha.slice(idx);
          ciclo.forEach((n, i) => {
            nosEmCiclo.add(n);
            arestasEmCiclo.add(`${n}->${ciclo[(i + 1) % ciclo.length]}`);
          });
          const chave = [...ciclo].sort().join('|');
          if (!ciclosUnicos.has(chave) && ciclos.length < 20) {
            ciclosUnicos.add(chave);
            ciclos.push([...ciclo, v]);
          }
        }
      } else if (c === 0) {
        dfs(v);
      }
    }
    pilha.pop();
    cor.set(u, 2);
  }

  for (const id of ids) {
    if ((cor.get(id) || 0) === 0) dfs(id);
  }
  return { ciclos, nosEmCiclo, arestasEmCiclo };
}

function marcarHubs(listaNos) {
  const ordenados = [...listaNos].filter((n) => n.inDegree >= 2).sort((a, b) => b.inDegree - a.inDegree);
  const corte = ordenados.length > 5 ? Math.max(3, ordenados[4].inDegree) : 2;
  for (const no of listaNos) {
    no.ehHub = no.inDegree >= corte && no.inDegree >= 2;
  }
}

function parsearNoMermaid(token, nosMap) {
  const limpo = token.trim();
  const m = limpo.match(/^([A-Za-z0-9_.-]+)(?:\[\s*"?([^"\]]*)"?\s*\]|\(\s*"?([^")]*)"?\s*\)|\{\s*"?([^"}]*)"?\s*\})?$/);
  if (!m) return null;
  const id = m[1];
  const rotulo = (m[2] || m[3] || m[4] || id).replace(/\\n/g, ' / ').trim();
  if (!nosMap.has(id)) nosMap.set(id, { id, rotulo });
  else if (rotulo !== id && nosMap.get(id).rotulo === id) nosMap.get(id).rotulo = rotulo;
  return id;
}

function parsearPreviewMermaid(tipo, codigo) {
  const linhas = codigo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('%%'));
  if (tipo === 'flowchart' || tipo === 'graph') {
    const dirMatch = (linhas[0] || '').match(/^(?:flowchart|graph)\s+([A-Z]{2})/);
    const nosMap = new Map();
    const arestas = [];
    for (const l of linhas.slice(1)) {
      if (/^(subgraph|end|classDef|class|style|click|linkStyle)\b/.test(l)) continue;
      const mAresta = l.match(/^(.+?)\s*(?:-->|-\.->|==>|---)\s*(?:\|([^|]+)\|)?\s*(.+)$/);
      if (mAresta) {
        const de = parsearNoMermaid(mAresta[1], nosMap);
        const para = parsearNoMermaid(mAresta[3], nosMap);
        if (de && para) arestas.push({ de, para, rotulo: (mAresta[2] || '').trim() });
      } else {
        parsearNoMermaid(l, nosMap);
      }
    }
    return { suportado: nosMap.size > 0, direcao: dirMatch ? dirMatch[1] : 'TD', nos: [...nosMap.values()], arestas, entidades: [] };
  }
  if (tipo === 'erDiagram') {
    const entidadesMap = new Map();
    const arestas = [];
    let atual = null;
    for (const l of linhas.slice(1)) {
      if (atual) {
        if (l === '}') { atual = null; continue; }
        atual.campos.push(l);
        continue;
      }
      const mEnt = l.match(/^([A-Za-z0-9_-]+)\s*\{$/);
      if (mEnt) {
        atual = entidadesMap.get(mEnt[1]) || { nome: mEnt[1], campos: [] };
        entidadesMap.set(mEnt[1], atual);
        continue;
      }
      const mRel = l.match(/^([A-Za-z0-9_-]+)\s+[|}{o-]+--[|}{o-]+\s+([A-Za-z0-9_-]+)\s*:\s*"?([^"]*)"?$/);
      if (mRel) {
        if (!entidadesMap.has(mRel[1])) entidadesMap.set(mRel[1], { nome: mRel[1], campos: [] });
        if (!entidadesMap.has(mRel[2])) entidadesMap.set(mRel[2], { nome: mRel[2], campos: [] });
        arestas.push({ de: mRel[1], para: mRel[2], rotulo: mRel[3].trim() });
      }
    }
    return { suportado: entidadesMap.size > 0, direcao: 'LR', nos: [], arestas, entidades: [...entidadesMap.values()] };
  }
  return { suportado: false, direcao: 'TD', nos: [], arestas: [], entidades: [] };
}

function extrairDiagramasMermaid(docsDiagramas) {
  const diagramas = [];
  for (const doc of docsDiagramas) {
    let texto = '';
    try { texto = readFileSync(doc.abs, 'utf8'); } catch { continue; }
    const regex = /```mermaid\s*\r?\n([\s\S]*?)```/g;
    let idx = 0;
    let m;
    while ((m = regex.exec(texto)) !== null) {
      idx += 1;
      const antes = texto.slice(0, m.index).split(/\r?\n/).reverse();
      const heading = antes.find((l) => /^#{2,3}\s+/.test(l)) || doc.rel;
      const titulo = heading.replace(/^#{2,3}\s+/, '').trim();
      const codigo = m[1].trim();
      const tipo = (codigo.match(/^([A-Za-z][A-Za-z0-9_-]*)/) || [])[1] || 'mermaid';
      diagramas.push({ id: `${doc.rel}#${idx}`, titulo, caminho: doc.rel, tipo, codigo, preview: parsearPreviewMermaid(tipo, codigo) });
    }
  }
  return diagramas;
}

export function obterAssinaturaGrafo(cwd = process.cwd()) {
  const arquivosCodigo = listarArquivosCodigo(cwd).sort((a, b) => a.rel.localeCompare(b.rel));
  const docsDiagramas = listarDocsDiagramas(cwd);
  return { assinatura: calcularAssinatura(arquivosCodigo, docsDiagramas), arquivos: arquivosCodigo.length, diagramas: docsDiagramas.length };
}

export function coletarGrafoSistema(cwd = process.cwd()) {
  const arquivosCodigo = listarArquivosCodigo(cwd).sort((a, b) => a.rel.localeCompare(b.rel));
  const docsDiagramas = listarDocsDiagramas(cwd);
  const assinatura = calcularAssinatura(arquivosCodigo, docsDiagramas);
  const cacheado = cachePorCwd.get(cwd);
  if (cacheado && cacheado.assinatura === assinatura) return cacheado.dados;

  const mapaIds = new Set(arquivosCodigo.map((a) => a.rel));
  const nosArquivos = new Map();
  const adjArq = new Map();
  const arestasArquivos = [];

  for (const item of arquivosCodigo) {
    const pastaRaw = path.posix.dirname(item.rel);
    const pasta = pastaRaw === '.' ? '(raiz)' : pastaRaw;
    nosArquivos.set(item.rel, {
      id: item.rel, nome: path.posix.basename(item.rel), pasta,
      linguagem: item.ext === '.py' ? 'python' : 'js', ehTeste: ehArquivoTeste(item.rel),
      inDegree: 0, outDegree: 0, ehHub: false, ehOrfao: false, emCiclo: false, importa: [], importadoPor: [],
    });
    adjArq.set(item.rel, []);
  }
  for (const item of arquivosCodigo) {
    let conteudo = '';
    try { conteudo = readFileSync(item.abs, 'utf8'); } catch { continue; }
    for (const dest of extrairImports(item.rel, item.ext, conteudo, mapaIds)) {
      adjArq.get(item.rel).push(dest);
      arestasArquivos.push({ de: item.rel, para: dest, emCiclo: false });
      nosArquivos.get(item.rel).importa.push(dest);
      nosArquivos.get(dest).importadoPor.push(item.rel);
    }
  }

  const infoCiclosArq = detectarCiclos([...mapaIds], adjArq);
  for (const e of arestasArquivos) e.emCiclo = infoCiclosArq.arestasEmCiclo.has(`${e.de}->${e.para}`);
  const listaArquivos = [...nosArquivos.values()].map((n) => ({
    ...n, inDegree: n.importadoPor.length, outDegree: n.importa.length,
    ehOrfao: n.importadoPor.length === 0, emCiclo: infoCiclosArq.nosEmCiclo.has(n.id),
  }));
  marcarHubs(listaArquivos);

  const modulosMap = new Map();
  for (const arq of listaArquivos) {
    if (!modulosMap.has(arq.pasta)) {
      modulosMap.set(arq.pasta, { id: arq.pasta, nome: arq.pasta, arquivos: 0, inDegree: 0, outDegree: 0, ehHub: false, ehOrfao: false, emCiclo: false, importa: [], importadoPor: [] });
    }
    modulosMap.get(arq.pasta).arquivos += 1;
  }
  const pesosMod = new Map();
  for (const e of arestasArquivos) {
    const mDe = nosArquivos.get(e.de).pasta;
    const mPara = nosArquivos.get(e.para).pasta;
    if (mDe === mPara) continue;
    const chave = `${mDe}|||${mPara}`;
    pesosMod.set(chave, (pesosMod.get(chave) || 0) + 1);
  }
  const adjMod = new Map([...modulosMap.keys()].map((k) => [k, []]));
  const arestasModulos = [];
  for (const [chave, peso] of pesosMod.entries()) {
    const [de, para] = chave.split('|||');
    adjMod.get(de).push(para);
    modulosMap.get(de).importa.push(para);
    modulosMap.get(para).importadoPor.push(de);
    arestasModulos.push({ de, para, peso, emCiclo: false });
  }
  const infoCiclosMod = detectarCiclos([...modulosMap.keys()], adjMod);
  for (const e of arestasModulos) e.emCiclo = infoCiclosMod.arestasEmCiclo.has(`${e.de}->${e.para}`);
  const listaModulos = [...modulosMap.values()].map((m) => ({
    ...m, inDegree: m.importadoPor.length, outDegree: m.importa.length,
    ehOrfao: m.importadoPor.length === 0, emCiclo: infoCiclosMod.nosEmCiclo.has(m.id),
  }));
  marcarHubs(listaModulos);

  const diagramas = extrairDiagramasMermaid(docsDiagramas);
  const dados = {
    assinatura,
    geradoEm: new Date().toISOString(),
    resumo: {
      arquivos: listaArquivos.length, modulos: listaModulos.length,
      arestas: arestasArquivos.length, arestasModulos: arestasModulos.length,
      hubs: listaArquivos.filter((a) => a.ehHub).length,
      orfaos: listaArquivos.filter((a) => a.ehOrfao).length,
      ciclos: infoCiclosArq.ciclos.length, diagramas: diagramas.length,
    },
    arquivos: listaArquivos, arestasArquivos,
    modulos: listaModulos, arestasModulos,
    ciclos: infoCiclosArq.ciclos, diagramas,
  };
  cachePorCwd.set(cwd, { assinatura, dados });
  return dados;
}
