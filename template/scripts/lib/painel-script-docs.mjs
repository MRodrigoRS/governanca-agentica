/**
 * ==============================================================================
 * Script Cliente da Aba Documentos & Prints — painel-script-docs.mjs
 * ==============================================================================
 * Catálogo amplo com combobox de tipo + busca, abertura de documentos em modal
 * (sem alterar rolagem da lista) e galeria com lightbox para prints locais.
 * ==============================================================================
 */

export function obterScriptDocumentosPainel() {
  return `
    const estadoDocs = {
      carregado: false,
      documentos: [],
      prints: [],
      busca: '',
      grupo: 'todos',
    };

    async function carregarIndiceDocumentos() {
      try {
        const res = await fetch('/api/documentos', { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao listar documentos.');
        const dados = await res.json();
        estadoDocs.documentos = dados.documentos || [];
        estadoDocs.prints = dados.prints || [];
        estadoDocs.carregado = true;
        if (estado.aba === 'documentos') renderizarAbaDocumentos();
      } catch {
        estadoDocs.carregado = true;
        if (estado.aba === 'documentos') {
          conteudoEl.innerHTML = '<div class="estado"><h2>Não foi possível listar documentos</h2><p class="meta">Verifique se o servidor local está ativo.</p></div>';
        }
      }
    }

    async function abrirModalDocumento(caminho) {
      modalTituloEl.textContent = 'Carregando documento...';
      modalCaminhoEl.textContent = caminho;
      modalCorpoEl.innerHTML = '<p class="meta">Lendo arquivo em disco...</p>';
      definirTextoModal('');
      modalEl.classList.add('aberto');
      try {
        const res = await fetch('/api/documento?caminho=' + encodeURIComponent(caminho), { cache: 'no-store' });
        if (!res.ok) throw new Error('Documento indisponível.');
        const doc = await res.json();
        modalTituloEl.textContent = doc.titulo;
        modalCaminhoEl.textContent = doc.caminho + ' • ' + fmt.format(doc.linhas || 0) + ' linhas • ' + fmt.format(doc.tokens || 0) + ' tk';
        modalCorpoEl.innerHTML = '<pre class="modal-pre">' + escaparHtml(doc.conteudo) + '</pre>';
        definirTextoModal(doc.conteudo);
      } catch {
        modalTituloEl.textContent = 'Não foi possível abrir o documento';
        modalCorpoEl.innerHTML = '<p class="meta">Verifique se o servidor local está ativo e tente novamente.</p>';
      }
    }

    function abrirLightboxPrint(caminho, nome) {
      modalTituloEl.textContent = nome;
      modalCaminhoEl.textContent = caminho;
      definirTextoModal('');
      modalCorpoEl.innerHTML = '<img class="lightbox-img" src="/api/imagem?caminho=' + encodeURIComponent(caminho) + '" alt="' + escaparHtml(nome) + '" />';
      modalEl.classList.add('aberto');
    }

    function renderizarAbaDocumentos() {
      if (!estadoDocs.carregado) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Indexando documentos e prints</h2><p class="meta">Lendo docs/, openspec/ e prints de relatórios...</p></div>';
        carregarIndiceDocumentos();
        return;
      }

      const grupos = ['Essenciais', 'Entregas', 'Relatórios', 'Conhecimento', 'Governança'];
      const termo = estadoDocs.busca.trim().toLowerCase();
      const filtrados = estadoDocs.documentos.filter((d) => {
        if (estadoDocs.grupo !== 'todos' && d.grupo !== estadoDocs.grupo) return false;
        return !termo || d.caminho.toLowerCase().includes(termo) || d.titulo.toLowerCase().includes(termo) || d.grupo.toLowerCase().includes(termo);
      });

      const opcoesGrupo = ['<option value="todos"' + (estadoDocs.grupo === 'todos' ? ' selected' : '') + '>Todos os tipos (' + estadoDocs.documentos.length + ')</option>']
        .concat(grupos.map((g) => {
          const qtd = estadoDocs.documentos.filter((d) => d.grupo === g).length;
          return '<option value="' + g + '"' + (estadoDocs.grupo === g ? ' selected' : '') + '>' + g + ' (' + qtd + ')</option>';
        })).join('');

      const gruposVisiveis = estadoDocs.grupo === 'todos' ? grupos : [estadoDocs.grupo];
      const listaHtml = gruposVisiveis.map((g) => {
        const itens = filtrados.filter((d) => d.grupo === g);
        if (!itens.length) return '';
        return '<div class="doc-grupo"><div class="doc-grupo-titulo">' + g + ' (' + itens.length + ')</div><div class="docs-grid">'
          + itens.map((d) =>
            '<button type="button" class="doc-item" data-doc="' + escaparHtml(d.caminho) + '">'
            + '<span class="doc-nome">' + escaparHtml(d.titulo) + '</span>'
            + '<span class="doc-sub mono">' + escaparHtml(d.caminho) + ' • ' + fmt.format(d.linhas) + ' linhas • ' + fmt.format(d.tokens) + ' tk</span></button>'
          ).join('') + '</div></div>';
      }).join('') || '<p class="meta">Nenhum documento encontrado para o filtro selecionado.</p>';

      const printsHtml = estadoDocs.prints.length
        ? '<div class="grid-prints">' + estadoDocs.prints.map((p) =>
            '<button type="button" class="card-print" data-print="' + escaparHtml(p.caminho) + '" data-nome="' + escaparHtml(p.nome) + '">'
            + '<img loading="lazy" src="/api/imagem?caminho=' + encodeURIComponent(p.caminho) + '" alt="' + escaparHtml(p.nome) + '" />'
            + '<div class="print-meta"><div class="print-nome">' + escaparHtml(p.nome) + '</div><div class="meta mono">' + escaparHtml(p.origem) + '</div></div></button>'
          ).join('') + '</div>'
        : '<p class="meta">Nenhum print local encontrado em <code>docs/relatorios/</code>.</p>';

      conteudoEl.innerHTML = \`
        <section class="painel">
          <h2>Documentos do Projeto <span class="badge">\${filtrados.length}</span></h2>
          <div class="docs-toolbar">
            <select id="filtro-grupo-docs" class="select-filtro" aria-label="Filtrar por tipo de documento">\${opcoesGrupo}</select>
            <input id="busca-docs" class="input-busca" type="search" placeholder="Filtrar por nome ou caminho..." value="\${escaparHtml(estadoDocs.busca)}" aria-label="Filtrar documentos" />
          </div>
          <div class="docs-lista">\${listaHtml}</div>
        </section>
        <section class="painel">
          <h2>Prints de Entregas &amp; Relatórios <span class="badge">\${estadoDocs.prints.length}</span></h2>
          \${printsHtml}
        </section>
      \`;

      const selectGrupo = document.getElementById('filtro-grupo-docs');
      if (selectGrupo) {
        selectGrupo.addEventListener('change', (ev) => {
          estadoDocs.grupo = ev.target.value;
          renderizarAbaDocumentos();
        });
      }
      const inputBusca = document.getElementById('busca-docs');
      if (inputBusca) {
        inputBusca.addEventListener('input', (ev) => {
          estadoDocs.busca = ev.target.value;
          const pos = ev.target.selectionStart;
          renderizarAbaDocumentos();
          const novo = document.getElementById('busca-docs');
          if (novo) { novo.focus(); novo.setSelectionRange(pos, pos); }
        });
      }
      conteudoEl.querySelectorAll('[data-doc]').forEach((b) => {
        b.addEventListener('click', () => abrirModalDocumento(b.getAttribute('data-doc')));
      });
      conteudoEl.querySelectorAll('[data-print]').forEach((b) => {
        b.addEventListener('click', () => abrirLightboxPrint(b.getAttribute('data-print'), b.getAttribute('data-nome')));
      });
    }
  `;
}
