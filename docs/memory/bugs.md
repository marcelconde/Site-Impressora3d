# Defeitos em aberto

Remova ao corrigir.

- **`audit_logs` não é criada por `worker/schema.sql` nem pelas migrações**, mas a API grava e lê essa tabela. Num banco novo ou local, a gravação falha sem aviso ao usuário e a consulta da auditoria retorna erro 500. Antes de criar uma migração, confira a estrutura em produção com `npx wrangler d1 execute forgecon-db --remote`.
