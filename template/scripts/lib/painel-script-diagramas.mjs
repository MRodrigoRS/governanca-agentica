/**
 * ==============================================================================
 * Script Cliente — Sub-visão Diagramas do Sistema (painel-script-diagramas.mjs)
 * ==============================================================================
 * Layout topológico BFS e renderização SVG offline para blocos Mermaid
 * (`flowchart`/`graph` e `erDiagram`) extraídos de docs/arquitetura.md e INDICE.
 * ==============================================================================
 */

export function obterScriptDiagramasPainel() {
  return `
    function quebrarDuasLinhas(texto, max) {
      const limpo = String(texto || '').replace(/\\s+/g, ' ').trim();
      if (limpo.length <= max) return [limpo];
      let corte = limpo.lastIndexOf(' ', max);
      if (corte < Math.floor(max * 0.45)) corte = max;
      return [limpo.slice(0, corte).trim(), truncar(limpo.slice(corte).trim(), max)];
    }

    function layoutTopologico(itens, arestas) {
      const inDeg = new Map(itens.map((it) => [it.id, 0]));
      const adj = new Map(itens.map((it) => [it.id, []]));
      for (const e of arestas) {
        if (!inDeg.has(e.de) || !inDeg.has(e.para) || e.de === e.para) continue;
        adj.get(e.de).push(e.para);
        inDeg.set(e.para, inDeg.get(e.para) + 1);
      }
      const nivel = new Map();
      const fila = itens.filter((it) => inDeg.get(it.id) === 0).map((it) => it.id);
      if (!fila.length && itens.length) fila.push(itens[0].id);
      fila.forEach((id) => nivel.set(id, 0));
      for (let i = 0; i < fila.length; i += 1) {
        const u = fila[i];
        for (const v of adj.get(u) || []) {
          const prox = (nivel.get(u) || 0) + 1;
          if (!nivel.has(v)) { nivel.set(v, prox); fila.push(v); }
        }
      }
      const camadas = new Map();
      for (const it of itens) {
        const lv = nivel.has(it.id) ? nivel.get(it.id) : 0;
        if (!camadas.has(lv)) camadas.set(lv, []);
        camadas.get(lv).push(it);
      }
      return [...camadas.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    }

    function renderizarSvgDiagrama(diag) {
      const p = diag.preview;
      if (!p || !p.suportado) {
        return '<div class="meta">Preview estruturado offline não disponível para <code>' + escaparHtml(diag.tipo) + '</code>. Use <strong>Ver código</strong> ou <strong>Copiar Mermaid</strong>.</div>';
      }
      const mId = 'seta-diag-' + String(diag.id || '0').replace(/[^a-zA-Z0-9_-]/g, '_');
      const itens = p.entidades && p.entidades.length
        ? p.entidades.map((e) => ({ id: e.nome, rotulo: e.nome + (e.campos.length ? ' (' + e.campos.length + ')' : '') }))
        : p.nos;
      const arestas = p.arestas || [];
      const horizontal = p.direcao === 'LR' || p.direcao === 'RL';
      const camadas = layoutTopologico(itens, arestas);
      const lw = 215, lh = 54, gx = horizontal ? 64 : 118, gy = 74;
      const maxNaCamada = Math.max(1, ...camadas.map((c) => c.length));
      const pos = new Map();
      const idxCam = new Map();
      const w = horizontal ? camadas.length * lw + Math.max(0, camadas.length - 1) * gx + 48 : maxNaCamada * lw + Math.max(0, maxNaCamada - 1) * gx + 48;
      let temSaltoHorizontal = false;
      camadas.forEach((cam, ci) => {
        const span = cam.length * (horizontal ? lh : lw) + (cam.length - 1) * (horizontal ? gy : gx);
        const hBase = horizontal ? maxNaCamada * lh + Math.max(0, maxNaCamada - 1) * gy + 48 : 0;
        const inicio = ((horizontal ? hBase : w) - span) / 2;
        cam.forEach((it, idx) => {
          idxCam.set(it.id, { ci, idx });
          pos.set(it.id, {
            x: horizontal ? 24 + ci * (lw + gx) : inicio + idx * (lw + gx),
            y: horizontal ? inicio + idx * (lh + gy) : 24 + ci * (lh + gy),
          });
        });
      });
      for (const e of arestas) {
        const ia = idxCam.get(e.de), ib = idxCam.get(e.para);
        if (!horizontal && ia && ib && ia.ci === ib.ci && Math.abs(ia.idx - ib.idx) > 1) temSaltoHorizontal = true;
      }
      const h = (horizontal ? maxNaCamada * lh + Math.max(0, maxNaCamada - 1) * gy + 48 : camadas.length * lh + Math.max(0, camadas.length - 1) * gy + 48) + (temSaltoHorizontal ? 58 : 0);

      const edges = arestas.map((e) => {
        const a = pos.get(e.de), b = pos.get(e.para);
        const ia = idxCam.get(e.de), ib = idxCam.get(e.para);
        if (!a || !b) return '';
        let pathD = '', lx = 0, ly = 0;
        if (!horizontal && ia && ib && ia.ci === ib.ci && Math.abs(ia.idx - ib.idx) > 1) {
          const sx = a.x + lw / 2, sy = a.y + lh;
          const ex = b.x + lw / 2, ey = b.y + lh + 5;
          const qx = (sx + ex) / 2, qy = Math.max(sy, ey) + 82;
          pathD = 'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' Q ' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
          lx = (sx + 2 * qx + ex) / 4; ly = (sy + 2 * qy + ey) / 4;
        } else {
          const x1 = a.x + lw / 2, y1 = a.y + lh / 2, x2 = b.x + lw / 2, y2 = b.y + lh / 2;
          const dx = x2 - x1, dy = y2 - y1;
          const porLado = Math.abs(dx) * lh > Math.abs(dy) * lw;
          const sx = porLado ? x1 + Math.sign(dx) * (lw / 2) : x1 + dx * (lh / 2) / (Math.abs(dy) || 1);
          const sy = porLado ? y1 + dy * (lw / 2) / (Math.abs(dx) || 1) : y1 + Math.sign(dy) * (lh / 2);
          const ex = porLado ? x2 - Math.sign(dx) * (lw / 2 + 5) : x2 - dx * (lh / 2 + 5) / (Math.abs(dy) || 1);
          const ey = porLado ? y2 - dy * (lw / 2 + 5) / (Math.abs(dx) || 1) : y2 - Math.sign(dy) * (lh / 2 + 5);
          pathD = 'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' L ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
          lx = (sx + ex) / 2; ly = (sy + ey) / 2 - (porLado && !horizontal && ia && ib && ia.ci === ib.ci ? 16 : 0);
        }
        const rot = e.rotulo ? truncar(e.rotulo, 32) : '';
        const rw = rot ? Math.max(46, rot.length * 5.6 + 10) : 0;
        return '<path d="' + pathD + '" fill="none" stroke="#4df3d7" stroke-opacity="0.58" stroke-width="1.5" marker-end="url(#' + mId + ')" />'
          + (rot ? '<g><rect x="' + (lx - rw / 2).toFixed(1) + '" y="' + (ly - 8).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="16" rx="4" fill="#081018" stroke="#243547" stroke-width="0.8" />'
            + '<text x="' + lx.toFixed(1) + '" y="' + (ly + 3).toFixed(1) + '" fill="#93a4b7" font-size="9.5" text-anchor="middle">' + escaparHtml(rot) + '</text></g>' : '');
      }).join('');
      const nodes = itens.map((it) => {
        const pt = pos.get(it.id);
        const lns = quebrarDuasLinhas(it.rotulo, 28);
        const textHtml = lns.length === 1
          ? '<text x="' + (pt.x + lw / 2) + '" y="' + (pt.y + 31) + '" fill="#e2ebf4" font-size="11" text-anchor="middle">' + escaparHtml(lns[0]) + '</text>'
          : '<text x="' + (pt.x + lw / 2) + '" y="' + (pt.y + 23) + '" fill="#e2ebf4" font-size="10.5" text-anchor="middle">' + escaparHtml(lns[0]) + '</text>'
            + '<text x="' + (pt.x + lw / 2) + '" y="' + (pt.y + 39) + '" fill="#cbd8e6" font-size="10" text-anchor="middle">' + escaparHtml(lns[1]) + '</text>';
        return '<g><rect x="' + pt.x + '" y="' + pt.y + '" width="' + lw + '" height="' + lh + '" rx="8" fill="#131f2c" stroke="#2d435a" stroke-width="1.2" />' + textHtml + '</g>';
      }).join('');
      return '<div class="diagrama-svg-box"><svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs><marker id="' + mId + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#4df3d7"/></marker></defs>' + nodes + edges + '</svg></div>';
    }
  `;
}
