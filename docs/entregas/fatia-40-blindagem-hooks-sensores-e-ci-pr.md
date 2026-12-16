# Entrega: Fatia 40 — Blindagem de Hooks, Sensores, CI de PRs e `copier update`

## O que mudou na prática

A governança ficou muito mais difícil de ser burlada por acidente ou por comandos criativos no terminal. Agora o bloqueio automático de leitura de arquivos de segredos funciona mesmo quando o caminho vem entre aspas, com nomes derivados (como `.env.local`) ou com outros leitores de texto no terminal, enquanto o arquivo de exemplo continua livre para consulta.

Também foram fechadas brechas importantes no controle de qualidade: pastas vazias de planejamento não liberam mais alterações de banco ou pacotes sem especificação real, a revisão automática em Pull Requests no GitHub agora confere os commits verdadeiros da branch em vez do commit automático de mesclagem, e ao atualizar a governança em projetos existentes, as integrações configuradas pelo usuário em `.mcp.json` passam a ser preservadas automaticamente. Por fim, o protocolo agora salva um resumo de continuidade automático antes de compactar conversas longas.

## Onde encontrar e como usar

- As travas de segurança do agente entram em ação automaticamente ao usar o terminal, editar arquivos ou compactar a sessão, sem precisar acionar nenhum comando extra.
- As validações extras de código, testes e Pull Requests rodam automaticamente ao preparar um commit e na esteira do GitHub.
- Ao atualizar projetos consumidores com `uvx copier update`, suas configurações pessoais de `.mcp.json` e do planejamento do projeto são mantidas intactas.

## Como testar na prática

1. Abra o terminal na raiz do repositório e execute `npm test` para confirmar que todos os 245 testes automatizados passam sem falhas.
2. Execute `node template/scripts/verificar-governanca.mjs --ci` para validar o último commit com todas as travas ativas.
3. Se quiser conferir a proteção de segredos na prática, tente solicitar a leitura de um arquivo `.env` no terminal e observe o bloqueio imediato recomendando consultar o arquivo `.env.example`.
