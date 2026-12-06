/**
 * ==============================================================================
 * Renderizador HTML/CSS/SVG do Painel Local — painel-html.mjs
 * ==============================================================================
 * Interface zero-dependências para diagnóstico local de métricas Git e tokens.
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
      --bg: #0b1020;
      --surface: #121933;
      --surface-alt: #182244;
      --border: #263464;
      --text: #eef2ff;
      --muted: #9aa7cc;
      --accent: #60a5fa;
      --green: #34d399;
      --red: #f87171;
      --amber: #fbbf24;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .container { max-width: 1200px; margin: 0 auto; padding: 24px 16px 48px; }
    header {
      display: flex; flex-wrap: wrap; gap: 16px;
      align-items: center; justify-content: space-between;
      margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--border);
    }
    h1 { margin: 0; font-size: 1.35rem; }
    .meta { color: var(--muted); font-size: 0.9rem; margin-top: 4px; }
    .acoes { display: flex; gap: 10px; flex-wrap: wrap; }
    button {
      min-height: 44px; padding: 0 16px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface-alt);
      color: var(--text); font-weight: 600; cursor: pointer;
    }
    button.primario { background: var(--accent); color: #081024; border-color: var(--accent); }
    button.perigo { border-color: var(--red); color: var(--red); }
    button:hover { opacity: 0.92; }
    .grid-cards {
      display: grid; gap: 14px;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      margin-bottom: 24px;
    }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 16px;
    }
    .card .rotulo { font-size: 0.82rem; color: var(--muted); }
    .card .valor { font-size: 1.55rem; font-weight: 700; margin-top: 6px; }
    .card .detalhe { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }
    .grid-2 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); margin-bottom: 24px; }
    .painel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px; margin-bottom: 20px; }
    .painel h2 { margin: 0 0 12px; font-size: 1.05rem; }
    .barra-wrap { margin-bottom: 12px; }
    .barra-topo { display: flex; justify-content: space-between; font-size: 0.88rem; margin-bottom: 4px; }
    .barra-trilho { height: 10px; background: var(--surface-alt); border-radius: 999px; overflow: hidden; }
    .barra-fill { height: 100%; background: var(--accent); }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-weight: 600; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; word-break: break-all; }
    .badge {
      display: inline-block; padding: 2px 8px; border-radius: 999px;
      font-size: 0.75rem; font-weight: 600; background: var(--surface-alt); color: var(--muted);
    }
    .badge.alerta { background: rgba(251, 191, 36, 0.16); color: var(--amber); }
    .pos { color: var(--green); }
    .neg { color: var(--red); }
    .estado { text-align: center; padding: 48px 16px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; }
    svg.grafico { width: 100%; height: 180px; display: block; }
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
      <div class="estado">Analisando histórico Git e arquivos rastreados...</div>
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
      const altura = 160;
      const passo = largura / ultimos.length;
      const barras = ultimos.map((d, i) => {
        const x = i * passo + 2;
        const w = Math.max(3, (passo - 6) / 2);
        const hAdd = Math.max(2, (d.adicoes / maxVal) * (altura - 20));
        const hDel = Math.max(2, (d.remocoes / maxVal) * (altura - 20));
        return '<rect x="' + x + '" y="' + (altura - hAdd) + '" width="' + w + '" height="' + hAdd + '" fill="#34d399"><title>' + escaparHtml(d.data) + ': +' + d.adicoes + '</title></rect>'
          + '<rect x="' + (x + w + 1) + '" y="' + (altura - hDel) + '" width="' + w + '" height="' + hDel + '" fill="#f87171"><title>' + escaparHtml(d.data) + ': -' + d.remocoes + '</title></rect>';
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
        { nome: 'Produção', d: dados.categorias.producao, cor: '#60a5fa' },
        { nome: 'Testes', d: dados.categorias.testes, cor: '#34d399' },
        { nome: 'Docs & Governança', d: dados.categorias.documentacao, cor: '#a78bfa' },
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
            <table><thead><tr><th>Arquivo</th><th>Linhas</th><th>Tokens</th><th>Status</th></tr></thead><tbody>
              \${dados.topArquivos.map((a) => '<tr><td class="mono">' + escaparHtml(a.caminho) + '</td><td>' + fmt.format(a.linhasUteis) + '</td><td>' + fmt.format(a.tokensEstimados) + '</td><td>' + (a.acimaLimite350 ? '<span class="badge alerta">&gt; 350 linhas</span>' : '<span class="badge">' + escaparHtml(a.categoria) + '</span>') + '</td></tr>').join('')}
            </tbody></table>
          </article>
          <article class="painel">
            <h2>Hotspots (Arquivos Mais Alterados)</h2>
            <table><thead><tr><th>Arquivo</th><th>Edições</th><th>+ / -</th></tr></thead><tbody>
              \${dados.hotspots.map((h) => '<tr><td class="mono">' + escaparHtml(h.caminho) + '</td><td>' + fmt.format(h.alteracoes) + '</td><td><span class="pos">+' + fmt.format(h.adicoes) + '</span> <span class="neg">-' + fmt.format(h.remocoes) + '</span></td></tr>').join('')}
            </tbody></table>
          </article>
        </section>

        <section class="painel">
          <h2>Commits Recentes</h2>
          <table><thead><tr><th>Data</th><th>Autor</th><th>Mensagem</th><th>+ / -</th></tr></thead><tbody>
            \${dados.commitsRecentes.map((c) => '<tr><td>' + escaparHtml(new Date(c.data).toLocaleDateString('pt-BR')) + '</td><td>' + escaparHtml(c.autor) + '</td><td>' + escaparHtml(c.mensagem) + '</td><td><span class="pos">+' + fmt.format(c.adicoes) + '</span> <span class="neg">-' + fmt.format(c.remocoes) + '</span></td></tr>').join('')}
          </tbody></table>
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
