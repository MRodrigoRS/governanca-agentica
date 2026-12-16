import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  auditarPastaMudancaOpenSpec,
  auditarRoadmapV4,
} from '../template/scripts/lib/auditar-openspec.mjs';
import { auditarMatrizRequisitos } from '../template/scripts/lib/auditar-matriz-requisitos.mjs';

function criarDirTemp(prefixo) {
  const dir = join(
    tmpdir(),
    `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
  mkdirSync(dir, { recursive: true });
  return dir;
}

describe('Fix 2 (Auditoria): auditar-openspec (\\bRed\\b, roadmap com crases, \\bENTRA\\b) e matriz (ehPonteiroDeDisco)', () => {
  test('1_tasks_com_palavras_rede_redesign_reduzir_nao_burlam_requisito_Red_TDD', () => {
    const dir = criarDirTemp('test-fix-red');
    try {
      const pastaDelta = join(dir, 'openspec', 'changes', 'fatia-40-rede');
      mkdirSync(join(pastaDelta, 'specs', 'core'), { recursive: true });

      writeFileSync(
        join(dir, 'openspec', 'roadmap.md'),
        [
          '# Roadmap',
          '### [~] fatia-40-rede',
          '- **Depende de:** Nenhuma',
          '- **Objetivo de Valor:** Ajustar rede',
          '- **O que ENTRA:**',
          '  - Ajuste de rede',
          '- **O que FICA DE FORA:**',
          '  - Nada',
        ].join('\n'),
        'utf8'
      );
      writeFileSync(
        join(pastaDelta, 'proposal.md'),
        Array.from({ length: 12 }, (_, i) =>
          i === 0 ? '## Por que' : i === 4 ? '## O que muda' : i === 8 ? '## Fica de Fora' : `Linha ${i + 1}`
        ).join('\n'),
        'utf8'
      );
      writeFileSync(
        join(pastaDelta, 'specs', 'core', 'spec.md'),
        '## ADDED Requirements\n### Requirement: Rede\n#### Scenario: Ping\nWHEN chamar\nTHEN responde\n',
        'utf8'
      );
      writeFileSync(
        join(pastaDelta, 'design.md'),
        Array.from({ length: 20 }, (_, i) =>
          i === 0
            ? '## Arquitetura e Dados'
            : i === 6
            ? '## Interface e Estados'
            : i === 13
            ? '## Regras e Segurança'
            : `Detalhe ${i + 1}`
        ).join('\n'),
        'utf8'
      );

      // tasks.md SEM Red/Vermelho/Test-First/TDD — apenas palavras PT-BR com substring "red"
      const tasksSemTdd = [
        '- [ ] 1. Configurar rede local e credenciais',
        '- [ ] 2. Fazer redesign do cabeçalho',
        '- [ ] 3. Redirecionar usuário após login',
        '- [ ] 4. Reduzir tamanho do bundle',
        '- [ ] 5. Arredondar valores monetários',
        '- [ ] 6. Atualizar changelog',
        '## Roteiro de Validação Prática',
        '1. Abrir tela principal',
        '2. Conferir redirecionamento',
        '3. Validar layout',
        '4. Conferir logs',
        '5. Fechar Gate 2',
      ].join('\n');
      writeFileSync(join(pastaDelta, 'tasks.md'), tasksSemTdd, 'utf8');

      const errosSemTdd = auditarPastaMudancaOpenSpec(dir, pastaDelta, 'fatia-40-rede');
      assert.ok(
        errosSemTdd.some((e) => /Marcações Obrigatórias em Tasks/i.test(e)),
        `Palavras 'rede'/'redesign'/'reduzir' NÃO devem aprovar Test-First. Erros obtidos: ${JSON.stringify(errosSemTdd)}`
      );

      // Agora com a palavra inteira "Red" -> deve aprovar
      writeFileSync(
        join(pastaDelta, 'tasks.md'),
        `${tasksSemTdd}\n- [ ] 7. Escrever teste na fase Red antes da implementação\n`,
        'utf8'
      );
      const errosComRed = auditarPastaMudancaOpenSpec(dir, pastaDelta, 'fatia-40-rede');
      assert.deepEqual(errosComRed, [], `Com fase Red explícita deveria aprovar: ${JSON.stringify(errosComRed)}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('2_auditarRoadmapV4_reconhece_cabecalho_com_crases_e_nao_confunde_entrada_com_ENTRA', () => {
    const dir = criarDirTemp('test-fix-roadmap');
    try {
      mkdirSync(join(dir, 'openspec'), { recursive: true });
      writeFileSync(
        join(dir, 'openspec', 'roadmap.md'),
        [
          '# Roadmap',
          '### `[ ] Pendente` — `fatia-99-teste`',
          '- **Depende de:** Nenhuma',
          '- **Objetivo de Valor:** Validar entrada central do sistema',
          '- **O que FICA DE FORA:** Relatórios',
        ].join('\n'),
        'utf8'
      );

      const erros = auditarRoadmapV4(dir);
      assert.ok(
        erros.some((e) => /fatia-99-teste/.test(e) && /ENTRA/.test(e)),
        `Deve auditar bloco com crases e acusar ausência de 'ENTRA' mesmo contendo 'entrada'/'central'. Obtido: ${JSON.stringify(erros)}`
      );

      // Adicionando 'O que ENTRA:' -> deve aprovar
      writeFileSync(
        join(dir, 'openspec', 'roadmap.md'),
        [
          '# Roadmap',
          '### `[ ] Pendente` — `fatia-99-teste`',
          '- **Depende de:** Nenhuma',
          '- **Objetivo de Valor:** Validar entrada central do sistema',
          '- **O que ENTRA:** Fluxo principal',
          '- **O que FICA DE FORA:** Relatórios',
        ].join('\n'),
        'utf8'
      );
      assert.deepEqual(auditarRoadmapV4(dir), []);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('3_auditarMatrizRequisitos_ignora_semver_expressoes_e_mime_na_prova_real_mas_bloqueia_arquivo_inexistente', () => {
    const dir = criarDirTemp('test-fix-matriz');
    try {
      mkdirSync(join(dir, 'openspec'), { recursive: true });
      mkdirSync(join(dir, 'tests'), { recursive: true });
      writeFileSync(join(dir, 'tests', 'auth.test.ts'), 'export const ok = true;\n', 'utf8');

      writeFileSync(
        join(dir, 'openspec', 'matriz-requisitos.md'),
        [
          '# Matriz de Rastreabilidade End-to-End',
          '',
          '## 1. Requisitos Rastreados',
          '',
          '| ID | Requisito | Fonte | Fatia | Status | Prova Real |',
          '|---|---|---|---|---|---|',
          '| `REQ-01` | Saúde da API | Decisão D50 | `fatia-01-base` | `[x] Entregue` | `tests/auth.test.ts` (`v4.3.0`, `res.status`, `application/json`, `/api/saude`) |',
        ].join('\n'),
        'utf8'
      );

      const errosValido = [];
      auditarMatrizRequisitos({
        cwd: dir,
        coletarErro: (msg) => errosValido.push(msg),
      });
      assert.deepEqual(
        errosValido,
        [],
        `Tokens v4.3.0, res.status, application/json e /api/saude não podem gerar falso positivo: ${JSON.stringify(errosValido)}`
      );

      // Com caminho de teste inexistente -> deve bloquear
      writeFileSync(
        join(dir, 'openspec', 'matriz-requisitos.md'),
        [
          '# Matriz de Rastreabilidade End-to-End',
          '',
          '## 1. Requisitos Rastreados',
          '',
          '| ID | Requisito | Fonte | Fatia | Status | Prova Real |',
          '|---|---|---|---|---|---|',
          '| `REQ-01` | Saúde da API | Decisão D50 | `fatia-01-base` | `[x] Entregue` | `tests/fantasma.test.ts` |',
        ].join('\n'),
        'utf8'
      );
      const errosInvalido = [];
      auditarMatrizRequisitos({
        cwd: dir,
        coletarErro: (msg) => errosInvalido.push(msg),
      });
      assert.ok(
        errosInvalido.some((e) => /tests\/fantasma\.test\.ts/.test(e)),
        'Caminho inexistente na Prova Real deve continuar bloqueando'
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
