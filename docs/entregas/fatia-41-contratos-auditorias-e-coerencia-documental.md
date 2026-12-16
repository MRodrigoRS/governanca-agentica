# Entrega: Fatia 41 — Contratos de Auditorias e Coerência Documental

## O que mudou na prática

Agora todas as quatro auditorias do protocolo (visual de telas, produto, segurança e experiência/analytics) salvam seus resumos executivos em disco no mesmo padrão, garantindo que o planejador pós-auditoria consiga ler e juntar tudo sem perder nenhum achado. A auditoria de experiência e analytics também passou a congelar alterações de código durante a análise, assim como as demais auditorias.

Além disso, o guia de referência humana ficou completo, listando também os arquivos de infraestrutura, automação e os scripts centrais que acompanham o projeto, e novos testes automáticos passaram a vigiar para que atalhos de comando, links internos de referências e contagens de skills ou decisões nunca mais fiquem desatualizados entre si.

## Onde encontrar e como usar

- Ao rodar `/auditar-seguranca`, o resumo oficial fica salvo em `docs/relatorios/auditoria-seguranca/<AAAA-MM-DD>/00-resumo-executivo.md`.
- Ao rodar `/auditar-ux`, o resumo oficial fica salvo em `docs/relatorios/auditoria-ux/<AAAA-MM-DD>/00-resumo-executivo.md`.
- Depois de qualquer auditoria, basta rodar `/planejar-auditoria` para reunir os relatórios em um plano único de correções e próximas fatias.
- Consulte `template/docs/guia-skills-e-documentos.md` sempre que quiser ver o mapa completo de comandos, documentos e scripts do protocolo.

## Como testar na prática

1. Execute `npm test` na raiz do repositório e confirme que todos os 249 testes passam sem falhas.
2. Execute `node template/scripts/verificar-governanca.mjs --ci` para validar o commit com todas as travas ativas.
