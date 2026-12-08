/**
 * ==============================================================================
 * Renderizador HTML/CSS/SVG do Painel Local — painel-html.mjs
 * ==============================================================================
 * Interface zero-dependências (Compact Console) para diagnóstico local de
 * métricas Git, saúde de arquivos e consumo de tokens.
 * ==============================================================================
 */

export function renderizarHtmlPainel() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Painel do Projeto — Governança Agêntica</title>
  <style>
    :root {
      --bg: #0b141c;
      --surface-low: #141c24;
      --surface: #182028;
      --surface-high: #222b33;
      --border: #29313a;
      --text: #dae3ee;
      --muted: #a3acb6;
      --accent: #57f1db;
      --on-accent: #003731;
      --green: #45dfa4;
      --purple: #cebdff;
      --red: #ff8792;
      --amber: #f9bd22;
      --amber-bg: rgba(249, 189, 34, 0.14);
      --red-bg: rgba(255, 135, 146, 0.12);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Geist', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }
    .container { max-width: 1240px; margin: 0 auto; padding: 20px 16px 48px; }
    header {
      display: flex; flex-wrap: wrap; gap: 14px;
      align-items: center; justify-content: space-between;
      margin-bottom: 20px; padding: 14px 18px;
      background: var(--surface-low); border: 1px solid var(--border); border-radius: 10px;
    }
    h1 {
      margin: 0; font-size: 1.2rem; font-weight: 700; letter-spacing: -0.01em;
      font-family: 'Space Grotesk', system-ui, sans-serif;
    }
    .meta { color: var(--muted); font-size: 0.84rem; margin-top: 4px; }
    .acoes { display: flex; gap: 10px; flex-wrap: wrap; }
    button {
      min-height: 44px; padding: 0 16px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface-high);
      color: var(--text); font-weight: 600; font-size: 0.86rem; cursor: pointer;
      transition: opacity 0.15s ease, border-color 0.15s ease;
    }
    button.primario { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
    button.perigo { background: var(--red-bg); border-color: rgba(255, 135, 146, 0.4); color: var(--red); }
    button:hover { opacity: 0.9; }
    .grid-cards {
      display: grid; gap: 12px;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      margin-bottom: 16px;
    }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 10px; padding: 14px 16px;
    }
    .card .rotulo {
      font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em;
      color: var(--muted); font-weight: 600;
    }
    .card .valor {
      font-size: 1.5rem; font-weight: 700; margin-top: 6px;
      font-family: 'Space Grotesk', system-ui, sans-serif;
      font-variant-numeric: tabular-nums;
    }
    .card .detalhe { font-size: 0.78rem; color: var(--muted); margin-top: 4px; }
    .grid-2 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); margin-bottom: 16px; }
    .painel { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 16px 18px; margin-bottom: 16px; }
    .painel h2 {
      margin: 0 0 14px; font-size: 0.95rem; font-weight: 700;
      font-family: 'Space Grotesk', system-ui, sans-serif;
      display: flex; align-items: center; justify-content: space-between;
    }
    .barra-wrap { margin-bottom: 12px; }
    .barra-topo { display: flex; justify-content: space-between; gap: 8px; font-size: 0.84rem; margin-bottom: 5px; font-variant-numeric: tabular-nums; }
    .barra-trilho { height: 8px; background: var(--surface-low); border: 1px solid var(--border); border-radius: 999px; overflow: hidden; }
    .barra-fill { height: 100%; background: var(--accent); border-radius: 999px; }
    .tabela-wrap { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; font-variant-numeric: tabular-nums; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--border); }
    th {
      color: var(--muted); font-weight: 600; font-size: 0.74rem;
      text-transform: uppercase; letter-spacing: 0.05em; background: var(--surface-low);
    }
    tbody tr:hover { background: var(--surface-high); }
    .mono { font-family: 'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; word-break: break-all; }
    .badge {
      display: inline-block; padding: 2px 8px; border-radius: 999px;
      font-size: 0.72rem; font-weight: 600; background: var(--surface-high);
      border: 1px solid var(--border); color: var(--muted); white-space: nowrap;
    }
    .badge.alerta { background: var(--amber-bg); border-color: rgba(249, 189, 34, 0.35); color: var(--amber); }
    .pos { color: var(--green); }
    .neg { color: var(--red); }
    .estado {
      text-align: center; padding: 48px 20px; background: var(--surface);
      border: 1px solid var(--border); border-radius: 10px;
    }
    .estado h2 { margin: 0 0 8px; font-family: 'Space Grotesk', system-ui, sans-serif; font-size: 1.1rem; }
    svg.grafico { width: 100%; height: 170px; display: block; }
  </style>
</head>
<body>
  <main class="container">
    <header>
      <div>
        <h1 id="titulo-projeto">Painel do Projeto</h1>
        <div class="meta" id="meta-projeto">Carregando métricas do repositório...</div>
      </div>
      <div class="acoes">
        <button class="primario" id="btn-atualizar" type="button">Atualizar agora (F5)</button>
        <button class="perigo" id="btn-encerrar" type="button">Encerrar servidor</button>
      </div>
    </header>

    <section id="conteudo">
      <div class="estado"><h2>Analisando repositório</h2><p class="meta">Lendo histórico Git e arquivos rastreados...</p></div>
    </section>
  </main>

  <script>
    const fmt = new Intl.NumberFormat('pt-BR');
    const conteudoEl = document.getElementById('conteudo');
    const tituloEl = document.getElementById('titulo-projeto');
    const metaEl = document.getElementById('meta-projeto');

    function escaparHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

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
        return '<rect rx="2" x="' + x + '" y="' + (altura - hAdd) + '" width="' + w + '" height="' + hAdd + '" fill="#45dfa4"><title>' + escaparHtml(d.data) + ': +' + d.adicoes + '</title></rect>'
          + '<rect rx="2" x="' + (x + w + 1) + '" y="' + (altura - hDel) + '" width="' + w + '" height="' + hDel + '" fill="#ff8792"><title>' + escaparHtml(d.data) + ': -' + d.remocoes + '</title></rect>';
      }).join('');
      return '<svg class="grafico" viewBox="0 0 ' + largura + ' ' + altura + '" role="img" aria-label="Adições e remoções por dia">' + barras + '</svg>'
        + '<div class="meta">Últimos ' + ultimos.length + ' dias com commits (<span class="pos">verde: +linhas</span> | <span class="neg">vermelho: -linhas</span>)</div>';
    }

    function renderizar(dados) {
      tituloEl.textContent = 'Painel do Projeto — ' + dados.projeto.nome;
      metaEl.textContent = 'Branch: ' + dados.projeto.branch + ' • Atualizado em ' + new Date(dados.geradoEm).toLocaleString('pt-BR');

      if (!dados.resumo.totalCommits && !dados.resumo.totalArquivos) {
        conteudoEl.innerHTML = '<div class="estado"><h2>Repositório vazio</h2><p class="meta">Faça o primeiro commit para visualizar commits, linhas e tokens.</p></div>';
        return;
      }

      const saldo = dados.resumo.adicoesTotais - dados.resumo.remocoesTotais;
      const totalTokens = Math.max(1, dados.resumo.tokensEstimados);
      const cats = [
        { nome: 'Produção', d: dados.categorias.producao, cor: '#57f1db' },
        { nome: 'Testes', d: dados.categorias.testes, cor: '#45dfa4' },
        { nome: 'Docs & Governança', d: dados.categorias.documentacao, cor: '#cebdff' },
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
          <article class="painel">
            <h2>Evolução de Linhas (+ / -)</h2>
            \${renderizarGraficoLinhas(dados.serieTemporal)}
          </article>
          <article class="painel">
            <h2>Distribuição por Categoria (Tokens)</h2>
            \${cats.map((c) => {
              const pct = Math.round((c.d.tokens / totalTokens) * 100);
              return '<div class="barra-wrap"><div class="barra-topo"><span>' + c.nome + ' (' + fmt.format(c.d.arquivos) + ' arqs • ' + fmt.format(c.d.linhas) + ' linhas)</span><span>' + fmt.format(c.d.tokens) + ' tk (' + pct + '%)</span></div><div class="barra-trilho"><div class="barra-fill" style="width:' + pct + '%;background:' + c.cor + '"></div></div></div>';
            }).join('')}
          </article>
        </section>

        <section class="grid-2">
          <article class="painel">
            <h2>Top Arquivos por Tokens &amp; Saúde (Artigo 14)</h2>
            <div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Linhas</th><th>Tokens</th><th>Status</th></tr></thead><tbody>
              \${dados.topArquivos.map((a) => '<tr><td class="mono">' + escaparHtml(a.caminho) + '</td><td>' + fmt.format(a.linhasUteis) + '</td><td>' + fmt.format(a.tokensEstimados) + '</td><td>' + (a.acimaLimite350 ? '<span class="badge alerta">&gt; 350 linhas</span>' : '<span class="badge">' + escaparHtml(a.categoria) + '</span>') + '</td></tr>').join('')}
            </tbody></table></div>
          </article>
          <article class="painel">
            <h2>Hotspots (Arquivos Mais Alterados)</h2>
            <div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Edições</th><th>+ / -</th></tr></thead><tbody>
              \${dados.hotspots.map((h) => '<tr><td class="mono">' + escaparHtml(h.caminho) + '</td><td>' + fmt.format(h.alteracoes) + '</td><td><span class="pos">+' + fmt.format(h.adicoes) + '</span> <span class="neg">-' + fmt.format(h.remocoes) + '</span></td></tr>').join('')}
            </tbody></table></div>
          </article>
        </section>

        <section class="painel">
          <h2>Commits Recentes</h2>
          <div class="tabela-wrap"><table><thead><tr><th>Data</th><th>Autor</th><th>Mensagem</th><th>+ / -</th></tr></thead><tbody>
            \${dados.commitsRecentes.map((c) => '<tr><td>' + escaparHtml(new Date(c.data).toLocaleDateString('pt-BR')) + '</td><td>' + escaparHtml(c.autor) + '</td><td>' + escaparHtml(c.mensagem) + '</td><td><span class="pos">+' + fmt.format(c.adicoes) + '</span> <span class="neg">-' + fmt.format(c.remocoes) + '</span></td></tr>').join('')}
          </tbody></table></div>
        </section>
      \`;
    }

    async function carregar() {
      try {
        const res = await fetch('/api/metricas', { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao consultar métricas.');
        const dados = await res.json();
        renderizar(dados);
      } catch {
        conteudoEl.innerHTML = '<div class="estado"><h2>Não foi possível carregar as métricas</h2><p class="meta">Verifique se o servidor local ainda está ativo e tente novamente.</p><button class="primario" onclick="carregar()">Tentar novamente</button></div>';
      }
    }

    document.getElementById('btn-atualizar').addEventListener('click', carregar);
    document.getElementById('btn-encerrar').addEventListener('click', async () => {
      try { await fetch('/api/encerrar', { method: 'POST' }); } catch {}
      conteudoEl.innerHTML = '<div class="estado"><h2>Servidor encerrado</h2><p class="meta">Você pode fechar esta aba com segurança.</p></div>';
    });

    carregar();
  </script>
</body>
</html>`;
}
