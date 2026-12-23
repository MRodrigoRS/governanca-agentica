/**
 * ==============================================================================
 * Estilos CSS Modulares do Painel Vivo — painel-estilos.mjs
 * ==============================================================================
 * Design system escuro (Compact Console Vivo), animações leves e acessibilidade.
 * ==============================================================================
 */

export function obterEstilosPainel() {
  return `
    :root {
      --bg: #08080A;
      --bg-glow: radial-gradient(circle at 82% 0%, rgba(250, 204, 21, 0.09), transparent 44%),
                 radial-gradient(circle at 12% 10%, rgba(250, 204, 21, 0.04), transparent 36%);
      --surface-low: #0D0D11;
      --surface: #101014;
      --surface-high: #17171D;
      --border: rgba(255, 255, 255, 0.09);
      --border-soft: rgba(250, 204, 21, 0.38);
      --text: #F8FAFC;
      --muted: #A1A1AA;
      --accent: #FACC15;
      --on-accent: #08080A;
      --green: #22C55E;
      --green-bg: rgba(34, 197, 94, 0.13);
      --purple: #FDE047;
      --purple-bg: rgba(250, 204, 21, 0.14);
      --amber: #FACC15;
      --amber-bg: rgba(250, 204, 21, 0.14);
      --red: #EF4444;
      --red-bg: rgba(239, 68, 68, 0.14);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Geist', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      background-image: var(--bg-glow);
      background-attachment: fixed;
      color: var(--text);
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: rgba(8, 8, 10, 0.88);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1240px; margin: 0 auto; padding: 12px 16px;
      display: flex; flex-wrap: wrap; gap: 12px;
      align-items: center; justify-content: space-between;
    }
    .brand { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .brand-linha { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    h1 {
      margin: 0; font-size: 1.12rem; font-weight: 700; letter-spacing: -0.015em;
      font-family: 'Space Grotesk', system-ui, sans-serif;
      overflow-wrap: anywhere;
    }
    .meta { color: var(--muted); font-size: 0.8rem; }
    .pilula-vivo {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 3px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 700;
      letter-spacing: 0.03em; text-transform: uppercase;
      background: var(--green-bg); color: var(--green); border: 1px solid rgba(69, 223, 164, 0.35);
    }
    .pilula-vivo.pausado {
      background: var(--amber-bg); color: var(--amber); border-color: rgba(249, 189, 34, 0.35);
    }
    .ponto-vivo {
      width: 8px; height: 8px; border-radius: 50%; background: currentColor;
      box-shadow: 0 0 0 0 rgba(69, 223, 164, 0.7);
      animation: pulso-vivo 2s infinite;
    }
    .pilula-vivo.pausado .ponto-vivo { animation: none; opacity: 0.65; }
    @keyframes pulso-vivo {
      0% { box-shadow: 0 0 0 0 rgba(69, 223, 164, 0.65); }
      70% { box-shadow: 0 0 0 7px rgba(69, 223, 164, 0); }
      100% { box-shadow: 0 0 0 0 rgba(69, 223, 164, 0); }
    }
    @keyframes halo-ativo {
      0%, 100% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.45); }
      50% { box-shadow: 0 0 0 8px rgba(250, 204, 21, 0); }
    }
    @keyframes flash-mudanca {
      0% { background: rgba(250, 204, 21, 0.20); border-color: var(--accent); }
      100% { background: transparent; border-color: var(--border); }
    }
    @keyframes entrada-suave {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .acoes { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    button {
      min-height: 32px; padding: 0 12px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface-high);
      color: var(--text); font-weight: 600; font-size: 0.82rem; cursor: pointer;
      display: inline-flex; align-items: center; gap: 6px;
      transition: transform 0.14s ease, border-color 0.16s ease, background 0.16s ease, opacity 0.16s ease;
    }
    button:hover { border-color: var(--border-soft); opacity: 0.94; }
    button:active { transform: scale(0.98); }
    button.primario { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
    button.perigo { background: var(--red-bg); border-color: rgba(255, 125, 138, 0.38); color: var(--red); }
    button.icone { min-width: 32px; padding: 0 9px; justify-content: center; }
    .tabs-bar {
      max-width: 1240px; margin: 14px auto 0; padding: 0 16px;
      display: flex; gap: 8px; flex-wrap: wrap;
    }
    .tab-btn {
      min-height: 36px; padding: 0 16px; border-radius: 999px;
      background: var(--surface-low); border: 1px solid var(--border);
      color: var(--muted); font-size: 0.84rem;
    }
    .tab-btn[aria-selected="true"] {
      background: var(--surface-high); color: var(--accent);
      border-color: var(--border-soft);
      box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.18) inset;
    }
    .container { max-width: 1240px; margin: 0 auto; padding: 16px 16px 52px; animation: entrada-suave 0.24s ease; }
    .banner-erro {
      display: none; align-items: center; justify-content: space-between; gap: 12px;
      margin-bottom: 14px; padding: 10px 14px; border-radius: 10px;
      background: var(--red-bg); border: 1px solid rgba(255, 125, 138, 0.4); color: var(--red);
      font-size: 0.84rem;
    }
    .banner-erro.visivel { display: flex; }
    .hero-delta {
      background: linear-gradient(135deg, rgba(23, 23, 29, 0.96), rgba(13, 13, 17, 0.96));
      border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; margin-bottom: 16px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.32);
    }
    .hero-topo {
      display: flex; flex-wrap: wrap; gap: 16px;
      align-items: center; justify-content: space-between; margin-bottom: 16px;
    }
    .hero-slug { font-size: 1.08rem; font-weight: 700; font-family: 'Space Grotesk', system-ui, sans-serif; color: var(--accent); }
    .anel-wrap { display: flex; align-items: center; gap: 12px; }
    .anel-svg { width: 58px; height: 58px; transform: rotate(-90deg); }
    .anel-trilho { fill: none; stroke: var(--surface-high); stroke-width: 6; }
    .anel-fill { fill: none; stroke: var(--accent); stroke-width: 6; stroke-linecap: round; transition: stroke-dashoffset 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
    .pipeline {
      display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px;
      position: relative; padding-top: 4px;
    }
    .no-stage {
      background: var(--surface-low); border: 1px solid var(--border); border-radius: 10px;
      padding: 10px 8px; text-align: center; transition: border-color 0.25s ease, transform 0.2s ease, background 0.2s ease;
      width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-height: 58px; cursor: pointer;
    }
    .no-stage:hover { border-color: var(--accent); transform: translateY(-2px); background: var(--surface-high); }
    .no-stage:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .no-stage .bolinha {
      width: 11px; height: 11px; border-radius: 50%; margin: 0 auto 6px;
      background: var(--border); transition: background 0.25s ease;
    }
    .no-stage .nome-stage { font-size: 0.74rem; font-weight: 600; color: var(--muted); }
    .no-stage.feito { border-color: rgba(69, 223, 164, 0.35); }
    .no-stage.feito .bolinha { background: var(--green); }
    .no-stage.feito .nome-stage { color: var(--text); }
    .no-stage.ativo { border-color: var(--accent); background: rgba(250, 204, 21, 0.08); }
    .no-stage.ativo .bolinha { background: var(--accent); animation: halo-ativo 1.8s infinite; }
    .no-stage.ativo .nome-stage { color: var(--accent); }
    .grid-cards {
      display: grid; gap: 12px;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
      margin-bottom: 16px;
    }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 14px 16px;
      transition: border-color 0.2s ease;
    }
    .card:hover { border-color: var(--border-soft); }
    .card .rotulo { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); font-weight: 600; }
    .card .valor {
      font-size: 1.42rem; font-weight: 700; margin-top: 6px;
      font-family: 'Space Grotesk', system-ui, sans-serif; font-variant-numeric: tabular-nums;
    }
    .card .detalhe { font-size: 0.78rem; color: var(--muted); margin-top: 4px; }
    .grid-2 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); margin-bottom: 16px; }
    .grid-2 > *, .painel, .card, .hero-delta { min-width: 0; }
    .hero-slug { overflow-wrap: anywhere; }
    .painel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; margin-bottom: 16px; }
    .painel h2 {
      margin: 0 0 12px; font-size: 0.94rem; font-weight: 700;
      font-family: 'Space Grotesk', system-ui, sans-serif;
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
    }
    .lista-tasks { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .item-task {
      display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px;
      border-radius: 9px; border: 1px solid var(--border); background: var(--surface-low);
      font-size: 0.83rem; transition: border-color 0.2s ease, opacity 0.2s ease;
      overflow-wrap: anywhere;
    }
    .item-task.feita { opacity: 0.82; }
    .item-task.recem-atualizado { animation: flash-mudanca 1.4s ease; }
    .check-icone {
      width: 18px; height: 18px; border-radius: 5px; flex-shrink: 0; margin-top: 1px;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid var(--border); font-size: 0.72rem; font-weight: 700;
    }
    .item-task.feita .check-icone { background: var(--green-bg); border-color: var(--green); color: var(--green); }
    .filtros { display: flex; gap: 6px; flex-wrap: wrap; }
    .filtro-btn { min-height: 26px; padding: 0 10px; font-size: 0.74rem; border-radius: 999px; background: var(--surface-low); color: var(--muted); }
    .filtro-btn.ativo { background: var(--amber-bg); color: var(--accent); border-color: var(--border-soft); }
    .barra-wrap { margin-bottom: 12px; }
    .barra-topo { display: flex; justify-content: space-between; gap: 8px; font-size: 0.82rem; margin-bottom: 5px; font-variant-numeric: tabular-nums; }
    .barra-trilho { height: 8px; background: var(--surface-low); border: 1px solid var(--border); border-radius: 999px; overflow: hidden; }
    .barra-fill { height: 100%; background: var(--accent); border-radius: 999px; transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1); }
    .tabela-wrap { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.82rem; font-variant-numeric: tabular-nums; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-weight: 600; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; background: var(--surface-low); }
    tbody tr:hover { background: var(--surface-high); }
    .mono { font-family: 'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.77rem; word-break: break-all; }
    .badge {
      display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.71rem; font-weight: 600;
      background: var(--surface-high); border: 1px solid var(--border); color: var(--muted); white-space: nowrap;
    }
    .badge.ok { background: var(--green-bg); border-color: rgba(69, 223, 164, 0.35); color: var(--green); }
    .badge.ativo { background: rgba(250, 204, 21, 0.14); border-color: var(--border-soft); color: var(--accent); }
    .badge.alerta { background: var(--amber-bg); border-color: rgba(249, 189, 34, 0.35); color: var(--amber); }
    .badge.critico { background: var(--red-bg); border-color: rgba(255, 125, 138, 0.4); color: var(--red); }
    .pos { color: var(--green); }
    .neg { color: var(--red); }
    .estado { text-align: center; padding: 40px 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; }
    .estado h2 { margin: 0 0 8px; font-family: 'Space Grotesk', system-ui, sans-serif; font-size: 1.05rem; }
    svg.grafico { width: 100%; height: 170px; display: block; }
    svg.grafico-trade { width: 100%; height: 215px; display: block; }
    .ponto-commit { cursor: pointer; }
    .ponto-commit .bolinha { transition: r 0.14s ease, stroke-width 0.14s ease; }
    .ponto-commit:hover .bolinha { r: 6; }
    .legenda-commit {
      margin-top: 10px; padding: 10px 12px; border-radius: 10px;
      background: var(--surface-low); border: 1px solid var(--border);
      display: flex; flex-direction: column; gap: 5px;
    }
    .legenda-commit-topo {
      display: flex; align-items: center; justify-content: space-between;
      gap: 8px; flex-wrap: wrap; font-size: 0.78rem; color: var(--muted);
    }
    .legenda-commit-msg { font-size: 0.84rem; color: var(--text); font-weight: 600; overflow-wrap: anywhere; }
    .modal-acoes { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
    .barra-svg { transition: height 0.35s ease, y 0.35s ease; }
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 40; display: none;
      align-items: center; justify-content: center; padding: 16px;
      background: rgba(4, 9, 14, 0.74); backdrop-filter: blur(6px);
    }
    .modal-backdrop.aberto { display: flex; animation: entrada-suave 0.18s ease; }
    .modal-caixa {
      width: min(860px, 100%); max-height: 85vh; display: flex; flex-direction: column;
      background: var(--surface); border: 1px solid var(--border-soft); border-radius: 14px;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.55); overflow: hidden;
    }
    .modal-topo {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 14px 18px; border-bottom: 1px solid var(--border); background: var(--surface-low);
    }
    .modal-topo h3 { margin: 0; font-size: 0.96rem; font-family: 'Space Grotesk', system-ui, sans-serif; color: var(--accent); }
    .modal-corpo { padding: 16px 18px; overflow: auto; }
    .modal-pre {
      margin: 0; white-space: pre-wrap; word-break: break-word;
      font-family: 'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.79rem; line-height: 1.55; color: var(--text);
    }
    .paginador {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border);
    }
    .paginador-btns { display: flex; gap: 8px; }
    .paginador button:disabled { opacity: 0.42; cursor: not-allowed; }
    .docs-toolbar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
    .select-filtro, .input-busca {
      min-height: 36px; padding: 6px 12px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface-low); color: var(--text); font-size: 0.83rem;
    }
    .select-filtro { min-width: 210px; cursor: pointer; }
    .input-busca { flex: 1 1 240px; }
    .docs-lista { display: flex; flex-direction: column; gap: 16px; }
    .doc-grupo-titulo { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); font-weight: 700; margin-bottom: 8px; }
    .docs-grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
    .doc-item {
      width: 100%; text-align: left; flex-direction: column; align-items: flex-start; gap: 4px;
      padding: 11px 13px; background: var(--surface-low); min-height: auto; border-radius: 10px;
    }
    .doc-item:hover { border-color: var(--accent); background: var(--surface-high); transform: translateY(-1px); }
    .doc-nome { font-size: 0.85rem; font-weight: 600; color: var(--text); }
    .doc-sub { font-size: 0.72rem; color: var(--muted); }
    .skill-card-topo { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .skill-badges { display: inline-flex; gap: 4px; flex-wrap: wrap; }
    .skill-desc { font-size: 0.78rem; color: var(--muted); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .skill-meta-lock { font-size: 0.71rem; color: var(--purple); }
    .grid-prints { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); }
    .card-print {
      display: flex; flex-direction: column; padding: 0; overflow: hidden; text-align: left;
      background: var(--surface-low); border-radius: 10px; min-height: auto;
    }
    .card-print img { width: 100%; height: 140px; object-fit: cover; display: block; border-bottom: 1px solid var(--border); }
    .print-meta { padding: 8px 10px; width: 100%; }
    .print-nome { font-size: 0.78rem; font-weight: 600; color: var(--text); }
    .lightbox-img { max-width: 100%; height: auto; display: block; margin: 0 auto; border-radius: 8px; border: 1px solid var(--border); }
    .rodape-marca {
      max-width: 1240px; margin: 0 auto 22px; padding: 0 16px;
      display: flex; justify-content: flex-end;
    }
    .selo-rr {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 0.7rem; color: var(--muted); opacity: 0.42;
      transition: opacity 0.15s ease, color 0.15s ease;
    }
    .selo-rr:hover { opacity: 0.95; color: var(--accent); }
    @media (max-width: 720px) {
      .pipeline { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      button { min-height: 36px; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
  `;
}
