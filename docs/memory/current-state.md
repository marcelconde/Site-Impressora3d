# Estado atual

Atualizado em 2026-12-31.

## O que existe

Pelo código da `main`:

- Catálogo com galeria, carrinho, frete por PAC/SEDEX ou retirada e envio pelo WhatsApp.
- Painel com produtos, categorias, configurações, usuários e convites, auditoria e calculadora de custo com ordem de serviço.
- Orçamentos com PDF, link privado, código por e-mail, aprovação, recusa ou ajuste, revisão e exclusão.
- Pedidos com etapas, pagamentos parciais, rastreio dos Correios, avisos por e-mail, indicadores e página `/acompanhar/`.

O que está publicado no Cloudflare ainda não foi conferido; veja `pending.md`.

## Últimas atualizações

- **2026-12-31:** guia para IAs, notas em `docs/memory/`, instalação automática de dependências no Claude Code e testes de navegador sem caminho fixo do macOS. Sem mudança no comportamento do site ou da API.
- **2026-09-07:** identidade do PDF restaurada e exclusão segura de orçamentos.
- **2026-09-06:** orçamentos com aceite, painel de indicadores, acompanhamento de pedidos e e-mails com a marca.
- **2026-08-29 e 30:** cadastro e detalhes dos produtos refeitos; calculadora e ordem de serviço ampliadas.

## Validação

Em 2026-12-31, na nuvem com Node 22: 30 testes de servidor e 14 de navegador passaram, e o pacote do Worker foi validado sem publicar. Mac e Windows ainda não foram testados com a nova configuração.

## Acessos

- **GitHub:** a nuvem lê o repositório e envia branches.
- **Cloudflare na nuvem:** o ambiente `site-impressora3d`, criado em 2026-12-31, libera `api.cloudflare.com`, `api.forgecon.com.br` e `forgecon.com.br` e instala as dependências. Falta o token.
