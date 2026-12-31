# Arquitetura

- **Site e painel:** arquivos estáticos na raiz, GitHub Pages, domínio em `CNAME`. `.nojekyll` publica todos os arquivos como estão. `sw.js` é o service worker do PWA e busca sempre da rede, sem cache.
- **API:** Worker `forgecon-auth` em `https://api.forgecon.com.br`. `worker/index.js` cuida de login, convites, usuários, configurações, produtos, frete, Cloudinary e auditoria. As rotas `/categories`, `/quotes`, `/dashboard` e `/orders` passam antes por `worker/commercial.js`; o acompanhamento fica em `orders.js`.
- **Documentos e e-mails:** `quote-pdf.js` (pdf-lib), `quote-emails.js` (layout) e `email.js` (envio pelo Resend).
- **Banco:** D1 `forgecon-db`, binding `DB`. Base em `worker/schema.sql`; orçamentos, pedidos, exclusão e auditoria nas migrações `0001` a `0004`.
- **Agendamento:** a cada 10 minutos o Worker reenvia e-mails pendentes (`quote_mail` e `order_mail`).
- **Papéis:** `admin` e `editor`. Só `admin` exclui orçamentos e gerencia usuários e configurações.
- **Secrets do Worker:** `RESEND_API_KEY`, `MELHOR_ENVIO_TOKEN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. `ORIGIN_CEP` é variável em `wrangler.toml`.
- **Imagens:** o painel envia direto do navegador ao Cloudinary, pasta `Produtos/`; a listagem passa pela API.
- **Outro serviço no navegador:** ViaCEP, em `js/main.js`.
