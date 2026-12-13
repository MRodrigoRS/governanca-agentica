import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { auditarPastaMudancaOpenSpec } from '../template/scripts/lib/auditar-openspec.mjs';

function criarDeltaTemp({ proposal, design }) {
  const raizTemp = mkdtempSync(join(tmpdir(), 'gov-de-para-'));
  const pastaDelta = join(raizTemp, 'openspec', 'changes', 'fatia-01-teste');
  const pastaSpecs = join(pastaDelta, 'specs', 'ui');
  mkdirSync(pastaSpecs, { recursive: true });

  writeFileSync(join(raizTemp, 'openspec', 'roadmap.md'), '### `[~] Em Andamento` — `fatia-01-teste`\n- **Depende de:** Nenhuma\n- **Objetivo:** Teste\n- **O que ENTRA:** UI\n- **O que FICA DE FORA:** Nada\n');
  writeFileSync(join(pastaDelta, 'proposal.md'), proposal);
  writeFileSync(join(pastaDelta, 'design.md'), design);
  writeFileSync(
    join(pastaDelta, 'tasks.md'),
    '# Tarefas\n' +
      '- [ ] 1. Vermelho: escrever teste\n' +
      '- [ ] 2. Verde: implementar\n' +
      '- [ ] 3. Refatorar\n' +
      '- [ ] 4. Validar\n' +
      '- [ ] 5. Documentar\n' +
      '- [ ] 6. Revisar\n' +
      '- [ ] 7. Integrar\n' +
      '- [ ] 8. Entregar\n' +
      '- [ ] 9. Arquivar\n' +
      '## Roteiro de Validação Prática\n1. Abrir tela.\n2. Conferir resultado.\n'
  );
  writeFileSync(
    join(pastaSpecs, 'spec.md'),
    '## ADDED Requirements\n\n### Requirement: Tela\n#### Scenario: Exibir\n- GIVEN usuario\n- WHEN abre\n- THEN ve tela\n'
  );

  return { raizTemp, pastaDelta };
}

const PROPOSAL_BASE = `## Por que
Melhorar fluxo do painel.
Linha 3
Linha 4

## O que muda
Nova tela de resumo.
Linha 7
Linha 8

## Fica de Fora
Nada adicional.
`;

const DESIGN_BASE = `## Contratos, Dados e Schemas
- Contrato A
- Contrato B
- Contrato C
- Contrato D
- Contrato E

## Interface e Estados Assíncronos
- Loading, empty, error, success.
- Reutilizar vs. Extrair Novo: Não se aplica: componente novo.
- Linha extra 1
- Linha extra 2
- Linha extra 3
- Linha extra 4

## Regras de Negócio e Segurança
- Regra 1
- Regra 2
- Regra 3
- Regra 4
`;

describe('Trava determinística Legado -> Novo em auditar-openspec.mjs', () => {
  test('1_tela_inedita_sem_marcador_passa_sem_tabela_de_para', () => {
    const { raizTemp, pastaDelta } = criarDeltaTemp({ proposal: PROPOSAL_BASE, design: DESIGN_BASE });
    try {
      const erros = auditarPastaMudancaOpenSpec(raizTemp, pastaDelta, 'fatia-01-teste');
      assert.deepEqual(erros, []);
    } finally {
      rmSync(raizTemp, { recursive: true, force: true });
    }
  });

  test('2_migracao_de_ui_sem_tabela_legado_novo_falha_com_erro_claro', () => {
    const proposalMigracao = PROPOSAL_BASE.replace('Nova tela de resumo.', 'Migração de UI da tela legada de serviços.');
    const { raizTemp, pastaDelta } = criarDeltaTemp({ proposal: proposalMigracao, design: DESIGN_BASE });
    try {
      const erros = auditarPastaMudancaOpenSpec(raizTemp, pastaDelta, 'fatia-01-teste');
      assert.ok(erros.length > 0, 'Deve falhar quando Migração de UI não tem tabela Legado -> Novo');
      assert.match(erros.join('\n'), /Legado\s*(?:→|->)\s*Novo|Legado \| Novo/i);
    } finally {
      rmSync(raizTemp, { recursive: true, force: true });
    }
  });

  test('3_migracao_de_ui_com_tabela_legado_novo_passa', () => {
    const proposalMigracao = PROPOSAL_BASE.replace('Nova tela de resumo.', 'Refatoração de UI do modal de serviços.');
    const designComDePara = DESIGN_BASE.replace(
      '- Linha extra 3',
      '- Tabela `Legado → Novo`:\n| Legado | Novo |\n|---|---|'
    );
    const { raizTemp, pastaDelta } = criarDeltaTemp({ proposal: proposalMigracao, design: designComDePara });
    try {
      const erros = auditarPastaMudancaOpenSpec(raizTemp, pastaDelta, 'fatia-01-teste');
      assert.deepEqual(erros, []);
    } finally {
      rmSync(raizTemp, { recursive: true, force: true });
    }
  });

  test('4_mencao_em_fica_de_fora_nao_dispara_falso_positivo', () => {
    const proposalFora = PROPOSAL_BASE.replace('Nada adicional.', 'Migração de UI de outras telas.');
    const { raizTemp, pastaDelta } = criarDeltaTemp({ proposal: proposalFora, design: DESIGN_BASE });
    try {
      const erros = auditarPastaMudancaOpenSpec(raizTemp, pastaDelta, 'fatia-01-teste');
      assert.deepEqual(erros, []);
    } finally {
      rmSync(raizTemp, { recursive: true, force: true });
    }
  });
});
