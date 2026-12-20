/**
 * ==============================================================================
 * Script Cliente da Aba Mapa & Grafo — painel-script-grafo.mjs
 * ==============================================================================
 * Renderiza grafo SVG interativo (Módulos vs. Arquivos, busca/filtro, pan/zoom,
 * arestas ancoradas nas bordas, painel lateral clicável) e sub-visão Diagramas
 * do Sistema (layout topológico SVG offline + Copiar Mermaid).
 * ==============================================================================
 */

export function obterScriptGrafoPainel() {
  return `
    const estadoGrafo = {
      carregado: false, erro: false, dados: null,
      subAba: 'grafo', modo: 'modulos', foco: 'todos', busca: '',
      selecionado: null, zoom: 1, panX: 0, panY: 0, timerPoll: null,
    };

    const truncar = (txt, max) => {
      const s = String(txt || '');
      return s.length > max ? s.slice(0, max - 1) + '…' : s;
    };

    async function carregarGrafo(silencioso) {
      try {
        const res = await fetch('/api/grafo', { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao carregar grafo.');
        estadoGrafo.dados = await res.json();
        estadoGrafo.carregado = true;
        estadoGrafo.erro = false;
        if (estado.aba === 'grafo') renderizarAbaGrafo();
      } catch {
        estadoGrafo.carregado = true;
        estadoGrafo.erro = true;
        if (!silencioso && estado.aba === 'grafo') renderizarAbaGrafo();
      }
    }

    function iniciarPollingGrafo() {
      if (estadoGrafo.timerPoll) return;
      estadoGrafo.timerPoll = setInterval(async () => {
        if (estado.aba !== 'grafo' || !estado.aoVivo || estado.encerrado || document.hidden || !estadoGrafo.dados) return;
        try {
          const res = await fetch('/api/grafo?apenasAssinatura=1', { cache: 'no-store' });
          if (!res.ok) return;
          const sig = await res.json();
          if (sig.assinatura && sig.assinatura !== estadoGrafo.dados.assinatura) await carregarGrafo(true);
        } catch {}
      }, 5000);
    }

    const corDoNo = (n) => n.emCiclo ? '#ff7d8a' : (n.ehHub ? '#4df3d7' : (n.ehOrfao ? '#f9bd22' : '#b8a4ff'));
    const raioDoNo = (n) => Math.min(22, 10 + Math.sqrt((n.inDegree || 0) + 1) * 3);

    function layoutGrafo(nos) {
      const n = nos.length;
      if (!n) return { pos: new Map(), w: 820, h: 480 };
      const pos = new Map();
      const hubs = nos.filter((x) => x.ehHub).sort((a, b) => b.inDegree - a.inDegree);
      const outros = nos.filter((x) => !x.ehHub).sort((a, b) => (a.pasta || a.id).localeCompare(b.pasta || b.id));
      const w = n <= 6 ? 820 : Math.max(880, Math.min(1800, 380 + n * 24));
      const h = n <= 6 ? 480 : Math.max(520, Math.min(1200, 300 + n * 16));
      const cx = w / 2, cy = h / 2;
      if (n <= 6) {
        const r = Math.min(w, h) * 0.31;
        nos.forEach((no, i) => {
          const ang = (2 * Math.PI * i) / n - Math.PI / 2 + (n === 3 ? 0.35 : 0);
          pos.set(no.id, { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) });
        });
      } else if (hubs.length && outros.length) {
        const rInt = Math.min(w, h) * (hubs.length === 1 ? 0 : 0.17);
        hubs.forEach((no, i) => {
          const ang = (2 * Math.PI * i) / hubs.length - Math.PI / 2;
          pos.set(no.id, { x: cx + rInt * Math.cos(ang), y: cy + rInt * Math.sin(ang) });
        });
        const rExt = Math.min(w, h) * 0.4;
        outros.forEach((no, i) => {
          const ang = (2 * Math.PI * i) / outros.length - Math.PI / 2;
          pos.set(no.id, { x: cx + rExt * Math.cos(ang), y: cy + rExt * Math.sin(ang) });
        });
      } else {
        const r = Math.min(w, h) * 0.38;
        nos.forEach((no, i) => {
          const ang = (2 * Math.PI * i) / n - Math.PI / 2;
          pos.set(no.id, { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) });
        });
      }
      return { pos, w, h };
    }

    function calcularArestaCurva(a, b, rA, rB, curvar) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist, uy = dy / dist;
      const x1 = a.x + ux * (rA + 2), y1 = a.y + uy * (rA + 2);
      const x2 = b.x - ux * (rB + 6), y2 = b.y - uy * (rB + 6);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (!curvar) return { d: 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + x2.toFixed(1) + ' ' + y2.toFixed(1), lx: mx, ly: my };
      const px = -uy, py = ux;
      const off = Math.min(54, dist * 0.18);
      const qx = mx + px * off, qy = my + py * off;
      return { d: 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q ' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1), lx: (x1 + 2 * qx + x2) / 4, ly: (y1 + 2 * qy + y2) / 4 };
    }

    function renderizarLateralGrafo(no) {
      if (!no) {
        const ciclos = (estadoGrafo.dados && estadoGrafo.dados.ciclos) || [];
        return '<aside class="grafo-lateral"><h3>Inspeção de Nó</h3>'
          + '<p class="meta">Clique em um nó ou rótulo no grafo para ver <em>Importa</em> e <em>Importado por</em>.</p>'
          + (ciclos.length ? '<div class="badge critico">' + ciclos.length + ' ciclo(s) detectado(s)</div>'
            + '<div class="meta mono">' + ciclos.slice(0, 4).map((c) => escaparHtml(c.join(' → '))).join('<br>') + '</div>'
            : '<div class="badge ok">Sem dependências circulares</div>')
          + '</aside>';
      }
      const btnLista = (lista, tipo) => lista.length
        ? lista.map((id) => '<button type="button" class="grafo-rel-btn mono" data-nav-no="' + escaparHtml(id) + '">' + (tipo === 'in' ? '← ' : '→ ') + escaparHtml(id) + '</button>').join('')
        : '<span class="meta">Nenhum</span>';
      const mostrarSub = no.nome && no.nome !== no.id;
      return '<aside class="grafo-lateral">'
        + '<h3>' + escaparHtml(no.nome || no.id) + '</h3>'
        + (mostrarSub ? '<div class="meta mono">' + escaparHtml(no.id) + '</div>' : '')
        + '<div class="skill-badges">'
        + (no.ehHub ? '<span class="badge ativo">Hub</span>' : '')
        + (no.ehOrfao ? '<span class="badge alerta">Órfão</span>' : '')
        + (no.emCiclo ? '<span class="badge critico">Em ciclo</span>' : '')
        + (no.ehTeste ? '<span class="badge">Teste</span>' : '')
        + '</div>'
        + '<div class="meta">Entrada: <strong>' + no.inDegree + '</strong> • Saída: <strong>' + no.outDegree + '</strong>'
        + (no.arquivos ? ' • ' + no.arquivos + ' arquivo(s)' : '') + '</div>'
        + '<div><div class="doc-grupo-titulo">Importado por (' + no.importadoPor.length + ')</div><div class="grafo-rel-lista">' + btnLista(no.importadoPor, 'in') + '</div></div>'
        + '<div><div class="doc-grupo-titulo">Importa (' + no.importa.length + ')</div><div class="grafo-rel-lista">' + btnLista(no.importa, 'out') + '</div></div>'
        + '</aside>';
    }

    function ligarInteracoesGrafo() {
      const wrap = document.getElementById('grafo-canvas-wrap');
      const gCam = document.getElementById('grafo-camera');
      const aplicarTransform = () => { if (gCam) gCam.setAttribute('transform', 'translate(' + estadoGrafo.panX + ',' + estadoGrafo.panY + ') scale(' + estadoGrafo.zoom.toFixed(2) + ')'); };
      if (wrap) {
        let arrastando = false, sx = 0, sy = 0;
        wrap.addEventListener('pointerdown', (ev) => {
          if (ev.target.closest('.grafo-no') || ev.target.closest('.grafo-controles')) return;
          arrastando = true; sx = ev.clientX - estadoGrafo.panX; sy = ev.clientY - estadoGrafo.panY;
        });
        wrap.addEventListener('pointermove', (ev) => {
          if (!arrastando) return;
          estadoGrafo.panX = ev.clientX - sx; estadoGrafo.panY = ev.clientY - sy; aplicarTransform();
        });
        const soltar = () => { arrastando = false; };
        wrap.addEventListener('pointerup', soltar);
        wrap.addEventListener('pointerleave', soltar);
        wrap.addEventListener('wheel', (ev) => {
          ev.preventDefault();
          estadoGrafo.zoom = Math.max(0.35, Math.min(2.8, estadoGrafo.zoom * (ev.deltaY < 0 ? 1.12 : 0.9)));
          aplicarTransform();
        }, { passive: false });
      }
      const btn = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
      btn('btn-zoom-in', () => { estadoGrafo.zoom = Math.min(2.8, estadoGrafo.zoom * 1.2); aplicarTransform(); });
      btn('btn-zoom-out', () => { estadoGrafo.zoom = Math.max(0.35, estadoGrafo.zoom / 1.2); aplicarTransform(); });
      btn('btn-zoom-reset', () => { estadoGrafo.zoom = 1; estadoGrafo.panX = 0; estadoGrafo.panY = 0; aplicarTransform(); });
      conteudoEl.querySelectorAll('[data-no-id]').forEach((el) => el.addEventListener('click', () => {
        const id = el.getAttribute('data-no-id');
        estadoGrafo.selecionado = estadoGrafo.selecionado === id ? null : id;
        renderizarAbaGrafo();
      }));
      conteudoEl.querySelectorAll('[data-nav-no]').forEach((el) => el.addEventListener('click', () => { estadoGrafo.selecionado = el.getAttribute('data-nav-no'); renderizarAbaGrafo(); }));
    }

    function renderizarAbaGrafo() {
      iniciarPollingGrafo();
      if (!estadoGrafo.carregado) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Mapeando imports e diagramas</h2><p class="meta">Lendo arquivos locais (JS/TS/Python) e blocos Mermaid...</p></div>';
        carregarGrafo(false);
        return;
      }
      if (estadoGrafo.erro || !estadoGrafo.dados) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Falha ao carregar grafo</h2><p class="meta">Verifique se o servidor local está ativo.</p><button type="button" id="btn-retry-grafo">Tentar novamente</button></div>';
        const r = document.getElementById('btn-retry-grafo');
        if (r) r.addEventListener('click', () => { estadoGrafo.carregado = false; renderizarAbaGrafo(); });
        return;
      }

      const d = estadoGrafo.dados, r = d.resumo;
      const subtabs = '<div class="grafo-subtabs">'
        + '<button type="button" class="filtro-btn' + (estadoGrafo.subAba === 'grafo' ? ' ativo' : '') + '" data-sub-grafo="grafo">Grafo do Sistema</button>'
        + '<button type="button" class="filtro-btn' + (estadoGrafo.subAba === 'diagramas' ? ' ativo' : '') + '" data-sub-grafo="diagramas">Diagramas do Sistema (' + r.diagramas + ')</button>'
        + '</div>';

      if (estadoGrafo.subAba === 'diagramas') {
        const fontes = new Set(d.diagramas.map((x) => x.caminho)).size;
        const flows = d.diagramas.filter((x) => x.tipo === 'flowchart' || x.tipo === 'graph').length;
        const ers = d.diagramas.filter((x) => x.tipo === 'erDiagram').length;
        const kpisDiag = '<section class="grid-cards">'
          + '<div class="card"><div class="rotulo">Diagramas</div><div class="valor">' + fmt.format(r.diagramas) + '</div><div class="detalhe">Extraídos offline</div></div>'
          + '<div class="card"><div class="rotulo">Fluxogramas</div><div class="valor">' + fmt.format(flows) + '</div><div class="detalhe">flowchart / graph</div></div>'
          + '<div class="card"><div class="rotulo">Modelos ER</div><div class="valor">' + fmt.format(ers) + '</div><div class="detalhe">erDiagram</div></div>'
          + '<div class="card"><div class="rotulo">Documentos Fonte</div><div class="valor">' + fmt.format(fontes) + '</div><div class="detalhe">arquitetura / índice</div></div></section>';
        const cards = d.diagramas.length ? d.diagramas.map((diag, i) => '<article class="diagrama-card">'
          + '<div class="diagrama-topo"><div><div class="doc-nome">' + escaparHtml(diag.titulo) + '</div><div class="doc-sub mono">' + escaparHtml(diag.caminho) + ' • ' + escaparHtml(diag.tipo) + '</div></div>'
          + '<div class="diagrama-acoes"><button type="button" data-copiar-diag="' + i + '">Copiar Mermaid</button><button type="button" data-ver-diag="' + i + '">Ver código</button></div></div>'
          + renderizarSvgDiagrama(diag) + '</article>').join('')
          : '<p class="meta">Nenhum bloco <code>mermaid</code> encontrado em <code>docs/arquitetura.md</code> ou <code>docs/conhecimento/INDICE.md</code>.</p>';
        conteudoEl.innerHTML = kpisDiag + '<section class="painel"><h2>Diagramas do Sistema ' + subtabs + '</h2><div class="diagramas-grid">' + cards + '</div></section>';
      } else {
        const ehMod = estadoGrafo.modo === 'modulos';
        const baseNos = ehMod ? d.modulos : d.arquivos;
        const baseArestas = ehMod ? d.arestasModulos : d.arestasArquivos;
        const termo = estadoGrafo.busca.trim().toLowerCase();
        const nosVisiveis = baseNos.filter((n) => {
          if (estadoGrafo.foco === 'hubs' && !n.ehHub) return false;
          if (estadoGrafo.foco === 'orfaos' && !n.ehOrfao) return false;
          if (estadoGrafo.foco === 'ciclos' && !n.emCiclo) return false;
          return !termo || n.id.toLowerCase().includes(termo) || (n.nome || '').toLowerCase().includes(termo);
        });
        const visSet = new Set(nosVisiveis.map((n) => n.id));
        if (estadoGrafo.selecionado && !visSet.has(estadoGrafo.selecionado)) estadoGrafo.selecionado = null;
        const arestasVis = baseArestas.filter((e) => visSet.has(e.de) && visSet.has(e.para));
        const selNo = baseNos.find((n) => n.id === estadoGrafo.selecionado) || null;
        const vizinhos = new Set(selNo ? [selNo.id, ...selNo.importa, ...selNo.importadoPor] : []);
        const nosMap = new Map(nosVisiveis.map((n) => [n.id, n]));
        const hubsModo = baseNos.filter((n) => n.ehHub).length;
        const orfaosModo = baseNos.filter((n) => n.ehOrfao).length;
        const ciclosModo = baseNos.filter((n) => n.emCiclo).length;
        const kpis = '<section class="grid-cards">'
          + '<div class="card"><div class="rotulo">' + (ehMod ? 'Módulos' : 'Arquivos') + '</div><div class="valor">' + fmt.format(baseNos.length) + '</div><div class="detalhe">' + fmt.format(r.arquivos) + ' arq • ' + fmt.format(r.modulos) + ' pastas</div></div>'
          + '<div class="card"><div class="rotulo">Conexões</div><div class="valor">' + fmt.format(baseArestas.length) + '</div><div class="detalhe">Imports relativos</div></div>'
          + '<div class="card"><div class="rotulo">Hubs (' + (ehMod ? 'mód.' : 'arq.') + ')</div><div class="valor">' + fmt.format(hubsModo) + '</div><div class="detalhe">Maior entrada</div></div>'
          + '<div class="card"><div class="rotulo">Órfãos (' + (ehMod ? 'mód.' : 'arq.') + ')</div><div class="valor">' + fmt.format(orfaosModo) + '</div><div class="detalhe">in-degree = 0</div></div>'
          + '<div class="card"><div class="rotulo">Em Ciclo (' + (ehMod ? 'mód.' : 'arq.') + ')</div><div class="valor">' + fmt.format(ciclosModo) + '</div><div class="detalhe"><span class="badge ' + (ciclosModo ? 'critico' : 'ok') + '">' + (ciclosModo ? 'Atenção' : 'Limpo') + '</span></div></div>'
          + '</section>';
        const { pos, w, h } = layoutGrafo(nosVisiveis);
        const curvarArestas = ehMod || nosVisiveis.length <= 10;
        const pesosHtml = [];
        const svgArestas = arestasVis.map((e) => {
          const a = pos.get(e.de), b = pos.get(e.para);
          if (!a || !b) return '';
          const geo = calcularArestaCurva(a, b, raioDoNo(nosMap.get(e.de)), raioDoNo(nosMap.get(e.para)), curvarArestas);
          const ligado = selNo && (e.de === selNo.id || e.para === selNo.id);
          const mUrl = e.emCiclo ? '#seta-grafo-ciclo' : (ligado ? '#seta-grafo-destaque' : '#seta-grafo');
          const cls = 'grafo-aresta' + (e.emCiclo ? ' ciclo' : '') + (ligado ? ' destaque' : (selNo ? ' apagada' : ''));
          if (ehMod && e.peso) {
            const pCls = 'grafo-peso' + (selNo && !ligado ? ' apagado' : '');
            pesosHtml.push('<g class="' + pCls + '"><rect x="' + (geo.lx - 13).toFixed(1) + '" y="' + (geo.ly - 9).toFixed(1) + '" width="26" height="17" rx="5"></rect><text x="' + geo.lx.toFixed(1) + '" y="' + (geo.ly + 3).toFixed(1) + '" text-anchor="middle">' + e.peso + '</text></g>');
          }
          return '<path class="' + cls + '" d="' + geo.d + '" marker-end="url(' + mUrl + ')" />';
        }).join('');
        const modoDenso = !ehMod && nosVisiveis.length > 28;
        const svgNos = nosVisiveis.map((n) => {
          const pt = pos.get(n.id);
          const cor = corDoNo(n), raio = raioDoNo(n);
          const apag = selNo && !vizinhos.has(n.id);
          const sel = selNo && selNo.id === n.id;
          const sempreVisivel = !modoDenso || n.ehHub || n.emCiclo || sel || (selNo && vizinhos.has(n.id));
          const rot = truncar(ehMod ? n.id : n.nome, ehMod ? 26 : 22);
          return '<g class="grafo-no' + (apag ? ' apagado' : '') + (sempreVisivel ? '' : ' label-hover') + '" data-no-id="' + escaparHtml(n.id) + '" transform="translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')">'
            + '<title>' + escaparHtml(n.id) + ' (in:' + n.inDegree + ' out:' + n.outDegree + ')</title>'
            + '<circle r="' + raio.toFixed(1) + '" fill="' + cor + '" fill-opacity="0.22" stroke="' + cor + '" stroke-width="' + (sel ? 3 : 1.7) + '"></circle>'
            + '<text y="' + (raio + 14).toFixed(1) + '" text-anchor="middle">' + escaparHtml(rot) + '</text></g>';
        }).join('');
        const toolbar = '<div class="docs-toolbar">'
          + '<button type="button" class="filtro-btn' + (ehMod ? ' ativo' : '') + '" data-modo-grafo="modulos">Módulos</button>'
          + '<button type="button" class="filtro-btn' + (!ehMod ? ' ativo' : '') + '" data-modo-grafo="arquivos">Arquivos</button>'
          + '<select id="filtro-foco-grafo" class="select-filtro" aria-label="Filtrar categoria">'
          + [['todos', 'Todos'], ['hubs', 'Hubs'], ['orfaos', 'Órfãos'], ['ciclos', 'Em ciclo']].map(([id, rot]) => '<option value="' + id + '"' + (estadoGrafo.foco === id ? ' selected' : '') + '>' + rot + '</option>').join('')
          + '</select>'
          + '<input id="busca-grafo" class="input-busca" type="search" placeholder="Filtrar pasta ou arquivo..." value="' + escaparHtml(estadoGrafo.busca) + '" />'
          + '</div>';
        const defs = '<defs>'
          + '<marker id="seta-grafo" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#93a4b7" fill-opacity="0.72"/></marker>'
          + '<marker id="seta-grafo-destaque" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#4df3d7"/></marker>'
          + '<marker id="seta-grafo-ciclo" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ff7d8a"/></marker></defs>';
        conteudoEl.innerHTML = kpis + '<section class="painel"><h2>Mapa &amp; Grafo ' + subtabs + '</h2>' + toolbar
          + (modoDenso ? '<p class="meta" style="margin:-6px 0 10px">Visão densa (' + nosVisiveis.length + ' arquivos): rótulos de arquivos comuns aparecem ao passar o mouse ou filtrar.</p>' : '')
          + '<div class="grafo-layout"><div class="grafo-canvas-wrap" id="grafo-canvas-wrap">'
          + '<div class="grafo-controles"><button type="button" id="btn-zoom-out">−</button><button type="button" id="btn-zoom-reset">Reset</button><button type="button" id="btn-zoom-in">+</button></div>'
          + (nosVisiveis.length ? '<svg class="grafo-svg" viewBox="0 0 ' + w + ' ' + h + '">' + defs + '<g id="grafo-camera" transform="translate(' + estadoGrafo.panX + ',' + estadoGrafo.panY + ') scale(' + estadoGrafo.zoom.toFixed(2) + ')">' + svgArestas + pesosHtml.join('') + svgNos + '</g></svg>' : '<div class="grafo-vazio"><p class="meta">Nenhum nó corresponde ao filtro atual.</p></div>')
          + '<div class="grafo-legenda"><span><i class="dot-leg" style="background:#4df3d7"></i>Hub</span><span><i class="dot-leg" style="background:#f9bd22"></i>Órfão</span><span><i class="dot-leg" style="background:#ff7d8a"></i>Ciclo</span><span><i class="dot-leg" style="background:#b8a4ff"></i>Normal</span></div>'
          + '</div>' + renderizarLateralGrafo(selNo) + '</div></section>';
        ligarInteracoesGrafo();
      }

      conteudoEl.querySelectorAll('[data-sub-grafo]').forEach((el) => el.addEventListener('click', () => { estadoGrafo.subAba = el.getAttribute('data-sub-grafo'); renderizarAbaGrafo(); }));
      conteudoEl.querySelectorAll('[data-modo-grafo]').forEach((el) => el.addEventListener('click', () => { estadoGrafo.modo = el.getAttribute('data-modo-grafo'); estadoGrafo.selecionado = null; renderizarAbaGrafo(); }));
      const selFoco = document.getElementById('filtro-foco-grafo');
      if (selFoco) selFoco.addEventListener('change', (ev) => { estadoGrafo.foco = ev.target.value; renderizarAbaGrafo(); });
      const inpBusca = document.getElementById('busca-grafo');
      if (inpBusca) inpBusca.addEventListener('input', (ev) => {
        estadoGrafo.busca = ev.target.value;
        const p = ev.target.selectionStart;
        renderizarAbaGrafo();
        const novo = document.getElementById('busca-grafo');
        if (novo) { novo.focus(); novo.setSelectionRange(p, p); }
      });
      conteudoEl.querySelectorAll('[data-copiar-diag]').forEach((el) => el.addEventListener('click', async () => {
        const diag = d.diagramas[Number(el.getAttribute('data-copiar-diag'))];
        if (!diag) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(diag.codigo);
          else { const ta = document.createElement('textarea'); ta.value = diag.codigo; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); }
          el.textContent = 'Copiado!'; setTimeout(() => { el.textContent = 'Copiar Mermaid'; }, 1600);
        } catch {}
      }));
      conteudoEl.querySelectorAll('[data-ver-diag]').forEach((el) => el.addEventListener('click', () => {
        const diag = d.diagramas[Number(el.getAttribute('data-ver-diag'))];
        if (!diag) return;
        modalTituloEl.textContent = diag.titulo; modalCaminhoEl.textContent = diag.caminho + ' • ' + diag.tipo;
        modalCorpoEl.innerHTML = '<pre class="modal-pre">' + escaparHtml(diag.codigo) + '</pre>';
        definirTextoModal(diag.codigo); modalEl.classList.add('aberto');
      }));
    }
  `;
}
