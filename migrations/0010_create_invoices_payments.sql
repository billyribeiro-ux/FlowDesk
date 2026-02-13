CREATE TABLE invoices (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id           UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  project_id          UUID REFERENCES projects(id) ON DELETE SET NULL,
  invoice_number      VARCHAR(50) NOT NULL,
  status              invoice_status NOT NULL DEFAULT 'draft',
  issue_date          DATE NOT NULL,
  due_date            DATE NOT NULL,
  currency            VARCHAR(3) NOT NULL DEFAULT 'USD',
  subtotal            NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount          NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount     NUMERIC(12,2) NOT NULL DEFAULT 0,
  total               NUMERIC(12,2) NOT NULL DEFAULT 0,
  amount_paid         NUMERIC(12,2) NOT NULL DEFAULT 0,
  notes               TEXT,
  terms               TEXT,
  is_recurring        BOOLEAN NOT NULL DEFAULT false,
  recurring_schedule  JSONB,
  stripe_invoice_id   VARCHAR(255),
  sent_at             TIMESTAMPTZ,
  viewed_at           TIMESTAMPTZ,
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(organization_id, invoice_number)
);

CREATE TABLE invoice_line_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id       UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description      TEXT NOT NULL,
  quantity         NUMERIC(10,4) NOT NULL,
  unit_price       NUMERIC(12,2) NOT NULL,
  tax_rate         NUMERIC(5,2) NOT NULL DEFAULT 0,
  discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  amount           NUMERIC(12,2) NOT NULL,
  position         INTEGER NOT NULL DEFAULT 0,
  time_entry_ids   UUID[] NOT NULL DEFAULT '{}'
);

CREATE TABLE payments (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id               UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount                   NUMERIC(12,2) NOT NULL,
  currency                 VARCHAR(3) NOT NULL DEFAULT 'USD',
  method                   payment_method NOT NULL DEFAULT 'card',
  stripe_payment_intent_id VARCHAR(255),
  status                   payment_status NOT NULL DEFAULT 'pending',
  paid_at                  TIMESTAMPTZ,
  metadata                 JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_invoices_org ON invoices(organization_id);
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(organization_id, status);
CREATE INDEX idx_invoices_recurring ON invoices(is_recurring) WHERE is_recurring = true;
CREATE INDEX idx_line_items_invoice ON invoice_line_items(invoice_id);
CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_payments_stripe ON payments(stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;

CREATE TRIGGER trg_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
