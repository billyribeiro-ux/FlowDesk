CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id       UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name            VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  status          project_status NOT NULL DEFAULT 'draft',
  project_type    project_type NOT NULL DEFAULT 'fixed',
  budget_amount   NUMERIC(12,2),
  budget_hours    NUMERIC(8,2),
  start_date      DATE,
  due_date        DATE,
  completed_at    TIMESTAMPTZ,
  template_id     UUID REFERENCES projects(id),
  settings        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_org ON projects(organization_id);
CREATE INDEX idx_projects_client ON projects(client_id);
CREATE INDEX idx_projects_status ON projects(organization_id, status);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
