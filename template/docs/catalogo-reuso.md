# Catálogo de Reúso, Tokens de Movimento e Component-as-Asset

> Este catálogo é o inventário vivo de primitivos compartilhados, tokens visuais/cinéticos e prefabs do projeto (Artigo 14).
> **Separação de Marca vs. Código:** A assinatura visual, paleta canônica, logo SVG imutável e coreografia de marca residem em `docs/identidade-visual.md`; este arquivo cataloga apenas os arquivos físicos de tokens, componentes e hooks implementados neste repositório.
> **Regra de Manutenção:** Registre 1 linha por item com caminhos entre crases (\`caminho/arquivo\`). É proibido colar código de implementação aqui. O auditor determinístico bloqueia remoções sem sincronização e ponteiros quebrados.

---

## 1. Tokens Visuais e de Movimento

| Token / Categoria | Arquivo Fonte | Valores / Curvas Canônicas | Regra de Uso |
|---|---|---|---|
| *(Preencher na Fatia 01 / Onboarding)* | *(Preencher com caminho real entre crases, ex. tokens de cores/tipografia/easing)* | *(Valores e durações canônicas: 150ms, 260ms, 480ms)* | *(Restrições de uso para evitar valores arbitrários)* |

---

## 2. Primitivos de UI e Layouts Compartilhados

| Componente | Caminho | Variantes / Props-Chave | Quando Reutilizar |
|---|---|---|---|
| *(A preencher ao criar primitivos)* | *(Preencher com caminho real entre crases na 1ª ocorrência)* | *(Variantes e props compartilhadas)* | *(Cenários de reúso obrigatório)* |

---

## 3. Prefabs, Cenas Componíveis e Assets Modulares (Jogos / Interativos)

| Asset / Prefab / Sistema | Caminho | Componentes / Sinais / Contratos | Onde Instanciar |
|---|---|---|---|
| *(A preencher em projetos de jogos)* | *(Preencher com caminho real entre crases na 1ª ocorrência)* | *(Sinais, hitboxes, props e contratos)* | *(Cenas e contextos de instância)* |

---

## 4. Hooks, Utilitários e Módulos Puros de Domínio

| Módulo / Hook | Caminho | Responsabilidade Única | Consumidores |
|---|---|---|---|
| *(A preencher ao extrair utilitários)* | *(Preencher com caminho real entre crases na extração)* | *(Regra ou helper reutilizável)* | *(Telas, rotas ou módulos consumidores)* |
