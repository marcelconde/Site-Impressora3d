# Estado atual

Atualizado em 2026-12-31.

## O que existe

Pelo código da `main`:

- Catálogo com galeria, carrinho, frete por PAC/SEDEX ou retirada e envio pelo WhatsApp.
- Painel com produtos, categorias, configurações, usuários e convites, auditoria e calculadora de custo com ordem de serviço.
- Orçamentos com PDF, link privado, código por e-mail, aprovação, recusa ou ajuste, revisão e exclusão.
- Pedidos com etapas, pagamentos parciais, rastreio dos Correios, avisos por e-mail, indicadores e página `/acompanhar/`.

Produção conferida em 2026-12-31: as migrações `0001` a `0004` estão aplicadas, e a versão da API no ar é de 2026-09-07, segundos depois do commit `f849b8a`. Os principais arquivos do site publicado são idênticos aos da `main`.

## Últimas atualizações

- **2026-12-31:** Wrangler 4.177.0 e Playwright 1.66.1; `npm audit` sem alertas. O pacote da API ficou idêntico, então não foi preciso republicá-la.
- **2026-12-31:** migração `0004` cria `audit_logs` em bancos novos; em produção, a tabela já existia e os registros foram mantidos.
- **2026-12-31:** guia para IAs, notas em `docs/memory/`, instalação automática de dependências no Claude Code e testes de navegador sem caminho fixo do macOS. Sem mudança no comportamento do site ou da API.
- **2026-09-07:** identidade do PDF restaurada e exclusão segura de orçamentos.
- **2026-09-06:** orçamentos com aceite, painel de indicadores, acompanhamento de pedidos e e-mails com a marca.
- **2026-08-29 e 30:** cadastro e detalhes dos produtos refeitos; calculadora e ordem de serviço ampliadas.

## Validação

Em 2026-12-31, na nuvem (Linux) e no Mac, ambos com Node 22: todos os testes de servidor e de navegador passaram, e o pacote do Worker foi validado sem publicar. A instalação automática também foi testada nos dois. O Windows ainda não foi testado com a nova configuração.

## Acessos

- **Mac:** GitHub com permissão de escrita e Wrangler conectado ao Cloudflare desde 2026-12-31. É onde Marcel prefere trabalhar.
- **GitHub na nuvem:** lê o repositório e envia branches.
- **Cloudflare na nuvem:** o ambiente `site-impressora3d`, criado em 2026-12-31, libera `api.cloudflare.com`, `api.forgecon.com.br` e `forgecon.com.br` e instala as dependências. Falta o token.
