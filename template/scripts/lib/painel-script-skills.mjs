/**
 * ==============================================================================
 * Script Cliente da Aba Skills — painel-script-skills.mjs
 * ==============================================================================
 * Exibe as skills ativas agrupadas (Nativas, OpenSpec, Externas), cruza com
 * `skills-lock.json`, oferece filtro/busca e abre `SKILL.md` na modal comum.
 * ==============================================================================
 */

export function obterScriptSkillsPainel() {
  return `
    const estadoSkills = {
      carregado: false,
      possuiLockfile: false,
      erroLockfile: false,
      resumo: { total: 0, nativas: 0, openspec: 0, externas: 0, semLockfile: 0 },
      skills: [],
      grupo: 'todos',
      busca: '',
    };

    async function carregarIndiceSkills() {
      try {
        const res = await fetch('/api/skills', { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao listar skills.');
        const dados = await res.json();
        estadoSkills.possuiLockfile = Boolean(dados.possuiLockfile);
        estadoSkills.erroLockfile = Boolean(dados.erroLockfile);
        estadoSkills.resumo = dados.resumo || { total: 0, nativas: 0, openspec: 0, externas: 0, semLockfile: 0 };
        estadoSkills.skills = dados.skills || [];
        estadoSkills.carregado = true;
        if (estado.aba === 'skills') renderizarAbaSkills();
      } catch {
        estadoSkills.carregado = true;
        if (estado.aba === 'skills') {
          conteudoEl.innerHTML = '<div class="estado"><h2>Não foi possível listar skills</h2><p class="meta">Verifique se o servidor local está ativo e tente novamente.</p></div>';
        }
      }
    }

    async function abrirModalSkill(slug) {
      modalTituloEl.textContent = 'Carregando ' + slug + '...';
      modalCaminhoEl.textContent = '';
      modalCorpoEl.innerHTML = '<p class="meta">Lendo SKILL.md em disco...</p>';
      definirTextoModal('');
      modalEl.classList.add('aberto');
      try {
        const res = await fetch('/api/skill?nome=' + encodeURIComponent(slug), { cache: 'no-store' });
        if (!res.ok) throw new Error('Skill indisponível.');
        const sk = await res.json();
        modalTituloEl.textContent = sk.nome || sk.slug;
        const lockInfo = sk.lockfile && sk.lockfile.source
          ? ' • Fonte: ' + sk.lockfile.source + (sk.lockfile.commit ? '@' + sk.lockfile.commit.slice(0, 7) : '')
          : (sk.semLockfile ? ' • Sem skills-lock.json' : '');
        modalCaminhoEl.textContent = sk.caminho + ' • ' + fmt.format(sk.linhas || 0) + ' linhas • ' + fmt.format(sk.tokens || 0) + ' tk' + lockInfo;
        modalCorpoEl.innerHTML = '<pre class="modal-pre">' + escaparHtml(sk.conteudo) + '</pre>';
        definirTextoModal(sk.conteudo);
      } catch {
        modalTituloEl.textContent = 'Não foi possível abrir a skill';
        modalCorpoEl.innerHTML = '<p class="meta">Verifique se o servidor local está ativo e tente novamente.</p>';
      }
    }

    function renderizarCardSkill(s) {
      const rotuloGrupo = s.grupo === 'nativa' ? 'Nativa' : (s.grupo === 'openspec' ? 'OpenSpec' : 'Externa');
      const clsGrupo = s.grupo === 'nativa' ? 'ok' : (s.grupo === 'openspec' ? 'ativo' : 'alerta');
      const badges = '<span class="badge ' + clsGrupo + '">' + rotuloGrupo + '</span>'
        + (s.manual ? '<span class="badge">Manual</span>' : '')
        + (s.semLockfile ? '<span class="badge critico">Sem lockfile</span>' : '');
      const metaLock = s.lockfile && s.lockfile.source
        ? '<span class="skill-meta-lock mono">' + escaparHtml(s.lockfile.source)
          + (s.lockfile.commit ? ' • ' + escaparHtml(s.lockfile.commit.slice(0, 7)) : '')
          + (s.lockfile.computedHash ? ' • ' + escaparHtml(s.lockfile.computedHash.slice(0, 14)) : '')
          + '</span>'
        : '';
      return '<button type="button" class="doc-item" data-skill="' + escaparHtml(s.slug) + '">'
        + '<div class="skill-card-topo"><span class="doc-nome">' + escaparHtml(s.slug) + '</span><div class="skill-badges">' + badges + '</div></div>'
        + (s.descricao ? '<span class="skill-desc">' + escaparHtml(s.descricao) + '</span>' : '')
        + metaLock
        + '<span class="doc-sub mono">' + escaparHtml(s.caminho) + ' • ' + fmt.format(s.linhas) + ' linhas • ' + fmt.format(s.tokens) + ' tk</span>'
        + '</button>';
    }

    function renderizarAbaSkills() {
      if (!estadoSkills.carregado) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Indexando skills do projeto</h2><p class="meta">Lendo .agents/skills/ e skills-lock.json...</p></div>';
        carregarIndiceSkills();
        return;
      }

      const r = estadoSkills.resumo;
      const termo = estadoSkills.busca.trim().toLowerCase();
      const grupos = [
        ['nativa', 'Nativas da Governança'],
        ['openspec', 'OpenSpec (/openspec-*)'],
        ['externa', 'Externas (skills.sh)'],
      ];
      const filtradas = estadoSkills.skills.filter((s) => {
        if (estadoSkills.grupo !== 'todos' && s.grupo !== estadoSkills.grupo) return false;
        return !termo || s.slug.toLowerCase().includes(termo) || s.nome.toLowerCase().includes(termo) || s.descricao.toLowerCase().includes(termo);
      });

      const alertaLock = estadoSkills.erroLockfile
        ? '<div class="banner-erro visivel" style="margin-bottom:14px"><span><strong>skills-lock.json inválido:</strong> não foi possível ler o JSON na raiz. A listagem continua funcionando, mas as skills externas estão marcadas sem lockfile.</span></div>'
        : (r.semLockfile > 0
          ? '<div class="banner-erro visivel" style="margin-bottom:14px"><span><strong>' + fmt.format(r.semLockfile) + ' skill(s) externa(s) sem registro em skills-lock.json.</strong> Versione o lockfile gerado por <code>npx skills add</code> para rastreabilidade determinística.</span></div>'
          : '');

      const opcoesGrupo = ['<option value="todos"' + (estadoSkills.grupo === 'todos' ? ' selected' : '') + '>Todos os grupos (' + r.total + ')</option>']
        .concat(grupos.map(([id, rot]) => {
          const qtd = estadoSkills.skills.filter((s) => s.grupo === id).length;
          return '<option value="' + id + '"' + (estadoSkills.grupo === id ? ' selected' : '') + '>' + rot + ' (' + qtd + ')</option>';
        })).join('');

      const gruposVisiveis = estadoSkills.grupo === 'todos' ? grupos : grupos.filter(([id]) => id === estadoSkills.grupo);
      const listaHtml = gruposVisiveis.map(([id, rot]) => {
        const itens = filtradas.filter((s) => s.grupo === id);
        if (!itens.length) return '';
        return '<div class="doc-grupo"><div class="doc-grupo-titulo">' + rot + ' (' + itens.length + ')</div><div class="docs-grid">'
          + itens.map(renderizarCardSkill).join('') + '</div></div>';
      }).join('') || '<p class="meta">Nenhuma skill encontrada para o filtro selecionado.</p>';

      const clsExt = r.semLockfile > 0 ? 'alerta' : 'ok';
      const txtExt = r.semLockfile > 0 ? r.semLockfile + ' sem lockfile' : (r.externas > 0 ? 'Lockfile OK' : 'Nenhuma instalada');

      conteudoEl.innerHTML = alertaLock + \`
        <section class="grid-cards">
          <div class="card"><div class="rotulo">Total de Skills</div><div class="valor">\${fmt.format(r.total)}</div><div class="detalhe">Somente-leitura em disco</div></div>
          <div class="card"><div class="rotulo">Nativas</div><div class="valor">\${fmt.format(r.nativas)}</div><div class="detalhe">Governança Agêntica</div></div>
          <div class="card"><div class="rotulo">OpenSpec</div><div class="valor">\${fmt.format(r.openspec)}</div><div class="detalhe">Fluxo /openspec-*</div></div>
          <div class="card"><div class="rotulo">Externas</div><div class="valor">\${fmt.format(r.externas)}</div><div class="detalhe"><span class="badge \${clsExt}">\${txtExt}</span></div></div>
        </section>
        <section class="painel">
          <h2>Skills Ativas <span class="badge">\${filtradas.length}</span></h2>
          <div class="docs-toolbar">
            <select id="filtro-grupo-skills" class="select-filtro" aria-label="Filtrar skills por grupo">\${opcoesGrupo}</select>
            <input id="busca-skills" class="input-busca" type="search" placeholder="Filtrar por nome ou descrição..." value="\${escaparHtml(estadoSkills.busca)}" aria-label="Filtrar skills" />
          </div>
          <div class="docs-lista">\${listaHtml}</div>
        </section>
      \`;

      const selectGrupo = document.getElementById('filtro-grupo-skills');
      if (selectGrupo) {
        selectGrupo.addEventListener('change', (ev) => {
          estadoSkills.grupo = ev.target.value;
          renderizarAbaSkills();
        });
      }
      const inputBusca = document.getElementById('busca-skills');
      if (inputBusca) {
        inputBusca.addEventListener('input', (ev) => {
          estadoSkills.busca = ev.target.value;
          const pos = ev.target.selectionStart;
          renderizarAbaSkills();
          const novo = document.getElementById('busca-skills');
          if (novo) { novo.focus(); novo.setSelectionRange(pos, pos); }
        });
      }
      conteudoEl.querySelectorAll('[data-skill]').forEach((b) => {
        b.addEventListener('click', () => abrirModalSkill(b.getAttribute('data-skill')));
      });
    }
  `;
}
