/**
 * ==============================================================================
 * Renderizador HTML do Painel Vivo — painel-html.mjs
 * ==============================================================================
 * Compõe o documento HTML zero-dependências unindo painel-estilos.mjs e
 * painel-script.mjs (respeitando a Catraca Anti-Monólito <= 350 linhas).
 * ==============================================================================
 */

import { obterEstilosPainel } from './painel-estilos.mjs';
import { obterEstilosGrafoPainel } from './painel-estilos-grafo.mjs';
import { obterScriptPainel } from './painel-script.mjs';
import { obterScriptDocumentosPainel } from './painel-script-docs.mjs';
import { obterScriptGitPainel } from './painel-script-git.mjs';
import { obterScriptSegredosPainel } from './painel-script-segredos.mjs';
import { obterScriptSkillsPainel } from './painel-script-skills.mjs';
import { obterScriptGrafoPainel } from './painel-script-grafo.mjs';
import { obterScriptDiagramasPainel } from './painel-script-diagramas.mjs';

export function renderizarHtmlPainel() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Painel do Projeto — Governança Agêntica</title>
  <style>${obterEstilosPainel()}\n${obterEstilosGrafoPainel()}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-linha">
          <h1 id="titulo-projeto">Painel do Projeto</h1>
          <span class="pilula-vivo" id="pilula-vivo" title="Atualização automática a cada 2,5s">
            <span class="ponto-vivo" aria-hidden="true"></span>
            <span id="texto-vivo">Ao vivo</span>
          </span>
        </div>
        <div class="meta" id="meta-projeto">Conectando ao repositório local...</div>
      </div>
      <div class="acoes">
        <button type="button" id="btn-varrer-segredos" title="Varrer repositório atrás de valores sensíveis do .env">Varrer Segredos</button>
        <button class="primario" id="btn-ao-vivo" type="button">Pausar Ao vivo</button>
        <button class="icone" id="btn-atualizar" type="button" title="Atualizar tudo agora" aria-label="Atualizar tudo agora">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
        </button>
        <button class="perigo" id="btn-encerrar" type="button" title="Encerrar servidor local">Encerrar</button>
      </div>
    </div>
  </header>

  <nav class="tabs-bar" role="tablist" aria-label="Seções do painel">
    <button class="tab-btn" type="button" role="tab" data-aba="governanca" aria-selected="true">Governança &amp; Fatias</button>
    <button class="tab-btn" type="button" role="tab" data-aba="documentos" aria-selected="false">Documentos &amp; Prints</button>
    <button class="tab-btn" type="button" role="tab" data-aba="skills" aria-selected="false">Skills</button>
    <button class="tab-btn" type="button" role="tab" data-aba="grafo" aria-selected="false">Mapa &amp; Grafo</button>
    <button class="tab-btn" type="button" role="tab" data-aba="git" aria-selected="false">Métricas Git &amp; Código</button>
  </nav>

  <main class="container">
    <div class="banner-erro" id="banner-erro" role="alert">
      <span id="msg-erro">Falha de conexão.</span>
      <button type="button" id="btn-tentar">Tentar novamente</button>
    </div>

    <section id="conteudo">
      <div class="estado">
        <h2>Analisando repositório</h2>
        <p class="meta">Lendo estado vivo da governança e histórico Git...</p>
      </div>
    </section>
  </main>

  <div class="modal-backdrop" id="modal-etapa" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
    <div class="modal-caixa">
      <div class="modal-topo">
        <div>
          <h3 id="modal-titulo">Documento da Etapa</h3>
          <div class="meta mono" id="modal-caminho"></div>
        </div>
        <div class="modal-acoes">
          <button type="button" class="primario" id="btn-copiar-modal" style="display:none">Copiar texto</button>
          <button type="button" id="btn-fechar-modal" aria-label="Fechar modal">Fechar (Esc)</button>
        </div>
      </div>
      <div class="modal-corpo" id="modal-corpo"></div>
    </div>
  </div>

  <script>${obterScriptPainel()}\n${obterScriptDocumentosPainel()}\n${obterScriptSkillsPainel()}\n${obterScriptDiagramasPainel()}\n${obterScriptGrafoPainel()}\n${obterScriptGitPainel()}\n${obterScriptSegredosPainel()}\niniciarPainel();</script>
</body>
</html>`;
}
