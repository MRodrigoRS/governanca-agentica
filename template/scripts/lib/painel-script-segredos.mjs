/**
 * ==============================================================================
 * Script Cliente da Varredura de Segredos (.env) — painel-script-segredos.mjs
 * ==============================================================================
 * Conecta o botão ativo de varredura no Painel Vivo a POST /api/varrer-segredos
 * e exibe o resultado na modal compartilhada sem expor valores secretos.
 * ==============================================================================
 */

export function obterScriptSegredosPainel() {
  return `
    async function executarVarreduraSegredos() {
      modalTituloEl.textContent = 'Varredura Cruzada de Segredos (.env)';
      modalCaminhoEl.textContent = 'Comparando valores de .env* locais contra o repositório...';
      modalCorpoEl.innerHTML = '<p class="meta">Varrendo arquivos rastreados...</p>';
      definirTextoModal('');
      modalEl.classList.add('aberto');

      try {
        const res = await fetch('/api/varrer-segredos', { method: 'POST', cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao executar varredura.');
        const dados = await res.json();

        if (!dados.totalArquivosEnv) {
          modalCaminhoEl.textContent = 'Nenhum arquivo .env* privado encontrado no diretório';
          modalCorpoEl.innerHTML = '<div class="card"><div class="rotulo">Sem arquivos .env locais</div><div class="detalhe" style="margin-top:6px">Nenhum arquivo <code>.env</code> ou <code>.env.*</code> privado foi encontrado para cruzar com o repositório.</div></div>';
          return;
        }

        const resumoOrigem = (dados.arquivosEnv || []).join(', ');
        modalCaminhoEl.textContent = fmt.format(dados.totalSegredosMonitorados) + ' variável(is) sensível(is) em [' + resumoOrigem + '] • ' + fmt.format(dados.totalArquivos) + ' arquivo(s) varrido(s)';

        if (dados.limpo) {
          const msgCopia = 'Varredura limpa: ' + dados.totalSegredosMonitorados + ' variável(is) verificada(s) em ' + dados.totalArquivos + ' arquivo(s). Nenhum vazamento detectado.';
          modalCorpoEl.innerHTML = '<div class="card"><span class="badge ok">Varredura Limpa</span><div class="detalhe" style="margin-top:8px">Nenhum valor sensível dos arquivos <code>' + escaparHtml(resumoOrigem) + '</code> apareceu literalmente nos arquivos rastreados do repositório.</div></div>';
          definirTextoModal(msgCopia);
          return;
        }

        const linhasTabela = (dados.vazamentos || []).map((v) =>
          '<tr><td class="mono">' + escaparHtml(v.arquivo) + '</td><td>' + fmt.format(v.linha) + '</td><td class="mono">' + escaparHtml(v.variavel) + '</td><td class="mono">' + escaparHtml(v.origemEnv) + '</td></tr>'
        ).join('');

        const textoRelatorio = (dados.vazamentos || []).map((v) =>
          v.arquivo + ':' + v.linha + ' -> ' + v.variavel + ' (' + v.origemEnv + ')'
        ).join('\\n');

        modalCorpoEl.innerHTML = '<div style="margin-bottom:12px"><span class="badge critico">' + fmt.format(dados.vazamentos.length) + ' Vazamento(s) Detectado(s)</span></div>'
          + '<div class="tabela-wrap"><table><thead><tr><th>Arquivo</th><th>Linha</th><th>Variável</th><th>Origem</th></tr></thead><tbody>'
          + linhasTabela + '</tbody></table></div>';
        definirTextoModal(textoRelatorio);
      } catch {
        modalTituloEl.textContent = 'Não foi possível varrer segredos';
        modalCorpoEl.innerHTML = '<p class="meta">Verifique se o servidor local do painel está ativo e tente novamente.</p>';
      }
    }

    const btnVarrerSegredosEl = document.getElementById('btn-varrer-segredos');
    if (btnVarrerSegredosEl) {
      btnVarrerSegredosEl.addEventListener('click', executarVarreduraSegredos);
    }
  `;
}
