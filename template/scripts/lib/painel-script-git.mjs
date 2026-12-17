/**
 * ==============================================================================
 * Script Cliente da Aba Métricas Git & Código — painel-script-git.mjs
 * ==============================================================================
 * Gráfico estilo ações/trade (subida verde, queda vermelha) com histórico
 * completo paginado, filtro por autor e paginação de 20 em 20 nos commits.
 * ==============================================================================
 */

export function obterScriptGitPainel() {
  return `
    const TRADE_POR_PAGINA = 25;
    const COMMITS_POR_PAGINA = 20;
    const estadoGit = {
      autor: '',
      paginaTrade: null,
      commitSelecionado: null,
      paginaCommits: 1,
      carregandoAutor: false,
    };

    async function aplicarFiltroAutor(autor) {
      estadoGit.autor = autor;
      estadoGit.paginaTrade = null;
      estadoGit.commitSelecionado = null;
      estadoGit.paginaCommits = 1;
      estadoGit.carregandoAutor = true;
      renderizarAbaGit();
      try {
        const qs = autor ? '?autor=' + encodeURIComponent(autor) : '';
        const res = await fetch('/api/metricas' + qs, { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao filtrar autor.');
        const dados = await res.json();
        estado.git = dados;
      } catch {
        msgErroEl.textContent = 'Não foi possível aplicar o filtro por autor.';
        bannerErroEl.classList.add('visivel');
      } finally {
        estadoGit.carregandoAutor = false;
        if (estado.aba === 'git') renderizarAbaGit();
      }
    }

    function renderizarGraficoTrade(serie) {
      if (!serie || !serie.length) return { html: '<p class="meta">Sem histórico de commits para exibir.</p>', totalPaginas: 1, pagina: 1 };
      const totalPaginas = Math.max(1, Math.ceil(serie.length / TRADE_POR_PAGINA));
      const pagina = estadoGit.paginaTrade === null ? totalPaginas : Math.max(1, Math.min(totalPaginas, estadoGit.paginaTrade));
      estadoGit.paginaTrade = pagina;
      const fim = Math.min(serie.length, pagina === totalPaginas ? serie.length : pagina * TRADE_POR_PAGINA);
      const inicio = Math.max(0, fim - TRADE_POR_PAGINA);
      const janela = serie.slice(inicio, fim);

      let selecionado = janela.find((p) => p.indice === estadoGit.commitSelecionado);
      if (!selecionado) {
        selecionado = janela[janela.length - 1];
        estadoGit.commitSelecionado = selecionado.indice;
      }

      const valores = janela.map((p) => p.fechado);
      const minRaw = Math.min(...valores);
      const maxRaw = Math.max(...valores);
      const margem = Math.max(1, Math.round((maxRaw - minRaw) * 0.08));
      const minV = minRaw - margem;
      const maxV = maxRaw + margem;
      const amp = Math.max(1, maxV - minV);

      const largura = 660;
      const altura = 215;
      const padL = 56;
      const padR = 18;
      const padT = 16;
      const padB = 26;
      const utilW = largura - padL - padR;
      const utilH = altura - padT - padB;
      const mapX = (i) => janela.length === 1 ? padL + utilW / 2 : padL + (i / (janela.length - 1)) * utilW;
      const mapY = (v) => padT + utilH - ((v - minV) / amp) * utilH;

      const gradesH = [0, 0.25, 0.5, 0.75, 1].map((f) => {
        const val = Math.round(minV + amp * f);
        const y = mapY(val);
        return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (largura - padR) + '" y2="' + y.toFixed(1) + '" stroke="#1e2d3d" stroke-dasharray="3 3" />'
          + '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" fill="#8a9cb0" font-size="9.5" text-anchor="end">' + fmt.format(val) + '</text>';
      }).join('');

      const rotulosX = janela.map((p, i) => {
        const passoRotulo = janela.length > 16 ? 4 : janela.length > 8 ? 2 : 1;
        if (i !== 0 && i !== janela.length - 1 && i % passoRotulo !== 0) return '';
        const x = mapX(i);
        return '<text x="' + x.toFixed(1) + '" y="' + (altura - 7) + '" fill="#73879c" font-size="9" text-anchor="middle">#' + p.indice + '</text>';
      }).join('');

      const segmentos = [];
      for (let i = 1; i < janela.length; i += 1) {
        const ant = janela[i - 1];
        const atu = janela[i];
        const cor = atu.fechado >= ant.fechado ? '#38d97c' : '#ef4444';
        segmentos.push('<line x1="' + mapX(i - 1).toFixed(1) + '" y1="' + mapY(ant.fechado).toFixed(1) + '" x2="' + mapX(i).toFixed(1) + '" y2="' + mapY(atu.fechado).toFixed(1) + '" stroke="' + cor + '" stroke-width="2.4" stroke-linecap="round" />');
      }

      const bolinhas = janela.map((p, i) => {
        const x = mapX(i).toFixed(1);
        const y = mapY(p.fechado).toFixed(1);
        const sobe = p.delta >= 0;
        const cor = sobe ? '#38d97c' : '#ef4444';
        const ativo = p.indice === selecionado.indice;
        const tip = '#' + p.indice + ' • ' + new Date(p.data).toLocaleDateString('pt-BR') + ' • ' + p.autor
          + ' | ' + p.mensagem + ' | +' + p.adicoes + ' / -' + p.remocoes + ' (Total: ' + fmt.format(p.fechado) + ')';

        return '<g class="ponto-commit" data-commit-idx="' + p.indice + '" tabindex="0" role="button" aria-label="Commit #' + p.indice + '">'
          + (ativo ? '<circle cx="' + x + '" cy="' + y + '" r="9.5" fill="' + cor + '" fill-opacity="0.22" />' : '')
          + '<circle class="bolinha" cx="' + x + '" cy="' + y + '" r="' + (ativo ? '5.5' : '4') + '" fill="' + cor + '" stroke="' + (ativo ? '#f0f6fc' : '#081018') + '" stroke-width="' + (ativo ? '1.8' : '1.4') + '" />'
          + '<circle cx="' + x + '" cy="' + y + '" r="13" fill="transparent"><title>' + escaparHtml(tip) + '</title></circle>'
          + '</g>';
      }).join('');

      const selDeltaCls = selecionado.delta >= 0 ? 'pos' : 'neg';
      const selDeltaTxt = (selecionado.delta >= 0 ? '+' : '') + fmt.format(selecionado.delta);
      const legendaHtml = '<div id="legenda-commit-selecionado" class="legenda-commit">'
        + '<div class="legenda-commit-topo">'
        + '<span><strong class="' + selDeltaCls + '">Commit #' + selecionado.indice + '</strong> • ' + escaparHtml(new Date(selecionado.data).toLocaleDateString('pt-BR')) + ' • ' + escaparHtml(selecionado.autor) + '</span>'
        + '<span><span class="pos">+' + fmt.format(selecionado.adicoes) + '</span> / <span class="neg">-' + fmt.format(selecionado.remocoes) + '</span> (<strong class="' + selDeltaCls + '">' + selDeltaTxt + '</strong>) • Total: <strong>' + fmt.format(selecionado.fechado) + ' linhas</strong></span>'
        + '</div>'
        + '<div class="legenda-commit-msg">' + escaparHtml(selecionado.mensagem) + '</div>'
        + '</div>';

      const html = '<svg class="grafico-trade" viewBox="0 0 ' + largura + ' ' + altura + '" role="img" aria-label="Evolução de linhas por commit">' + gradesH + rotulosX + segmentos.join('') + bolinhas + '</svg>'
        + legendaHtml
        + '<div class="paginador"><span class="meta">Commits #' + (inicio + 1) + '–#' + fim + ' de ' + serie.length + ' (<span class="pos">verde: sobe</span> | <span class="neg">vermelho: desce</span> • clique na bolinha) • Pág. ' + pagina + '/' + totalPaginas + '</span>'
        + '<div class="paginador-btns"><button type="button" id="btn-trade-ant"' + (pagina <= 1 ? ' disabled' : '') + '>Anterior</button><button type="button" id="btn-trade-prox"' + (pagina >= totalPaginas ? ' disabled' : '') + '>Próxima</button></div></div>';

      return { html, totalPaginas, pagina };
    }

    function renderizarAbaGit() {
      const dados = estado.git;
      if (!dados || estadoGit.carregandoAutor) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Carregando métricas Git</h2><p class="meta">Analisando histórico completo de commits e arquivos rastreados...</p></div>';
        return;
      }
      if (!dados.resumo.totalCommits && !dados.resumo.totalArquivos) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Repositório vazio</h2><p class="meta">Faça o primeiro commit para visualizar commits, linhas e tokens.</p></div>';
        return;
      }

      const autores = dados.autores || [];
      const totalGeralCommits = autores.reduce((acc, a) => acc + a.commits, 0) || dados.resumo.totalCommits;
      const opcoesAutor = ['<option value=""' + (!estadoGit.autor ? ' selected' : '') + '>Todos os autores (' + fmt.format(totalGeralCommits) + ' commits)</option>']
        .concat(autores.map((a) => '<option value="' + escaparHtml(a.nome) + '"' + (estadoGit.autor === a.nome ? ' selected' : '') + '>' + escaparHtml(a.nome) + ' (' + fmt.format(a.commits) + ')</option>'))
        .join('');

      const saldo = dados.resumo.adicoesTotais - dados.resumo.remocoesTotais;
      const totalTokens = Math.max(1, dados.resumo.tokensEstimados);
      const cats = [
        { nome: 'Produção', d: dados.categorias.producao, cor: '#4df3d7' },
        { nome: 'Testes', d: dados.categorias.testes, cor: '#45dfa4' },
        { nome: 'Docs & Governança', d: dados.categorias.documentacao, cor: '#b8a4ff' },
      ];

      const trade = renderizarGraficoTrade(dados.evolucaoTrade || []);

      const todosCommits = dados.commitsRecentes || [];
      const totalPagCommits = Math.max(1, Math.ceil(todosCommits.length / COMMITS_POR_PAGINA));
      if (estadoGit.paginaCommits > totalPagCommits) estadoGit.paginaCommits = totalPagCommits;
      const iniC = (estadoGit.paginaCommits - 1) * COMMITS_POR_PAGINA;
      const pagCommits = todosCommits.slice(iniC, iniC + COMMITS_POR_PAGINA);
      const fimC = Math.min(todosCommits.length, iniC + pagCommits.length);

      conteudoEl.innerHTML = \`
        <section class="painel" style="padding:12px 16px">
          <div class="docs-toolbar" style="margin-bottom:0;align-items:center;justify-content:space-between">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <label for="filtro-autor-git" class="meta" style="font-weight:600">Filtrar por autor:</label>
              <select id="filtro-autor-git" class="select-filtro">\${opcoesAutor}</select>
              \${estadoGit.autor ? '<span class="badge ativo">Filtro ativo: ' + escaparHtml(estadoGit.autor) + '</span>' : ''}
            </div>
            <span class="meta">KPIs de histórico, Gráfico Trade, Hotspots e Commits refletem o autor selecionado</span>
          </div>
        </section>

        <section class="grid-cards">
          <article class="card"><div class="rotulo">Commits analisados</div><div class="valor">\${fmt.format(dados.resumo.totalCommits)}</div><div class="detalhe">\${fmt.format(dados.resumo.totalAutores)} autor(es)</div></article>
          <article class="card"><div class="rotulo">Arquivos rastreados</div><div class="valor">\${fmt.format(dados.resumo.totalArquivos)}</div><div class="detalhe">Snapshot atual do repo</div></article>
          <article class="card"><div class="rotulo">Linhas úteis atuais</div><div class="valor">\${fmt.format(dados.resumo.linhasUteis)}</div><div class="detalhe">Snapshot atual do repo</div></article>
          <article class="card"><div class="rotulo">Tokens estimados</div><div class="valor">\${fmt.format(dados.resumo.tokensEstimados)}</div><div class="detalhe">Heurística ~4 chars/token</div></article>
          <article class="card"><div class="rotulo">Movimentação histórica</div><div class="valor"><span class="pos">+\${fmt.format(dados.resumo.adicoesTotais)}</span> / <span class="neg">-\${fmt.format(dados.resumo.remocoesTotais)}</span></div><div class="detalhe">Saldo líquido: \${saldo >= 0 ? '+' : ''}\${fmt.format(saldo)}</div></article>
        </section>

        <section class="grid-2">
          <article class="painel"><h2>Evolução de Linhas por Commit</h2>\${trade.html}</article>
          <article class="painel"><h2>Distribuição por Categoria (Tokens)</h2>\${cats.map((c) => {
            const pct = Math.round((c.d.tokens / totalTokens) * 100);
            return '<div class="barra-wrap"><div class="barra-topo"><span>' + c.nome + ' (' + fmt.format(c.d.arquivos) + ' arqs • ' + fmt.format(c.d.linhas) + ' linhas)</span><span>' + fmt.format(c.d.tokens) + ' tk (' + pct + '%)</span></div><div class="barra-trilho"><div class="barra-fill" style="width:' + pct + '%;background:' + c.cor + '"></div></div></div>';
          }).join('')}</article>
        </section>

        <section class="grid-2">
          <article class="painel"><h2>Top Arquivos por Tokens &amp; Saúde (Artigo 14)</h2><div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Linhas</th><th>Tokens</th><th>Status</th></tr></thead><tbody>\${dados.topArquivos.map((a) => '<tr><td class="mono">' + escaparHtml(a.caminho) + '</td><td>' + fmt.format(a.linhasUteis) + '</td><td>' + fmt.format(a.tokensEstimados) + '</td><td>' + (a.acimaLimite350 ? '<span class="badge alerta">&gt; 350 linhas</span>' : '<span class="badge">' + escaparHtml(a.categoria) + '</span>') + '</td></tr>').join('')}</tbody></table></div></article>
          <article class="painel"><h2>Hotspots (Arquivos Mais Alterados)</h2><div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Edições</th><th>+ / -</th></tr></thead><tbody>\${dados.hotspots.map((h) => '<tr><td class="mono">' + escaparHtml(h.caminho) + '</td><td>' + fmt.format(h.alteracoes) + '</td><td><span class="pos">+' + fmt.format(h.adicoes) + '</span> <span class="neg">-' + fmt.format(h.remocoes) + '</span></td></tr>').join('')}</tbody></table></div></article>
        </section>

        <section class="painel">
          <h2>Commits Recentes (Histórico Completo) <span class="badge">\${fmt.format(todosCommits.length)}</span></h2>
          \${pagCommits.length ? '<div class="tabela-wrap"><table><thead><tr><th>Data</th><th>Autor</th><th>Mensagem</th><th>+ / -</th></tr></thead><tbody>'
            + pagCommits.map((c) => '<tr><td>' + escaparHtml(new Date(c.data).toLocaleDateString('pt-BR')) + '</td><td>' + escaparHtml(c.autor) + '</td><td>' + escaparHtml(c.mensagem) + '</td><td><span class="pos">+' + fmt.format(c.adicoes) + '</span> <span class="neg">-' + fmt.format(c.remocoes) + '</span></td></tr>').join('')
            + '</tbody></table></div>'
            + '<div class="paginador"><span class="meta">Mostrando ' + (iniC + 1) + '–' + fimC + ' de ' + todosCommits.length + ' • Página ' + estadoGit.paginaCommits + ' de ' + totalPagCommits + '</span><div class="paginador-btns"><button type="button" id="btn-commits-ant"' + (estadoGit.paginaCommits <= 1 ? ' disabled' : '') + '>Anterior</button><button type="button" id="btn-commits-prox"' + (estadoGit.paginaCommits >= totalPagCommits ? ' disabled' : '') + '>Próxima</button></div></div>'
            : '<p class="meta">Nenhum commit encontrado para o filtro selecionado.</p>'}
        </section>
      \`;

      const selAutor = document.getElementById('filtro-autor-git');
      if (selAutor) selAutor.addEventListener('change', (ev) => aplicarFiltroAutor(ev.target.value));

      const btnTAnt = document.getElementById('btn-trade-ant');
      const btnTProx = document.getElementById('btn-trade-prox');
      if (btnTAnt) btnTAnt.addEventListener('click', () => { if (trade.pagina > 1) { estadoGit.paginaTrade = trade.pagina - 1; estadoGit.commitSelecionado = null; renderizarAbaGit(); } });
      if (btnTProx) btnTProx.addEventListener('click', () => { if (trade.pagina < trade.totalPaginas) { estadoGit.paginaTrade = trade.pagina + 1; estadoGit.commitSelecionado = null; renderizarAbaGit(); } });

      conteudoEl.querySelectorAll('.ponto-commit').forEach((ponto) => {
        const selecionar = () => {
          const idx = Number.parseInt(ponto.getAttribute('data-commit-idx') || '', 10);
          if (Number.isFinite(idx)) { estadoGit.commitSelecionado = idx; renderizarAbaGit(); }
        };
        ponto.addEventListener('click', selecionar);
        ponto.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selecionar(); } });
      });

      const btnCAnt = document.getElementById('btn-commits-ant');
      const btnCProx = document.getElementById('btn-commits-prox');
      if (btnCAnt) btnCAnt.addEventListener('click', () => { if (estadoGit.paginaCommits > 1) { estadoGit.paginaCommits -= 1; renderizarAbaGit(); } });
      if (btnCProx) btnCProx.addEventListener('click', () => { if (estadoGit.paginaCommits < totalPagCommits) { estadoGit.paginaCommits += 1; renderizarAbaGit(); } });
    }
  `;
}
