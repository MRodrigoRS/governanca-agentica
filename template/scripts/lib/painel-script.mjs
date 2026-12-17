/**
 * ==============================================================================
 * Script Cliente do Painel Vivo — painel-script.mjs
 * ==============================================================================
 * Controla abas, polling inteligente em /api/governanca (2,5s), pausa em aba
 * oculta, destaque de mudanças e renderização das abas Governança & Git.
 * ==============================================================================
 */

export function obterScriptPainel() {
  return `
    const fmt = new Intl.NumberFormat('pt-BR');
    const conteudoEl = document.getElementById('conteudo');
    const tituloEl = document.getElementById('titulo-projeto');
    const metaEl = document.getElementById('meta-projeto');
    const pilulaEl = document.getElementById('pilula-vivo');
    const textoVivoEl = document.getElementById('texto-vivo');
    const btnVivoEl = document.getElementById('btn-ao-vivo');
    const bannerErroEl = document.getElementById('banner-erro');
    const msgErroEl = document.getElementById('msg-erro');

    const ITENS_POR_PAGINA = 10;
    const estado = {
      aba: 'governanca',
      filtroRoadmap: 'todas',
      paginaRoadmap: 1,
      aoVivo: true,
      encerrado: false,
      ultimaAssinatura: null,
      tarefasConcluidasAntes: new Set(),
      gov: null,
      git: null,
    };

    function escaparHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function anelSvg(percentual, cor) {
      const pct = Math.max(0, Math.min(100, Number(percentual) || 0));
      const raio = 23;
      const circ = 2 * Math.PI * raio;
      const offset = circ - (pct / 100) * circ;
      return '<svg class="anel-svg" viewBox="0 0 58 58" aria-hidden="true">'
        + '<circle class="anel-trilho" cx="29" cy="29" r="' + raio + '"></circle>'
        + '<circle class="anel-fill" cx="29" cy="29" r="' + raio + '" style="stroke:' + cor + ';stroke-dasharray:' + circ.toFixed(1) + ';stroke-dashoffset:' + offset.toFixed(1) + '"></circle>'
        + '</svg>';
    }

    function renderizarPipeline(delta) {
      const etapas = [
        { id: 'roadmap', etapa: 'roadmap', nome: 'Roadmap', ok: true },
        { id: 'proposal', etapa: 'proposal', nome: 'Proposal', ok: delta.artefatos.proposal },
        { id: 'design', etapa: 'design', nome: 'Design', ok: delta.artefatos.design },
        { id: 'specs', etapa: 'specs', nome: 'Specs', ok: delta.artefatos.specs },
        { id: 'tasks', etapa: 'tasks', nome: 'Tasks', ok: delta.artefatos.tasks && delta.tarefas.total > 0 && delta.tarefas.pendentes === 0 },
        { id: 'pronto_gate2', etapa: 'gate2', nome: 'Gate 2', ok: false },
      ];
      return '<div class="pipeline">' + etapas.map((e) => {
        const ehAtivo = delta.estagioAtual === e.id;
        const cls = ehAtivo ? 'no-stage ativo' : (e.ok ? 'no-stage feito' : 'no-stage');
        return '<button type="button" class="' + cls + '" data-etapa="' + e.etapa + '" title="Clique para ver o documento de ' + e.nome + '"><div class="bolinha"></div><div class="nome-stage">' + e.nome + '</div></button>';
      }).join('') + '</div>';
    }

    function renderizarAbaGovernanca() {
      const gov = estado.gov;
      if (!gov) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Carregando estado da governança</h2><p class="meta">Lendo openspec/, handoff e orçamento de contexto...</p></div>';
        return;
      }

      const delta = gov.deltaAtivo;
      const recemConcluidas = new Set();
      if (delta) {
        for (const t of delta.tarefas.itens) {
          if (t.concluida && estado.ultimaAssinatura && !estado.tarefasConcluidasAntes.has(t.texto)) {
            recemConcluidas.add(t.texto);
          }
        }
        estado.tarefasConcluidasAntes = new Set(delta.tarefas.itens.filter((t) => t.concluida).map((t) => t.texto));
      }

      const heroHtml = delta
        ? '<section class="hero-delta"><div class="hero-topo"><div><div class="meta">Delta OpenSpec Ativo</div><div class="hero-slug">'
          + escaparHtml(delta.slug) + '</div></div><div class="anel-wrap">'
          + anelSvg(delta.tarefas.percentual, '#4df3d7')
          + '<div><div style="font-size:1.2rem;font-weight:700">' + delta.tarefas.concluidas + '/' + delta.tarefas.total + '</div><div class="meta">tarefas concluídas (' + delta.tarefas.percentual + '%)</div></div></div></div>'
          + renderizarPipeline(delta) + '</section>'
        : '<section class="hero-delta"><div class="hero-topo"><div><div class="meta">Delta OpenSpec Ativo</div><div class="hero-slug">Nenhuma fatia em andamento</div><div class="meta">Fila livre para /proxima-fatia ou /fatiar</div></div><div class="anel-wrap">'
          + anelSvg(gov.roadmap.percentual, '#45dfa4')
          + '<div><div style="font-size:1.2rem;font-weight:700">' + gov.roadmap.concluidas + '/' + gov.roadmap.total + '</div><div class="meta">fatias entregues</div></div></div></div></section>';

      const tasksHtml = delta && delta.tarefas.itens.length
        ? '<ul class="lista-tasks">' + delta.tarefas.itens.map((t) => {
            const cls = 'item-task' + (t.concluida ? ' feita' : '') + (recemConcluidas.has(t.texto) ? ' recem-atualizado' : '');
            return '<li class="' + cls + '"><span class="check-icone">' + (t.concluida ? '&#10003;' : '') + '</span><span>' + escaparHtml(t.texto) + '</span></li>';
          }).join('') + '</ul>'
        : '<p class="meta">Nenhuma tarefa ativa em <code>openspec/changes/*/tasks.md</code>.</p>';

      const ctx = gov.contextoAbertura;
      const corCtx = ctx.nivel === 'enxuto' ? '#45dfa4' : (ctx.nivel === 'atencao' ? '#f9bd22' : '#ff7d8a');
      const pctCtx = Math.min(100, Math.round((ctx.totalTokens / 8000) * 100));
      const badgeCtx = ctx.nivel === 'enxuto' ? 'ok' : (ctx.nivel === 'atencao' ? 'alerta' : 'critico');
      const rotuloCtx = ctx.nivel === 'enxuto' ? 'enxuto' : (ctx.nivel === 'atencao' ? 'atenção' : 'alto');

      const handoffHtml = gov.handoff
        ? '<div class="card" style="margin-bottom:12px"><div class="rotulo">Handoff (.agents/handoff.md)</div><div style="margin-top:6px"><span class="badge ativo">' + escaparHtml(gov.handoff.status) + '</span></div><div class="detalhe" style="margin-top:8px">' + escaparHtml(gov.handoff.proximoPasso || 'Sem próximo passo registrado.') + '</div></div>'
        : '<div class="card" style="margin-bottom:12px"><div class="rotulo">Handoff Local</div><div class="detalhe" style="margin-top:6px">Nenhum <code>.agents/handoff.md</code> ativo no momento.</div></div>';

      const acima350 = estado.git ? estado.git.topArquivos.filter((a) => a.acimaLimite350).length : null;
      const matriz = gov.saude.matrizRequisitos;
      const upd = gov.saude.atualizacao;

      const fatiasFiltradas = gov.roadmap.fatias.filter((f) => estado.filtroRoadmap === 'todas' || f.status === estado.filtroRoadmap).slice().reverse();
      const totalPaginas = Math.max(1, Math.ceil(fatiasFiltradas.length / ITENS_POR_PAGINA));
      if (estado.paginaRoadmap > totalPaginas) estado.paginaRoadmap = totalPaginas;
      const inicioPag = (estado.paginaRoadmap - 1) * ITENS_POR_PAGINA;
      const fatiasPagina = fatiasFiltradas.slice(inicioPag, inicioPag + ITENS_POR_PAGINA);
      const fimPag = Math.min(fatiasFiltradas.length, inicioPag + fatiasPagina.length);
      const botoesFiltro = [
        ['todas', 'Todas (' + gov.roadmap.total + ')'],
        ['em_andamento', 'Ativas (' + gov.roadmap.emAndamento + ')'],
        ['pendente', 'Pendentes (' + gov.roadmap.pendentes + ')'],
        ['concluida', 'Concluídas (' + gov.roadmap.concluidas + ')'],
      ].map(([id, rot]) => '<button type="button" class="filtro-btn' + (estado.filtroRoadmap === id ? ' ativo' : '') + '" data-filtro="' + id + '">' + rot + '</button>').join('');

      conteudoEl.innerHTML = heroHtml + \`
        <section class="grid-2">
          <article class="painel">
            <h2>Checklist ao Vivo (tasks.md) <span class="badge">\${delta ? delta.tarefas.concluidas + '/' + delta.tarefas.total : '0/0'}</span></h2>
            \${tasksHtml}
          </article>
          <div>
            \${handoffHtml}
            <article class="painel" style="margin-bottom:12px">
              <h2>Orçamento de Contexto na Abertura <span class="badge \${badgeCtx}">\${escaparHtml(rotuloCtx)}</span></h2>
              <div class="barra-wrap">
                <div class="barra-topo"><span>\${fmt.format(ctx.totalTokens)} tokens • \${fmt.format(ctx.totalLinhas)} linhas</span><span>Ref. 8.000 tk</span></div>
                <div class="barra-trilho"><div class="barra-fill" style="width:\${pctCtx}%;background:\${corCtx}"></div></div>
              </div>
              <div class="meta">\${ctx.arquivos.map((a) => escaparHtml(a.caminho) + ' (' + fmt.format(a.tokens) + ' tk)').join(' • ') || 'Nenhum arquivo base encontrado.'}</div>
            </article>
            <article class="painel" style="margin-bottom:0">
              <h2>Saúde Rápida</h2>
              <div class="grid-cards" style="margin-bottom:0">
                <div class="card"><div class="rotulo">Arquivos &gt; 350 linhas</div><div class="valor">\${acima350 === null ? '—' : fmt.format(acima350)}</div><div class="detalhe">Catraca Artigo 14</div></div>
                <div class="card"><div class="rotulo">Matriz de Requisitos</div><div class="valor">\${matriz ? matriz.entregues + '/' + matriz.total : 'Opt-in'}</div><div class="detalhe">\${matriz ? matriz.pendentes + ' pendente(s)' : 'Não ativada'}</div></div>
                <div class="card"><div class="rotulo">Versão Governança</div><div class="valor">\${upd ? (upd.disponivel ? '<span class="badge alerta">Nova: ' + escaparHtml(upd.versaoMaisRecente) + '</span>' : '<span class="badge ok">Atualizada</span>') : '<span class="badge">Matriz/Local</span>'}</div><div class="detalhe">\${upd ? 'Atual: ' + escaparHtml(upd.versaoAtual) : 'Leitura passiva sem rede'}</div></div>
              </div>
            </article>
          </div>
        </section>

        <section class="painel">
          <h2>Mapa de Fatias (openspec/roadmap.md) <div class="filtros">\${botoesFiltro}</div></h2>
          <div class="barra-wrap">
            <div class="barra-topo"><span>Progresso acumulado do Roadmap</span><span>\${gov.roadmap.concluidas}/\${gov.roadmap.total} (\${gov.roadmap.percentual}%)</span></div>
            <div class="barra-trilho"><div class="barra-fill" style="width:\${gov.roadmap.percentual}%;background:#45dfa4"></div></div>
          </div>
          \${fatiasPagina.length ? '<div class="tabela-wrap"><table><thead><tr><th>Fatia</th><th>Status</th><th>Objetivo</th></tr></thead><tbody>'
            + fatiasPagina.map((f) => {
              const clsB = f.status === 'concluida' ? 'ok' : (f.status === 'em_andamento' ? 'ativo' : '');
              const txtB = f.status === 'concluida' ? 'Concluída' : (f.status === 'em_andamento' ? 'Em andamento' : 'Pendente');
              return '<tr><td class="mono">' + escaparHtml(f.id) + '</td><td><span class="badge ' + clsB + '">' + txtB + '</span></td><td>' + escaparHtml(f.resumo || '—') + '</td></tr>';
            }).join('') + '</tbody></table></div>'
            + '<div class="paginador"><span class="meta">Mostrando ' + (inicioPag + 1) + '–' + fimPag + ' de ' + fatiasFiltradas.length + ' • Página ' + estado.paginaRoadmap + ' de ' + totalPaginas + '</span><div class="paginador-btns"><button type="button" id="btn-pag-ant"' + (estado.paginaRoadmap <= 1 ? ' disabled' : '') + '>Anterior</button><button type="button" id="btn-pag-prox"' + (estado.paginaRoadmap >= totalPaginas ? ' disabled' : '') + '>Próxima</button></div></div>'
            : '<p class="meta">Nenhuma fatia encontrada para o filtro selecionado.</p>'}
        </section>
      \`;

      conteudoEl.querySelectorAll('[data-filtro]').forEach((btn) => {
        btn.addEventListener('click', () => {
          estado.filtroRoadmap = btn.getAttribute('data-filtro');
          estado.paginaRoadmap = 1;
          renderizarAbaGovernanca();
        });
      });
      const btnAnt = document.getElementById('btn-pag-ant');
      const btnProx = document.getElementById('btn-pag-prox');
      if (btnAnt) btnAnt.addEventListener('click', () => { if (estado.paginaRoadmap > 1) { estado.paginaRoadmap -= 1; renderizarAbaGovernanca(); } });
      if (btnProx) btnProx.addEventListener('click', () => { if (estado.paginaRoadmap < totalPaginas) { estado.paginaRoadmap += 1; renderizarAbaGovernanca(); } });
      conteudoEl.querySelectorAll('[data-etapa]').forEach((btn) => {
        btn.addEventListener('click', () => abrirModalEtapa(btn.getAttribute('data-etapa')));
      });
    }

    const modalEl = document.getElementById('modal-etapa');
    const modalTituloEl = document.getElementById('modal-titulo');
    const modalCaminhoEl = document.getElementById('modal-caminho');
    const modalCorpoEl = document.getElementById('modal-corpo');

    function fecharModalEtapa() {
      modalEl.classList.remove('aberto');
    }

    async function abrirModalEtapa(nome) {
      modalTituloEl.textContent = 'Carregando ' + nome + '...';
      modalCaminhoEl.textContent = '';
      modalCorpoEl.innerHTML = '<p class="meta">Lendo documento em disco...</p>';
      modalEl.classList.add('aberto');
      try {
        const res = await fetch('/api/etapa?nome=' + encodeURIComponent(nome), { cache: 'no-store' });
        if (!res.ok) throw new Error('Etapa indisponível.');
        const dados = await res.json();
        modalTituloEl.textContent = dados.titulo;
        modalCaminhoEl.textContent = dados.caminho;
        modalCorpoEl.innerHTML = dados.existe
          ? '<pre class="modal-pre">' + escaparHtml(dados.conteudo) + '</pre>'
          : '<p class="meta">Este documento ainda não foi gerado para a etapa <strong>' + escaparHtml(nome) + '</strong>.</p>';
      } catch {
        modalTituloEl.textContent = 'Não foi possível carregar a etapa';
        modalCorpoEl.innerHTML = '<p class="meta">Verifique se o servidor local está ativo e tente novamente.</p>';
      }
    }

    document.getElementById('btn-fechar-modal').addEventListener('click', fecharModalEtapa);
    modalEl.addEventListener('click', (ev) => { if (ev.target === modalEl) fecharModalEtapa(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fecharModalEtapa(); });

    function renderizarGraficoLinhas(serie) {
      if (!serie.length) return '<p class="meta">Sem histórico de commits para exibir.</p>';
      const ultimos = serie.slice(-30);
      const maxVal = Math.max(1, ...ultimos.map((d) => Math.max(d.adicoes, d.remocoes)));
      const largura = 640;
      const altura = 156;
      const passo = largura / ultimos.length;
      const barras = ultimos.map((d, i) => {
        const x = i * passo + 2;
        const w = Math.max(3, (passo - 6) / 2);
        const hAdd = Math.max(2, (d.adicoes / maxVal) * (altura - 16));
        const hDel = Math.max(2, (d.remocoes / maxVal) * (altura - 16));
        return '<rect class="barra-svg" rx="2" x="' + x + '" y="' + (altura - hAdd) + '" width="' + w + '" height="' + hAdd + '" fill="#45dfa4"><title>' + escaparHtml(d.data) + ': +' + d.adicoes + '</title></rect>'
          + '<rect class="barra-svg" rx="2" x="' + (x + w + 1) + '" y="' + (altura - hDel) + '" width="' + w + '" height="' + hDel + '" fill="#ff7d8a"><title>' + escaparHtml(d.data) + ': -' + d.remocoes + '</title></rect>';
      }).join('');
      return '<svg class="grafico" viewBox="0 0 ' + largura + ' ' + altura + '" role="img" aria-label="Adições e remoções por dia">' + barras + '</svg>'
        + '<div class="meta">Últimos ' + ultimos.length + ' dias com commits (<span class="pos">verde: +linhas</span> | <span class="neg">vermelho: -linhas</span>)</div>';
    }

    function renderizarAbaGit() {
      const dados = estado.git;
      if (!dados) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Carregando métricas Git</h2><p class="meta">Analisando histórico de commits e arquivos rastreados...</p></div>';
        return;
      }
      if (!dados.resumo.totalCommits && !dados.resumo.totalArquivos) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Repositório vazio</h2><p class="meta">Faça o primeiro commit para visualizar commits, linhas e tokens.</p></div>';
        return;
      }
      const saldo = dados.resumo.adicoesTotais - dados.resumo.remocoesTotais;
      const totalTokens = Math.max(1, dados.resumo.tokensEstimados);
      const cats = [
        { nome: 'Produção', d: dados.categorias.producao, cor: '#4df3d7' },
        { nome: 'Testes', d: dados.categorias.testes, cor: '#45dfa4' },
        { nome: 'Docs & Governança', d: dados.categorias.documentacao, cor: '#b8a4ff' },
      ];
      conteudoEl.innerHTML = \`
        <section class="grid-cards">
          <article class="card"><div class="rotulo">Commits analisados</div><div class="valor">\${fmt.format(dados.resumo.totalCommits)}</div><div class="detalhe">\${fmt.format(dados.resumo.totalAutores)} autor(es)</div></article>
          <article class="card"><div class="rotulo">Arquivos rastreados</div><div class="valor">\${fmt.format(dados.resumo.totalArquivos)}</div><div class="detalhe">Lockfiles e binários filtrados</div></article>
          <article class="card"><div class="rotulo">Linhas úteis atuais</div><div class="valor">\${fmt.format(dados.resumo.linhasUteis)}</div><div class="detalhe">Sem linhas em branco</div></article>
          <article class="card"><div class="rotulo">Tokens estimados</div><div class="valor">\${fmt.format(dados.resumo.tokensEstimados)}</div><div class="detalhe">Heurística ~4 chars/token</div></article>
          <article class="card"><div class="rotulo">Movimentação histórica</div><div class="valor"><span class="pos">+\${fmt.format(dados.resumo.adicoesTotais)}</span> / <span class="neg">-\${fmt.format(dados.resumo.remocoesTotais)}</span></div><div class="detalhe">Saldo líquido: \${saldo >= 0 ? '+' : ''}\${fmt.format(saldo)}</div></article>
        </section>
        <section class="grid-2">
          <article class="painel"><h2>Evolução de Linhas (+ / -)</h2>\${renderizarGraficoLinhas(dados.serieTemporal)}</article>
          <article class="painel"><h2>Distribuição por Categoria (Tokens)</h2>\${cats.map((c) => {
            const pct = Math.round((c.d.tokens / totalTokens) * 100);
            return '<div class="barra-wrap"><div class="barra-topo"><span>' + c.nome + ' (' + fmt.format(c.d.arquivos) + ' arqs • ' + fmt.format(c.d.linhas) + ' linhas)</span><span>' + fmt.format(c.d.tokens) + ' tk (' + pct + '%)</span></div><div class="barra-trilho"><div class="barra-fill" style="width:' + pct + '%;background:' + c.cor + '"></div></div></div>';
          }).join('')}</article>
        </section>
        <section class="grid-2">
          <article class="painel"><h2>Top Arquivos por Tokens &amp; Saúde (Artigo 14)</h2><div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Linhas</th><th>Tokens</th><th>Status</th></tr></thead><tbody>\${dados.topArquivos.map((a) => '<tr><td class="mono">' + escaparHtml(a.caminho) + '</td><td>' + fmt.format(a.linhasUteis) + '</td><td>' + fmt.format(a.tokensEstimados) + '</td><td>' + (a.acimaLimite350 ? '<span class="badge alerta">&gt; 350 linhas</span>' : '<span class="badge">' + escaparHtml(a.categoria) + '</span>') + '</td></tr>').join('')}</tbody></table></div></article>
          <article class="painel"><h2>Hotspots (Arquivos Mais Alterados)</h2><div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Edições</th><th>+ / -</th></tr></thead><tbody>\${dados.hotspots.map((h) => '<tr><td class="mono">' + escaparHtml(h.caminho) + '</td><td>' + fmt.format(h.alteracoes) + '</td><td><span class="pos">+' + fmt.format(h.adicoes) + '</span> <span class="neg">-' + fmt.format(h.remocoes) + '</span></td></tr>').join('')}</tbody></table></div></article>
        </section>
        <section class="painel"><h2>Commits Recentes</h2><div class="tabela-wrap"><table><thead><tr><th>Data</th><th>Autor</th><th>Mensagem</th><th>+ / -</th></tr></thead><tbody>\${dados.commitsRecentes.map((c) => '<tr><td>' + escaparHtml(new Date(c.data).toLocaleDateString('pt-BR')) + '</td><td>' + escaparHtml(c.autor) + '</td><td>' + escaparHtml(c.mensagem) + '</td><td><span class="pos">+' + fmt.format(c.adicoes) + '</span> <span class="neg">-' + fmt.format(c.remocoes) + '</span></td></tr>').join('')}</tbody></table></div></section>
      \`;
    }

    function renderizarAbaAtual() {
      if (estado.aba === 'governanca') renderizarAbaGovernanca();
      else if (estado.aba === 'documentos') renderizarAbaDocumentos();
      else renderizarAbaGit();
    }

    function atualizarCabecalho(horaIso) {
      if (estado.git && estado.git.projeto) {
        tituloEl.textContent = 'Painel do Projeto — ' + estado.git.projeto.nome;
        metaEl.textContent = 'Branch: ' + estado.git.projeto.branch + ' • Atualizado em ' + new Date(horaIso).toLocaleTimeString('pt-BR');
      } else {
        metaEl.textContent = 'Atualizado em ' + new Date(horaIso).toLocaleTimeString('pt-BR');
      }
    }

    async function carregarTudo() {
      if (estado.encerrado) return;
      try {
        const res = await fetch('/api/metricas', { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao consultar métricas.');
        const dados = await res.json();
        estado.git = dados;
        estado.gov = dados.governanca || null;
        estado.ultimaAssinatura = estado.gov ? estado.gov.assinatura : null;
        bannerErroEl.classList.remove('visivel');
        atualizarCabecalho(dados.geradoEm);
        renderizarAbaAtual();
      } catch {
        msgErroEl.textContent = 'Conexão perdida com o servidor local. Mantendo o último estado válido.';
        bannerErroEl.classList.add('visivel');
      }
    }

    async function pollingGovernanca() {
      if (!estado.aoVivo || estado.encerrado || document.hidden) return;
      try {
        const res = await fetch('/api/governanca', { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha no polling.');
        const gov = await res.json();
        bannerErroEl.classList.remove('visivel');
        atualizarCabecalho(gov.geradoEm);
        if (gov.assinatura !== estado.ultimaAssinatura) {
          estado.gov = gov;
          if (estado.aba === 'governanca') renderizarAbaGovernanca();
          estado.ultimaAssinatura = gov.assinatura;
        }
      } catch {
        msgErroEl.textContent = 'Falha temporária no polling ao vivo.';
        bannerErroEl.classList.add('visivel');
      }
    }

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        estado.aba = btn.getAttribute('data-aba');
        document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        renderizarAbaAtual();
      });
    });

    btnVivoEl.addEventListener('click', () => {
      estado.aoVivo = !estado.aoVivo;
      pilulaEl.classList.toggle('pausado', !estado.aoVivo);
      textoVivoEl.textContent = estado.aoVivo ? 'Ao vivo' : 'Pausado';
      btnVivoEl.textContent = estado.aoVivo ? 'Pausar Ao vivo' : 'Retomar Ao vivo';
      if (estado.aoVivo) pollingGovernanca();
    });

    document.getElementById('btn-atualizar').addEventListener('click', carregarTudo);
    document.getElementById('btn-tentar').addEventListener('click', carregarTudo);
    document.getElementById('btn-encerrar').addEventListener('click', async () => {
      estado.encerrado = true;
      estado.aoVivo = false;
      try { await fetch('/api/encerrar', { method: 'POST' }); } catch {}
      pilulaEl.classList.add('pausado');
      textoVivoEl.textContent = 'Encerrado';
      conteudoEl.innerHTML = '<div class="estado"><h2>Servidor encerrado</h2><p class="meta">Você pode fechar esta aba com segurança.</p></div>';
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && estado.aoVivo) pollingGovernanca();
    });

    carregarTudo();
    setInterval(pollingGovernanca, 2500);
  `;
}
