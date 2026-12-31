# Pendências

Remova o item quando resolvido. Registre aqui o que Marcel pedir para lembrar ou deixar para depois.

- **Acesso da nuvem ao Cloudflare (só se a nuvem voltar a ser usada; o Mac já tem acesso):** falta Marcel selecionar o ambiente `site-impressora3d` no projeto e salvar nele o token como segredo de rede. Depois, validar com `wrangler whoami`, `wrangler secret list` e `wrangler d1 migrations list forgecon-db --remote`, e registrar o resultado em `current-state.md`.
- **Correção forçada da `ws`:** o `overrides` em `package.json` existe porque o Miniflare do Wrangler 4.177.0 fixa uma versão com falhas conhecidas. Remova-o quando o Wrangler trouxer `ws` 8.23.4 ou mais nova e o `npm audit` continuar sem alertas.
