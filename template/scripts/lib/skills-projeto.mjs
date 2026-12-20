/**
 * ==============================================================================
 * Coletor Seguro de Skills do Projeto — skills-projeto.mjs
 * ==============================================================================
 * Descobre skills em `.agents/skills/` (e `template/.agents/skills/` na matriz),
 * parseia frontmatter YAML leve, classifica em nativa / openspec / externa,
 * cruza com `skills-lock.json` e provê leitura somente-leitura com whitelist.
 * Zero dependências externas: Node.js ESM puro.
 * ==============================================================================
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SKILLS_NATIVAS_GOVERNANCA } from './sensores-maturidade.mjs';

const ORDEM_GRUPOS = { nativa: 0, openspec: 1, externa: 2 };
const RAIZES_SKILLS = ['.agents/skills', 'template/.agents/skills'];

function limparValorYaml(valor = '') {
  const limpo = String(valor).trim();
  if ((limpo.startsWith('"') && limpo.endsWith('"')) || (limpo.startsWith("'") && limpo.endsWith("'"))) {
    return limpo.slice(1, -1).replace(/\\"/g, '"').trim();
  }
  return limpo;
}

function parsearFrontmatterSkill(conteudo = '') {
  const normalizado = String(conteudo || '').replace(/\r\n/g, '\n');
  if (!normalizado.startsWith('---\n')) {
    return { nome: '', descricao: '', manual: false };
  }
  const fim = normalizado.indexOf('\n---', 4);
  if (fim < 0) {
    return { nome: '', descricao: '', manual: false };
  }

  const linhas = normalizado.slice(4, fim).split('\n');
  let nome = '';
  let descricao = '';
  let manual = false;

  for (let i = 0; i < linhas.length; i += 1) {
    const match = linhas[i].match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    const chave = match[1].toLowerCase();
    const valorBruto = match[2].trim();

    if (valorBruto === '>' || valorBruto === '|' || valorBruto === '>-' || valorBruto === '|-') {
      const bloco = [];
      while (i + 1 < linhas.length && (/^\s+/.test(linhas[i + 1]) || linhas[i + 1].trim() === '')) {
        i += 1;
        if (linhas[i].trim()) bloco.push(linhas[i].trim());
      }
      const textoBloco = bloco.join(' ');
      if (chave === 'description') descricao = textoBloco;
      else if (chave === 'name') nome = textoBloco;
      continue;
    }

    const valor = limparValorYaml(valorBruto);
    if (chave === 'name') nome = valor;
    else if (chave === 'description') descricao = valor;
    else if (chave === 'disable-model-invocation') manual = valor.toLowerCase() === 'true';
  }

  return { nome, descricao, manual };
}

function classificarGrupoSkill(slug) {
  if (SKILLS_NATIVAS_GOVERNANCA.has(slug)) return 'nativa';
  if (slug.startsWith('openspec-')) return 'openspec';
  return 'externa';
}

function lerLockfileSkills(cwd) {
  const caminhoLock = join(cwd, 'skills-lock.json');
  if (!existsSync(caminhoLock)) {
    return { possuiLockfile: false, erroLockfile: false, mapa: new Map() };
  }

  try {
    const bruto = readFileSync(caminhoLock, 'utf8');
    const json = JSON.parse(bruto);
    if (!json || typeof json !== 'object' || Array.isArray(json)) {
      return { possuiLockfile: false, erroLockfile: true, mapa: new Map() };
    }
    const origemMapa = json.skills && typeof json.skills === 'object' && !Array.isArray(json.skills)
      ? json.skills
      : json;

    const mapa = new Map();
    for (const [chave, info] of Object.entries(origemMapa)) {
      if (!info || typeof info !== 'object' || Array.isArray(info)) continue;
      mapa.set(chave, {
        source: typeof info.source === 'string' ? info.source : null,
        commit: typeof info.commit === 'string' ? info.commit : null,
        computedHash: typeof info.computedHash === 'string' ? info.computedHash : null,
      });
    }
    return { possuiLockfile: true, erroLockfile: false, mapa };
  } catch {
    return { possuiLockfile: false, erroLockfile: true, mapa: new Map() };
  }
}

export function listarSkillsProjeto(cwd = process.cwd()) {
  const lockInfo = lerLockfileSkills(cwd);
  const encontradas = new Map();

  for (const raizRel of RAIZES_SKILLS) {
    const dirAbs = join(cwd, ...raizRel.split('/'));
    if (!existsSync(dirAbs)) continue;

    let entradas = [];
    try {
      entradas = readdirSync(dirAbs, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const ent of entradas) {
      if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
      const slug = ent.name;
      if (encontradas.has(slug)) continue;

      const camSkillAbs = join(dirAbs, slug, 'SKILL.md');
      if (!existsSync(camSkillAbs)) continue;

      let conteudo = '';
      try {
        conteudo = readFileSync(camSkillAbs, 'utf8');
      } catch {
        continue;
      }

      const meta = parsearFrontmatterSkill(conteudo);
      const grupo = classificarGrupoSkill(slug);
      const lockfile = grupo === 'externa' ? (lockInfo.mapa.get(slug) || null) : null;
      const semLockfile = grupo === 'externa' && (!lockInfo.possuiLockfile || !lockfile);

      encontradas.set(slug, {
        slug,
        nome: meta.nome || slug,
        descricao: meta.descricao || '',
        grupo,
        manual: meta.manual,
        caminho: `${raizRel}/${slug}/SKILL.md`,
        linhas: conteudo.split(/\r?\n/).length,
        tokens: Math.ceil(conteudo.length / 4),
        lockfile,
        semLockfile,
      });
    }
  }

  const skills = Array.from(encontradas.values()).sort((a, b) => {
    const diffGrupo = ORDEM_GRUPOS[a.grupo] - ORDEM_GRUPOS[b.grupo];
    if (diffGrupo !== 0) return diffGrupo;
    return a.slug.localeCompare(b.slug, 'pt-BR');
  });

  const resumo = {
    total: skills.length,
    nativas: 0,
    openspec: 0,
    externas: 0,
    semLockfile: 0,
  };
  for (const s of skills) {
    if (s.grupo === 'nativa') resumo.nativas += 1;
    else if (s.grupo === 'openspec') resumo.openspec += 1;
    else resumo.externas += 1;
    if (s.semLockfile) resumo.semLockfile += 1;
  }

  return {
    possuiLockfile: lockInfo.possuiLockfile,
    erroLockfile: lockInfo.erroLockfile,
    resumo,
    skills,
  };
}

export function lerSkillSegura(cwd = process.cwd(), nome = '') {
  if (typeof nome !== 'string') return null;
  const slug = nome.trim();
  if (!slug || slug.includes('/') || slug.includes('\\') || slug.includes('..') || slug.includes('\0')) {
    return null;
  }

  const { skills } = listarSkillsProjeto(cwd);
  const alvo = skills.find((s) => s.slug === slug);
  if (!alvo) return null;

  try {
    const conteudo = readFileSync(join(cwd, ...alvo.caminho.split('/')), 'utf8');
    return { ...alvo, conteudo };
  } catch {
    return null;
  }
}
