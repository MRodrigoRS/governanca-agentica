/**
 * ==============================================================================
 * Indexador e Leitor Seguro de Documentos & Prints — documentos-projeto.mjs
 * ==============================================================================
 * Whitelist fechada somente-leitura (zero path traversal, zero .env*, zero deps).
 * ==============================================================================
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { estimarTokens } from './metricas-git.mjs';

const ARQUIVOS_RAIZ_PERMITIDOS = [
  'README.md',
  'CHANGELOG.md',
  'AGENTS.md',
  'constitution.md',
  '00_INDICE_E_DECISOES.md',
];

const ESSENCIAIS_SET = new Set([
  'openspec/project.md',
  'openspec/roadmap.md',
  'docs/arquitetura.md',
  'docs/particularidades.md',
  'docs/runbook.md',
  'docs/aprendizados.md',
  'docs/preferencias.md',
  'docs/catalogo-reuso.md',
  'docs/guia-skills-e-documentos.md',
  'README.md',
  'CHANGELOG.md',
]);

const MIME_IMAGENS = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
]);

const LIMITE_BYTES_IMAGEM = 10 * 1024 * 1024; // 10 MB

function normalizarRel(raiz, absoluto) {
  return relative(raiz, absoluto).replace(/\\/g, '/');
}

function classificarGrupo(rel) {
  if (ESSENCIAIS_SET.has(rel)) return 'Essenciais';
  if (rel.startsWith('docs/entregas/')) return 'Entregas';
  if (rel.startsWith('docs/relatorios/')) return 'Relatórios';
  if (rel.startsWith('docs/conhecimento/')) return 'Conhecimento';
  return 'Governança';
}

function extrairTitulo(conteudo, fallback) {
  const m = conteudo.match(/^#\s+(.+)$/m);
  return m ? m[1].replace(/\*\*/g, '').trim() : fallback;
}

function coletarMarkdownRecursivo(raiz, dirAtual, saida, ignorarPastas) {
  if (!existsSync(dirAtual)) return;
  let entradas = [];
  try {
    entradas = readdirSync(dirAtual, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return;
  }

  for (const ent of entradas) {
    if (ent.name.startsWith('.')) continue;
    const completo = join(dirAtual, ent.name);
    const rel = normalizarRel(raiz, completo);
    if (ent.isDirectory()) {
      if (ignorarPastas.has(ent.name) || rel.includes('/archive')) continue;
      coletarMarkdownRecursivo(raiz, completo, saida, ignorarPastas);
    } else if (ent.isFile() && ent.name.endsWith('.md')) {
      try {
        const texto = readFileSync(completo, 'utf8');
        const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
        saida.push({
          caminho: rel,
          titulo: extrairTitulo(texto, ent.name),
          grupo: classificarGrupo(rel),
          linhas,
          tokens: estimarTokens(texto),
        });
      } catch {
        // ignora arquivo ilegível
      }
    }
  }
}

function coletarImagensRecursivo(raiz, dirAtual, saida) {
  if (!existsSync(dirAtual)) return;
  let entradas = [];
  try {
    entradas = readdirSync(dirAtual, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return;
  }

  for (const ent of entradas) {
    const completo = join(dirAtual, ent.name);
    if (ent.isDirectory()) {
      coletarImagensRecursivo(raiz, completo, saida);
    } else if (ent.isFile()) {
      const ext = extname(ent.name).toLowerCase();
      if (!MIME_IMAGENS.has(ext)) continue;
      try {
        const st = statSync(completo);
        if (st.size > LIMITE_BYTES_IMAGEM) continue;
        const rel = normalizarRel(raiz, completo);
        const partes = rel.split('/');
        const origem = partes.length >= 4 ? `${partes[2]}/${partes[3]}` : 'relatorios';
        saida.push({
          caminho: rel,
          nome: ent.name,
          origem,
          tamanhoBytes: st.size,
        });
      } catch {
        // ignora erro de stat
      }
    }
  }
}

export function listarDocumentosEPrints(cwd = process.cwd()) {
  const raiz = resolve(cwd);
  const documentos = [];

  for (const nome of ARQUIVOS_RAIZ_PERMITIDOS) {
    const full = join(raiz, nome);
    if (!existsSync(full)) continue;
    try {
      const texto = readFileSync(full, 'utf8');
      const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
      documentos.push({
        caminho: nome,
        titulo: extrairTitulo(texto, nome),
        grupo: classificarGrupo(nome),
        linhas,
        tokens: estimarTokens(texto),
      });
    } catch {
      // ignora
    }
  }

  coletarMarkdownRecursivo(raiz, join(raiz, 'docs'), documentos, new Set(['prints']));
  coletarMarkdownRecursivo(raiz, join(raiz, 'openspec'), documentos, new Set(['archive']));

  const ordemGrupo = { Essenciais: 0, Entregas: 1, Relatórios: 2, Conhecimento: 3, Governança: 4 };
  documentos.sort((a, b) => {
    const diff = (ordemGrupo[a.grupo] ?? 9) - (ordemGrupo[b.grupo] ?? 9);
    if (diff !== 0) return diff;
    if (a.grupo === 'Entregas' || a.grupo === 'Relatórios') return b.caminho.localeCompare(a.caminho);
    return a.caminho.localeCompare(b.caminho);
  });

  const prints = [];
  coletarImagensRecursivo(raiz, join(raiz, 'docs', 'relatorios'), prints);
  prints.sort((a, b) => b.caminho.localeCompare(a.caminho));

  return { documentos, prints };
}

export function lerDocumentoSeguro(cwd = process.cwd(), caminhoRel = '') {
  if (!caminhoRel || typeof caminhoRel !== 'string') return null;
  const raiz = resolve(cwd);
  const { documentos } = listarDocumentosEPrints(raiz);
  const alvo = documentos.find((d) => d.caminho === caminhoRel);
  if (!alvo) return null;

  try {
    const conteudo = readFileSync(join(raiz, alvo.caminho), 'utf8');
    return { ...alvo, conteudo };
  } catch {
    return null;
  }
}

export function lerImagemSegura(cwd = process.cwd(), caminhoRel = '') {
  if (!caminhoRel || typeof caminhoRel !== 'string') return null;
  const raiz = resolve(cwd);
  const { prints } = listarDocumentosEPrints(raiz);
  const alvo = prints.find((p) => p.caminho === caminhoRel);
  if (!alvo) return null;

  const mimeType = MIME_IMAGENS.get(extname(alvo.caminho).toLowerCase());
  if (!mimeType) return null;

  try {
    const buffer = readFileSync(join(raiz, alvo.caminho));
    return { caminho: alvo.caminho, nome: alvo.nome, mimeType, buffer };
  } catch {
    return null;
  }
}
