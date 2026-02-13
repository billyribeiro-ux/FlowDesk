CREATE TABLE contracts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id       UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  project_id      UUID REFERENCES projects(id) ON DELETE SET NULL,
  proposal_id     UUID REFERENCES proposals(id) ON DELETE SET NULL,
  title           VARCHAR(200) NOT NULL,
  content         TEXT NOT NULL,
  variables       JSONB NOT NULL DEFAULT '{}'::jsonb,
  status          contract_status NOT NULL DEFAULT 'draft',
  sent_at         TIMESTAMPTZ,
  signed_at       TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE signatures (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id     UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  signer_email    VARCHAR(255) NOT NULL,
  signer_name     VARCHAR(100) NOT NULL,
  signer_role     signer_role NOT NULL DEFAULT 'client',
  signature_data  TEXT NOT NULL,
  signature_type  signature_type NOT NULL,
  ip_address      INET NOT NULL,
  user_agent      TEXT NOT NULL,
  signed_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  certificate_hash VARCHAR(64) NOT NULL
);

CREATE INDEX idx_contracts_org ON contracts(organization_id);
CREATE INDEX idx_contracts_client ON contracts(client_id);
CREATE INDEX idx_signatures_contract ON signatures(contract_id);

CREATE TRIGGER trg_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
