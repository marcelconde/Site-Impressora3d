-- Logical deletion keeps immutable documents, receipts, payments and revision
-- links intact. Operational reads use this view, including public access.
ALTER TABLE quotes ADD COLUMN deleted_at INTEGER;
ALTER TABLE quotes ADD COLUMN deleted_by INTEGER;
CREATE VIEW active_quotes AS SELECT * FROM quotes WHERE deleted_at IS NULL;

-- A payment changes the deletion confirmation version too. A concurrent payment
-- must not disappear from metrics using an outdated confirmation screen.
CREATE TRIGGER payment_quote_version AFTER INSERT ON quote_payments
BEGIN
  UPDATE quotes SET version=version+1 WHERE id=NEW.quote_id;
END;
