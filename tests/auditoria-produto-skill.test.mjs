import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const dirTemplate = join(raiz, 'template');
const caminhoSkill = join(dirTemplate, '.agents', 'skills', 'auditoria-produto', 'SKILL.md');

describe('Fatia 25: Skill Universal auditoria-produto com Viés de Mercado (v4.11.0 / D53)', () => {
  test('1_skill_auditoria_produto_existe_congelamento_fase_0_e_reuso_vistoria', () => {
    assert.ok(existsSync(caminhoSkill), 'template/.agents/skills/auditoria-produto/SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.match(conteudo, /^---\s*\r?\nname:\s*auditoria-produto\b/m, 'Frontmatter YAML deve declarar name: auditoria-produto');
    assert.match(conteudo, /^description:\s*.+/m, 'Frontmatter YAML deve declarar description');

    assert.ok(conteudo.includes('/auditar-produto'), 'Skill deve documentar o comando /auditar-produto');
    assert.match(conteudo, /congelamento/i, 'Skill deve exigir congelamento estrito de código durante a auditoria');

    assert.match(conteudo, /Fase 0/i, 'Skill deve definir Fase 0 de alinhamento rápido de negócio');
    assert.match(conteudo, /persona/i, 'Fase 0 deve cobrir persona/público-alvo');
    assert.match(conteudo, /modelo de negócio/i, 'Fase 0 deve cobrir modelo de negócio');
    assert.match(conteudo, /métrica-norte/i, 'Fase 0 deve cobrir métrica-norte');
    assert.match(conteudo, /MVP inicial/i, 'Fase 0 deve calibrar maturidade MVP inicial');
    assert.match(conteudo, /produto em escala/i, 'Fase 0 deve calibrar maturidade produto em escala');
    assert.match(conteudo, /2[–-]5 concorrentes|concorrentes/i, 'Fase 0 deve cobrir 2–5 concorrentes');
    assert.match(conteudo, /pesquisa web viva/i, 'Skill deve exigir pesquisa web viva no benchmark');

    assert.ok(conteudo.includes('docs/relatorios/vistoria-ui/'), 'Deve reaproveitar dossiê de docs/relatorios/vistoria-ui/');
    assert.match(conteudo, /navegação leve/i, 'Deve prever navegação leve de mapeamento quando vistoria-ui não existir');
  });

  test('2_skill_define_4_papeis_navegacao_acionavel_3_eixos_dados_placar_e_roteamento', () => {
    assert.ok(existsSync(caminhoSkill), 'SKILL.md deve existir');
    const conteudo = readFileSync(caminhoSkill, 'utf8');

    assert.match(conteudo, /read-only/i, 'Painel de especialistas deve atuar em modo read-only');
    assert.match(conteudo, /Estrategista de Mercado & Benchmark/i, 'Deve incluir papel Estrategista de Mercado & Benchmark');
    assert.match(conteudo, /Tier 1/i, 'Benchmark deve distinguir concorrentes diretos (Tier 1)');
    assert.match(conteudo, /Tier 2/i, 'Benchmark deve distinguir concorrentes adjacentes (Tier 2)');
    assert.match(conteudo, /white space|espaços vazios/i, 'Benchmark deve apontar white space / espaços vazios de mercado');
    assert.match(conteudo, /Arquiteto de Informação & Navegação/i, 'Deve incluir papel Arquiteto de Informação & Navegação');
    assert.match(conteudo, /Analista de Fluxos & Relatórios/i, 'Deve incluir papel Analista de Fluxos & Relatórios');
    assert.match(conteudo, /Analista de Dados & Instrumentação/i, 'Deve incluir papel Analista de Dados & Instrumentação');
    assert.match(conteudo, /Medir para Decidir/i, 'Plano de eventos deve aplicar regra Medir para Decidir, não por Vaidade');
    assert.match(conteudo, /vaidade/i, 'Plano de eventos deve cortar métricas de vaidade');
    assert.match(conteudo, /fallback/i, 'Deve prever fallback sequencial para CLIs sem subagentes');

    assert.match(conteudo, /mermaid/i, 'Navegação deve incluir diagrama Mermaid atual vs. proposta');
    assert.match(conteudo, /De\s*→\s*Para\s*→\s*Por quê/i, 'Navegação deve exigir tabela De → Para → Por quê');
    assert.match(conteudo, /Operacional\s*vs\.\s*Configuracional\s*vs\.\s*Analítico/i, 'Navegação deve separar Operacional vs. Configuracional vs. Analítico');
    assert.match(conteudo, /Dia 1/i, 'Navegação deve verificar clareza de Dia 1');
    assert.match(conteudo, /mobile/i, 'Navegação deve verificar adequação mobile');

    assert.match(conteudo, /3 Eixos/i, 'Inventário de Dados deve ser estruturado em 3 Eixos');
    assert.match(conteudo, /entidade\s*→\s*campo\s*→\s*onde aparece\s*→\s*métrica possível/i, 'Eixo A deve usar formato entidade → campo → onde aparece → métrica possível');
    assert.match(conteudo, /ações sem rastro|rastro histórico/i, 'Eixo B deve cobrir ações/transições sem rastro histórico');
    assert.match(conteudo, /cruzamentos derivados/i, 'Eixo C deve cobrir cruzamentos derivados entre entidades');

    assert.ok(conteudo.includes('/auditar-ux'), 'Plano de eventos deve encadear com /auditar-ux');
    assert.match(conteudo, /LGPD/i, 'Deve exigir checagem LGPD e autorização explícita para banco real');
    assert.match(conteudo, /zero PII|sem PII/i, 'Deve proibir PII nos relatórios');
    assert.match(conteudo, /evidência/i, 'Deve exigir evidência obrigatória por achado');
    assert.match(conteudo, /copiar concorrente/i, 'Deve proibir copiar concorrente sem justificar diferencial');

    assert.match(conteudo, /Placar de Maturidade/i, 'Fase 3 deve gerar Placar de Maturidade');
    assert.match(conteudo, /0[–-]10/, 'Placar deve usar escala 0–10');
    assert.match(conteudo, /resolução de tensões|tensões entre papéis/i, 'Fase 3 deve incluir resolução de tensões entre papéis');
    assert.match(conteudo, /10 propostas/i, 'Fase 3 deve impor teto de 10 propostas');
    assert.ok(conteudo.includes('Ouro Barato'), 'Deve agrupar propostas incluindo Ouro Barato');
    assert.ok(conteudo.includes('Lacunas Críticas'), 'Deve agrupar propostas incluindo Lacunas Críticas');
    assert.ok(conteudo.includes('Apostas V2'), 'Deve agrupar propostas incluindo Apostas V2');

    assert.ok(conteudo.includes('docs/relatorios/auditoria-produto/'), 'Deve definir diretório docs/relatorios/auditoria-produto/');
    assert.ok(conteudo.includes('00-resumo-executivo.md'), 'Deve gerar 00-resumo-executivo.md');
    assert.ok(conteudo.includes('01-mapa-de-navegacao.md'), 'Deve gerar 01-mapa-de-navegacao.md');
    assert.ok(conteudo.includes('02-benchmark-mercado.md'), 'Deve gerar 02-benchmark-mercado.md');
    assert.ok(conteudo.includes('03-fluxos-e-relatorios.md'), 'Deve gerar 03-fluxos-e-relatorios.md');
    assert.ok(conteudo.includes('04-inventario-de-dados.md'), 'Deve gerar 04-inventario-de-dados.md');
    assert.ok(conteudo.includes('05-plano-de-eventos.md'), 'Deve gerar 05-plano-de-eventos.md');

    assert.ok(conteudo.includes('openspec/radar-oportunidades.md'), 'Deve rotear ideias para openspec/radar-oportunidades.md');
    assert.ok(conteudo.includes('/refinar'), 'Deve rotear propostas para /refinar');
    assert.ok(conteudo.includes('/fatiar'), 'Deve rotear propostas prontas para /fatiar');
  });

  test('3_gitignore_encadeamento_indices_ci_e_teto_anti_diluicao', () => {
    const gitignore = readFileSync(join(dirTemplate, '.gitignore'), 'utf8');
    assert.ok(
      gitignore.includes('docs/relatorios/vistoria-ui/**/prints/'),
      'template/.gitignore deve preservar docs/relatorios/vistoria-ui/**/prints/'
    );
    assert.ok(
      gitignore.includes('docs/relatorios/auditoria-produto/**/prints/'),
      'template/.gitignore deve ignorar docs/relatorios/auditoria-produto/**/prints/'
    );

    const vistoriaSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'vistoria-ui', 'SKILL.md'), 'utf8');
    assert.ok(vistoriaSkill.includes('/auditar-produto'), 'vistoria-ui/SKILL.md deve apontar para /auditar-produto como próximo passo');

    const explorarSkill = readFileSync(join(dirTemplate, '.agents', 'skills', 'explorar-produto', 'SKILL.md'), 'utf8');
    assert.ok(explorarSkill.includes('/auditar-produto'), 'explorar-produto/SKILL.md deve diferenciar e encadear com /auditar-produto');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.ok(templateAgents.includes('auditoria-produto'), 'template/AGENTS.md deve listar auditoria-produto');
    assert.ok(templateAgents.includes('/auditar-produto'), 'template/AGENTS.md deve listar /auditar-produto');

    const inicio = templateAgents.indexOf('<!-- governanca:inicio');
    const fim = templateAgents.indexOf('<!-- governanca:fim -->');
    assert.ok(inicio !== -1 && fim > inicio, 'Bloco gerenciado deve existir em template/AGENTS.md');
    const linhasBloco = templateAgents.slice(inicio, fim).split('\n').length;
    assert.ok(linhasBloco <= 130, `Bloco gerenciado de template/AGENTS.md deve manter <= 130 linhas (atual: ${linhasBloco})`);

    const raizAgents = readFileSync(join(raiz, 'AGENTS.md'), 'utf8');
    assert.ok(raizAgents.includes('auditoria-produto'), 'AGENTS.md da raiz deve referenciar auditoria-produto');

    const templateReadme = readFileSync(join(dirTemplate, 'README.md.jinja'), 'utf8');
    assert.ok(templateReadme.includes('/auditar-produto'), 'template/README.md.jinja deve citar /auditar-produto');

    const ci = readFileSync(join(raiz, '.github', 'workflows', 'ci.yml'), 'utf8');
    assert.ok(
      ci.includes('test -f /tmp/teste-governanca/.agents/skills/auditoria-produto/SKILL.md'),
      '.github/workflows/ci.yml deve verificar auditoria-produto/SKILL.md no job Copier'
    );
  });

  test('4_sincronia_semver_4_11_0_e_d53', () => {
    const semverAtualOuMaior = /^4\.(?:1[1-9]|[2-9]\d)\.\d+/;
    const pkg = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.version, semverAtualOuMaior, 'package.json deve estar em 4.11.0 ou superior');

    const constituicao = readFileSync(join(dirTemplate, 'constitution.md'), 'utf8');
    assert.match(constituicao, /governanca:inicio v4\.(?:1[1-9]|[2-9]\d)\.\d+/, 'template/constitution.md deve ter cabeçalho v4.11.0+');

    const templateAgents = readFileSync(join(dirTemplate, 'AGENTS.md'), 'utf8');
    assert.match(templateAgents, /governanca:inicio v4\.(?:1[1-9]|[2-9]\d)\.\d+/, 'template/AGENTS.md deve ter cabeçalho v4.11.0+');

    const projectJinja = readFileSync(join(dirTemplate, 'openspec', 'project.md.jinja'), 'utf8');
    assert.match(projectJinja, /Governança v4\.(?:1[1-9]|[2-9]\d)\.\d+/, 'template/openspec/project.md.jinja deve citar Governança v4.11.0+');

    const catalogoStacks = readFileSync(
      join(dirTemplate, '.agents', 'skills', 'inicializar-stack', 'references', 'catalogo-stacks.md'),
      'utf8'
    );
    assert.match(catalogoStacks, /Governança v4\.(?:1[1-9]|[2-9]\d)\.\d+/, 'catalogo-stacks.md deve citar Governança v4.11.0+');

    const decisoes = readFileSync(join(raiz, '00_INDICE_E_DECISOES.md'), 'utf8');
    assert.match(decisoes, /\|\s*D53\s*\|/, '00_INDICE_E_DECISOES.md deve registrar D53');
    assert.ok(decisoes.includes('v4.11.0'), '00_INDICE_E_DECISOES.md deve citar v4.11.0');

    const readme = readFileSync(join(raiz, 'README.md'), 'utf8');
    assert.match(readme, /v?4\.(?:1[1-9]|[2-9]\d)\.\d+/, 'README.md deve refletir 4.11.0+');
    assert.ok(readme.includes('auditoria-produto'), 'README.md deve listar auditoria-produto');
    assert.match(readme, /D(?:5[3-9]|[6-9]\d)/, 'README.md deve citar D53 ou superior');

    const changelog = readFileSync(join(raiz, 'CHANGELOG.md'), 'utf8');
    assert.match(changelog, /\(v4\.(?:1[1-9]|[2-9]\d)\.\d+\)/, 'CHANGELOG.md deve ter cabeçalho (v4.11.0+)');
    assert.match(changelog, /## \[4\.11\.0\]/, 'CHANGELOG.md deve conter seção ## [4.11.0]');
  });
});
