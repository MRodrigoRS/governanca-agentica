import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');

function ler(caminhoRelativo) {
  return readFileSync(join(raiz, caminhoRelativo), 'utf8');
}

describe('Inspeção visual por escolha explícita, passada única e briefing de UI (Via 1.5)', () => {
  test('1_gatilho_por_arquivo_de_ui_e_escolha_explicita_em_ciclo_e_constituicao', () => {
    const constituicao = ler('template/constitution.md');
    const secaoArtigo2 = (constituicao.split('## Artigo 2')[1] || '').split('## Artigo 3')[0] || '';
    assert.match(secaoArtigo2, /arquivo.*de\s+UI|arquivos?\s+de\s+interface/i, 'Artigo 2 deve mencionar gatilho por arquivo de interface/UI');
    assert.match(secaoArtigo2, /não executada \(não solicitada\)/i, 'Artigo 2 deve prever declaração transparente quando não solicitada');

    const ciclo = ler('template/.agents/skills/ciclo-especificacao/SKILL.md');
    assert.match(ciclo, /arquivo.*(de\s+UI|de\s+interface)/i, 'ciclo-especificacao/SKILL.md deve acionar oferta visual ao tocar arquivo de UI');
    assert.match(ciclo, /não executada \(não solicitada\)/i, 'ciclo-especificacao/SKILL.md deve exigir texto literal de não execução no Gate 2');
    assert.match(ciclo, /1 passada cirúrgica/i, 'ciclo-especificacao/SKILL.md deve citar limite de 1 passada cirúrgica');
    assert.match(ciclo, /cli-biblioteca|api-backend/i, 'ciclo-especificacao/SKILL.md deve deixar claro que vale mesmo em cli-biblioteca/api-backend');
  });

  test('2_tres_camadas_drivers_reais_teto_de_passadas_e_briefing_em_moldes', () => {
    const moldes = ler('template/.agents/skills/ciclo-especificacao/references/moldes-openspec-e-runtime.md');

    // 3 camadas
    assert.match(moldes, /Camada 1/i, 'moldes §2 deve estruturar Camada 1 (pré-voo determinístico)');
    assert.match(moldes, /Camada 2/i, 'moldes §2 deve estruturar Camada 2 (gatilho por arquivo e escolha explícita)');
    assert.match(moldes, /Camada 3/i, 'moldes §2 deve estruturar Camada 3 (orçamento e briefing)');

    // Extensões cobertas e gatilho fora de web-ui
    assert.match(moldes, /\.svg/i, 'moldes §2 deve listar .svg nos arquivos de interface');
    assert.match(moldes, /painel-\*\.mjs/i, 'moldes §2 deve listar painel-*.mjs nos arquivos de interface');

    // Anti-fuga prematura (3 drivers antes de Honestidade Radical)
    assert.match(moldes, /nenhum dos 3/i, 'moldes §2 deve proibir Honestidade Radical antes de esgotar os 3 drivers');
    assert.match(moldes, /falta de Playwright.*não/i, 'moldes §2 deve explicitar que falta de Playwright não é bloqueio de ambiente');

    // Teto de custo (1 passada + no máximo 1 rechecagem focalizada)
    assert.match(moldes, /1 passada cirúrgica/i, 'moldes §2 deve limitar a vistoria a 1 passada cirúrgica');
    assert.match(moldes, /1 rechecagem focalizada/i, 'moldes §2 deve limitar follow-up a 1 rechecagem focalizada');
    assert.match(moldes, /evaluate_script/i, 'moldes §2 deve incluir nota prática sobre permissão Ask em evaluate_script');

    // Molde de Briefing com regras reais de UI (web-ui-pwa.md §1-§12)
    assert.match(moldes, /Briefing.*Subagente/i, 'moldes §2 deve fornecer Molde de Briefing para Subagente de navegador');
    assert.match(moldes, /Intenção Visual/i, 'Briefing deve injetar Intenção Visual do design.md');
    assert.match(moldes, /empilhar|menu recolhível|\.\.\./i, 'Briefing deve cobrar hierarquia de ações (não empilhar botões / menu ...)');
    assert.match(moldes, /24×24|28×28/i, 'Briefing deve cobrar alvos mínimos clicáveis');
    assert.match(moldes, /jargão técnico|linguagem humana/i, 'Briefing deve cobrar linguagem humana (zero jargão técnico)');
    assert.match(moldes, /SVG|clipping/i, 'Briefing deve cobrar clipping/sobreposição inclusive em SVGs');
    assert.match(moldes, /chrome-extension:\/\//i, 'Briefing deve ignorar ruído externo de chrome-extension://');
    assert.match(moldes, /Sev\s*\|\s*Local\s*\|\s*Problema\s*\|\s*Evidência/i, 'Briefing deve padronizar retorno compacto em tabela');
  });

  test('3_paridade_web_ui_pwa_revisar_fatia_e_guia_vivo', () => {
    const webUi = ler('template/.agents/rules/web-ui-pwa.md.jinja');
    assert.match(webUi, /arquivo.*(de\s+UI|de\s+interface)/i, 'web-ui-pwa.md.jinja §8 deve alinhar gatilho por arquivo de UI');
    assert.match(webUi, /não executada \(não solicitada\)/i, 'web-ui-pwa.md.jinja §8 deve alinhar opção explícita no Gate 2');
    assert.match(webUi, /1 passada cirúrgica/i, 'web-ui-pwa.md.jinja §8 deve citar orçamento de 1 passada cirúrgica');

    const revisar = ler('template/.agents/skills/revisar-fatia/SKILL.md');
    assert.match(revisar, /não executada \(não solicitada\)/i, 'revisar-fatia/SKILL.md deve aceitar não executada (não solicitada) quando transparente');

    const guia = ler('template/docs/guia-skills-e-documentos.md');
    assert.match(guia, /escolha explícita|não solicitada/i, 'guia-skills-e-documentos.md deve refletir inspeção visual por escolha explícita');
  });
});
