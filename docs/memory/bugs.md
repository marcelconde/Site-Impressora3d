# Defeitos em aberto

Remova ao corrigir.

- **`audit_logs` não é criada por `worker/schema.sql` nem pelas migrações**, mas a API grava e lê essa tabela. Num banco novo ou local, a gravação falha sem aviso ao usuário e a consulta da auditoria retorna erro 500. Em produção a tabela existe e funciona. A migração deve usar `IF NOT EXISTS` e repetir a estrutura de lá, conferida em 2026-12-31:

  ```sql
  CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, user_email TEXT, user_name TEXT,
    action TEXT NOT NULL, entity TEXT NOT NULL, entity_id TEXT,
    details TEXT, ip_address TEXT, user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX idx_audit_logs_action ON audit_logs(action);
  CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
  CREATE INDEX idx_audit_logs_user_email ON audit_logs(user_email);
  ```
