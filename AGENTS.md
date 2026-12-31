# Forgecon — guia para assistentes de IA

Fonte única de regras deste repositório para qualquer IA (Claude, Codex, Gemini, Cursor, Copilot). `CLAUDE.md` e `GEMINI.md` só importam este arquivo; mude as regras aqui.

Site e painel da Forgecon, impressão 3D: `https://forgecon.com.br`. Responda a Marcel em português, de forma direta e curta.

## Rotina obrigatória

**Antes de trabalhar**, em qualquer computador:

1. `git fetch`, `git status` e `git pull --ff-only`. Resolva divergências ou alterações locais inesperadas antes de editar.
2. Leia `docs/memory/current-state.md` e `docs/memory/pending.md`. Consulte `decisions.md`, `architecture.md` e `bugs.md` quando forem relevantes.
3. Sem `node_modules/`, rode `npm ci` (o Claude Code faz isso sozinho ao abrir a sessão).

**Ao terminar** uma tarefa que altere código, documentação ou publicação:

1. Atualize `docs/memory/` no mesmo commit.
2. Faça commit e push, na `main` ou numa branch conforme a seção Publicação. Nunca encerre com trabalho sem push: Marcel alterna entre Mac e PC Windows, e o GitHub é a única fonte de verdade.
3. Cite brevemente as pendências relevantes.

## Notas em `docs/memory/`

- `current-state.md`: estado atual, últimas atualizações e o necessário para continuar.
- `pending.md`: tarefas adiadas e o que Marcel pedir para lembrar ("depois fazemos", "me lembre"). Registre sem ele pedir; remova quando resolver.
- `decisions.md`: decisões duradouras e o motivo.
- `architecture.md`: visão do sistema. `bugs.md`: defeitos reproduzíveis em aberto.

Registre só fatos verificados e úteis no futuro. Consolide e remova o obsoleto; o histórico completo está no Git.

**O repositório é público e o GitHub Pages serve a raiz inteira.** Não grave secrets, tokens, dados de clientes, links de orçamento, falhas de segurança em aberto nem caminhos locais. Avise Marcel sobre falhas de segurança na conversa.

## Onde mexer

- Site: HTML, CSS e JavaScript nativos, sem build. Páginas em `index.html`, `produtos/`, `orcamento/`, `sobre/`, `avaliacoes/`, `proposta/` e `acompanhar/`; código comum em `js/main.js` e `css/style.css`. Os `.html` da raiz com o mesmo nome são só redirecionamentos.
- Painel: `admin/` (`admin.js` e, para orçamentos, pedidos e indicadores, `commerce.js`).
- API: `worker/`, Cloudflare Worker `forgecon-auth` configurado por `wrangler.toml`.
- Regras de negócio e publicação: [`README.md`](README.md). Leia a seção correspondente antes de alterar um fluxo.

## Invariantes

- O frontend local também chama a API de produção (`api.forgecon.com.br`). Salvar algo no painel em `localhost:3000` altera dados reais.
- Orçamentos publicados, respostas e hashes são imutáveis; correções geram uma revisão. Orçamentos aprovados não são reescritos.
- Consultas de orçamentos ativos usam a visão `active_quotes`. Ler `quotes` direto pode expor registros excluídos.
- Migrações são aditivas e numeradas em `worker/migrations/`. Não remova dados em rollback nem publique uma API que ignore `deleted_at`.
- Frete somente PAC e SEDEX (serviços 1 e 2 do Melhor Envio), filtrado no servidor e no navegador.
- Valores de orçamentos são calculados pelo servidor, em centavos.
- Ao mudar `css/style.css` ou `js/main.js`, atualize o `?v=` nas páginas que os carregam.

## Testes

```sh
npm test                      # servidor, com SQLite
npm run check:worker          # valida o pacote do Worker sem publicar
python3 -m http.server 3000   # no Windows: py -m http.server 3000
npx playwright test           # navegador, com o servidor acima ligado
```

Os testes de navegador precisam do Google Chrome instalado e simulam a API. Teste o que mudou durante o trabalho e a suíte completa uma vez no fim.

## Publicação

- Site: a `main` é publicada pelo GitHub Pages. Entrar na `main` é publicar.
- API: `npx wrangler deploy`. Se houver migração, aplique-a antes: `npx wrangler d1 migrations apply forgecon-db --remote`.
- Mudança nos dois lados: migração, depois API, depois site. Confira `https://api.forgecon.com.br/health` e a página alterada.
- **Autorização permanente de Marcel (2026-12-31):** mudança que ele pediu pode ser publicada, no site e na API, sem nova confirmação, desde que `npm test`, `npx playwright test` e `npm run check:worker` passem por completo na versão final. Depois, confira a produção e conte a ele o que foi publicado.
- Se algum teste falhar ou não puder rodar, ou se a mudança não foi pedida por ele, envie só a uma branch com pull request e avise.
- A autorização acima não vale para dados e contas: peça confirmação antes de apagar dados reais, enviar mensagens a clientes ou trocar secrets.

## Acessos

- Wrangler no Mac e no PC: `npx wrangler login`, uma vez por computador.
- Wrangler na nuvem: o token fica salvo como segredo de rede do ambiente e é acrescentado às chamadas para `api.cloudflare.com` fora da sessão. Como o Wrangler exige a variável para iniciar, use um valor fictício: `CLOUDFLARE_API_TOKEN=segredo-de-rede npx wrangler whoami`. Confira em `docs/memory/current-state.md` se o acesso já foi validado.
- Resend, Melhor Envio e Cloudinary usam secrets guardados no Worker, que não podem ser lidos de volta. `npx wrangler secret list` mostra só os nomes.
