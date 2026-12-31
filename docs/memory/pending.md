# Pendências

Remova o item quando resolvido. Registre aqui o que Marcel pedir para lembrar ou deixar para depois.

- **Acesso da nuvem ao Cloudflare (só se a nuvem voltar a ser usada; o Mac já tem acesso):** falta Marcel selecionar o ambiente `site-impressora3d` no projeto e salvar nele o token como segredo de rede. Depois, validar com `wrangler whoami`, `wrangler secret list` e `wrangler d1 migrations list forgecon-db --remote`, e registrar o resultado em `current-state.md`.
- **Tabela `audit_logs` fora das migrações:** criar a migração; a estrutura está em `bugs.md`.
- **Dependências de desenvolvimento:** `npm audit` apontou 6 alertas em 2026-12-31, nenhum nas dependências de produção. Atualizar o Wrangler e repetir os testes.
