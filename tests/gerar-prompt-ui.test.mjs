import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const scriptGerador = join(dirTemplate, 'scripts', 'gerar-prompt-ui.mjs');

describe('Fatia 35: Skill preparar-prompt-ui & Gerador Zero-Tokens (v4.21.0 / D63)', () => {
  test('1_cli_empacota_multiplos_arquivos_com_instrucao_e_bloqueia_env', () => {
    assert.ok(existsSync(scriptGerador), 'template/scripts/gerar-prompt-ui.mjs deve existir');

    const dirTmp = join(tmpdir(), `test-prompt-ui-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    mkdirSync(join(dirTmp, 'src'), { recursive: true });
    writeFileSync(join(dirTmp, 'src', 'tela.tsx'), 'export function Tela() { return <main>Ola</main>; }\n', 'utf8');
    writeFileSync(join(dirTmp, 'src', 'tokens.css'), ':root { --bg: #fff; }\n', 'utf8');
    writeFileSync(join(dirTmp, '.env'), 'SECRET=123\n', 'utf8');

    try {
      execFileSync(
        process.execPath,
        [
          scriptGerador,
          '--cwd',
          dirTmp,
          '--instrucao',
          'Redesenhe a tela mantendo o botao Ola.',
          '--saida',
          '.agents/prompts-ui/tela.txt',
          'src/tela.tsx',
          'src/tokens.css',
        ],
        { encoding: 'utf8' }
      );

      const arquivoSaida = join(dirTmp, '.agents', 'prompts-ui', 'tela.txt');
      assert.ok(existsSync(arquivoSaida), 'Deve gerar .agents/prompts-ui/tela.txt');
      const conteudo = readFileSync(arquivoSaida, 'utf8');
      assert.ok(conteudo.includes('Redesenhe a tela mantendo o botao Ola.'), 'Deve incluir instrução orientativa');
      assert.ok(conteudo.includes('=== ARQUIVO: src/tela.tsx ==='), 'Deve identificar src/tela.tsx');
      assert.ok(conteudo.includes('export function Tela()'), 'Deve copiar código literal de src/tela.tsx');
      assert.ok(conteudo.includes(':root { --bg: #fff; }'), 'Deve copiar código literal de src/tokens.css');

      // Deve bloquear .env* por segurança
      const resEnv = spawnSync(
        process.execPath,
        [scriptGerador, '--cwd', dirTmp, '.env'],
        { encoding: 'utf8' }
      );
      assert.equal(resEnv.status, 1, 'Deve bloquear leitura de .env com exit 1');
    } finally {
      rmSync(dirTmp, { recursive: true, force: true });
    }
  });

  test('2_skill_dedicada_gancho_vistoria_ui_gitignore_e_classificador', async () => {
    const caminhoSkill = join(dirTemplate, '.agents', 'skills', 'preparar-prompt-ui', 'SKILL.md');
    assert.ok(existsSync(caminhoSkill), 'template/.agents/skills/preparar-prompt-ui/SKILL.md deve existir');
    const skill = readFileSync(caminhoSkill, 'utf8');

    assert.match(skill, /^---\s*\r?\nname:\s*preparar-prompt-ui\b/m, 'Frontmatter YAML deve declarar name: preparar-prompt-ui');
    assert.ok(skill.includes('/preparar-prompt-ui'), 'Skill deve documentar /preparar-prompt-ui');
    assert.ok(skill.includes('/prompt-stitch'), 'Skill deve documentar /prompt-stitch');
    assert.ok(skill.includes('scripts/gerar-prompt-ui.mjs'), 'Skill deve chamar scripts/gerar-prompt-ui.mjs');
    assert.ok(skill.includes('.agents/prompts-ui/'), 'Skill deve salvar em .agents/prompts-ui/');
    assert.ok(skill.includes('.agents/prompts-ui/retorno/'), 'Skill deve definir .agents/prompts-ui/retorno/ para ZIP/arquivos');
    assert.ok(skill.includes('*_design_system.md'), 'Skill deve priorizar leitura de *_design_system.md');
    assert.ok(skill.includes('code.html'), 'Skill deve referenciar code.html por subpasta');
    assert.match(skill, /branch/i, 'Skill deve orientar uso de branch isolada ao aplicar redesign');
    assert.ok(skill.includes('docs/catalogo-reuso.md'), 'Skill deve propagar tokens/componentes via docs/catalogo-reuso.md');

    const vistoria = readFileSync(join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md'), 'utf8');
    assert.ok(vistoria.includes('scripts/gerar-prompt-ui.mjs'), 'vistoria-ui/SKILL.md deve gerar prompt via gerar-prompt-ui.mjs');
    assert.ok(vistoria.includes('.agents/prompts-ui/'), 'vistoria-ui/SKILL.md deve salvar em .agents/prompts-ui/');

    const gitignoreTpl = readFileSync(join(dirTemplate, '.gitignore'), 'utf8');
    assert.ok(gitignoreTpl.includes('.agents/prompts-ui/'), 'template/.gitignore deve ignorar .agents/prompts-ui/');

    const gitignoreRaiz = readFileSync(join(raiz, '.gitignore'), 'utf8');
    assert.ok(gitignoreRaiz.includes('.agents/prompts-ui/'), '.gitignore da raiz deve ignorar .agents/prompts-ui/');

    const { ehArquivoDeProducao } = await import('../template/scripts/lib/classificar-arquivos.mjs');
    assert.equal(ehArquivoDeProducao('scripts/gerar-prompt-ui.mjs'), false, 'scripts/gerar-prompt-ui.mjs deve ser isento');
  });

  test('3_indices_guia_ci_arquitetura_semver_4_21_0_e_d63', () => {
    const guia = readFileSync(join(dirTemplate, 'docs', 'guia-skills-e-documentos.md'), 'utf8');
    assert.ok(guia.includes('preparar-prompt-ui'), 'guia-skills-e-documentos.md deve documentar preparar-prompt-ui');
    assert.ok(guia.includes('/preparar-prompt-ui'), 'guia-skills-e-documentos.md deve documentar /preparar-prompt-ui');
    assert.ok(guia.includes('.agents/prompts-ui/'), 'guia-skills-e-documentos.md deve documentar .agents/prompts-ui/');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(templateAgents.includes('preparar-prompt-ui'), 'template/AGENTS.md deve listar preparar-prompt-ui');
    assert.ok(templateAgents.includes('/preparar-prompt-ui'), 'template/AGENTS.md deve listar /preparar-prompt-ui');
    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 130, `Bloco gerenciado de template/AGENTS.md deve manter <= 130 linhas (atual: ${linhasBloco})`);

    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(raizAgents.includes('preparar-prompt-ui'), 'AGENTS.md da raiz deve referenciar preparar-prompt-ui');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(ci.includes('gerar-prompt-ui.mjs'), '.github/workflows/ci.yml deve validar gerar-prompt-ui.mjs');
    assert.ok(ci.includes('preparar-prompt-ui/SKILL.md'), '.github/workflows/ci.yml deve verificar preparar-prompt-ui/SKILL.md');

    const arq = readFileSync(join(raiz, 'docs', 'arquitetura.md'), 'utf8');
    assert.ok(arq.includes('gerar-prompt-ui.mjs'), 'docs/arquitetura.md §5 deve mapear gerar-prompt-ui.mjs');

    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, /^4\.(?:2[1-9]|[3-9]\d)\.\d+/, 'package.json deve estar em 4.21.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D63\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D63');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /## \[4\.21\.0\]/, 'CHANGELOG.md deve conter seção ## [4.21.0]');
  });
});
