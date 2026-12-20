/**
 * ==============================================================================
 * Estilos CSS da Aba Mapa & Grafo — painel-estilos-grafo.mjs
 * ==============================================================================
 * Mantido em módulo separado para preservar painel-estilos.mjs abaixo do
 * teto de 350 linhas úteis (Catraca Anti-Monólito — Artigo 14).
 * ==============================================================================
 */

export function obterEstilosGrafoPainel() {
  return `
    .grafo-subtabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .grafo-layout { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr) 300px; align-items: start; }
    .grafo-canvas-wrap {
      position: relative; background: var(--surface-low); border: 1px solid var(--border);
      border-radius: 12px; overflow: hidden; height: 500px; cursor: grab; user-select: none;
      background-image: radial-gradient(rgba(147, 164, 183, 0.16) 1px, transparent 1px);
      background-size: 20px 20px;
    }
    .grafo-canvas-wrap:active { cursor: grabbing; }
    .grafo-svg { width: 100%; height: 100%; display: block; }
    .grafo-vazio {
      position: absolute; inset: 0; display: grid; place-items: center;
      padding: 24px; text-align: center; pointer-events: none;
    }
    .grafo-controles {
      position: absolute; right: 10px; top: 10px; display: flex; gap: 5px; z-index: 3;
      background: rgba(8, 16, 24, 0.88); padding: 4px; border-radius: 9px; border: 1px solid var(--border);
    }
    .grafo-controles button { min-height: 28px; padding: 0 9px; font-size: 0.78rem; }
    .grafo-legenda {
      position: absolute; left: 10px; bottom: 10px; display: flex; gap: 10px; flex-wrap: wrap; z-index: 2;
      font-size: 0.72rem; color: var(--muted); background: rgba(8, 16, 24, 0.86);
      padding: 5px 10px; border-radius: 8px; border: 1px solid var(--border);
    }
    .grafo-legenda span { display: inline-flex; align-items: center; gap: 5px; }
    .dot-leg { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
    .grafo-no { cursor: pointer; transition: opacity 0.16s ease; }
    .grafo-no.apagado, .grafo-aresta.apagada, .grafo-peso.apagado { opacity: 0.12; }
    .grafo-no text { fill: var(--text); font-size: 11px; font-family: 'Space Mono', ui-monospace, monospace; cursor: pointer; }
    .grafo-no.label-hover text { opacity: 0; transition: opacity 0.14s ease; }
    .grafo-no.label-hover:hover text { opacity: 1; }
    .grafo-aresta { fill: none; stroke: rgba(147, 164, 183, 0.45); stroke-width: 1.5; transition: opacity 0.16s ease, stroke 0.16s ease; }
    .grafo-aresta.destaque { stroke: var(--accent); stroke-width: 2.3; opacity: 1; }
    .grafo-aresta.ciclo { stroke: var(--red); stroke-dasharray: 5 3; }
    .grafo-peso { pointer-events: none; transition: opacity 0.16s ease; }
    .grafo-peso rect { fill: #0e1721; stroke: #243547; stroke-width: 1; }
    .grafo-peso text { fill: #93a4b7; font-size: 10px; font-family: 'Space Mono', ui-monospace, monospace; }
    .grafo-lateral {
      background: var(--surface-low); border: 1px solid var(--border); border-radius: 12px;
      padding: 13px; max-height: 500px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;
      scrollbar-width: thin; scrollbar-color: #2c4157 #0e1721;
    }
    .grafo-lateral::-webkit-scrollbar { width: 7px; }
    .grafo-lateral::-webkit-scrollbar-track { background: #0e1721; border-radius: 8px; }
    .grafo-lateral::-webkit-scrollbar-thumb { background: #2c4157; border-radius: 8px; }
    .grafo-lateral h3 { margin: 0; font-size: 0.86rem; color: var(--accent); overflow-wrap: anywhere; }
    .grafo-rel-lista { display: flex; flex-direction: column; gap: 5px; margin-top: 4px; }
    .grafo-rel-btn {
      width: 100%; justify-content: flex-start; min-height: 28px; padding: 5px 8px;
      font-size: 0.72rem; text-align: left; background: var(--surface);
      white-space: normal; word-break: normal; overflow-wrap: anywhere; line-height: 1.3;
    }
    .diagramas-grid { display: grid; gap: 16px; grid-template-columns: 1fr; }
    .diagrama-card {
      background: var(--surface-low); border: 1px solid var(--border); border-radius: 12px;
      padding: 14px; display: flex; flex-direction: column; gap: 10px; min-width: 0;
    }
    .diagrama-topo { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
    .diagrama-topo > div:first-child { min-width: 0; flex: 1 1 260px; }
    .diagrama-svg-box {
      background: var(--bg); border: 1px solid var(--border); border-radius: 9px;
      padding: 12px; overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%;
      scrollbar-width: thin; scrollbar-color: #2c4157 #081018;
    }
    .diagrama-svg-box svg { display: block; height: auto; margin: 0 auto; max-width: none; }
    .diagrama-acoes { display: flex; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }
    @media (max-width: 900px) {
      .grafo-layout { grid-template-columns: 1fr; }
      .grafo-canvas-wrap { height: 380px; }
      .grafo-lateral { max-height: none; }
    }
    @media (max-width: 520px) {
      .diagrama-card .doc-sub { word-break: normal; overflow-wrap: anywhere; }
    }
  `;
}
