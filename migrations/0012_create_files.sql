CREATE TABLE files (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id      UUID REFERENCES projects(id) ON DELETE SET NULL,
  uploaded_by     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  original_name   VARCHAR(255) NOT NULL,
  mime_type       VARCHAR(127) NOT NULL,
  size_bytes      BIGINT NOT NULL,
  storage_key     VARCHAR(500) NOT NULL,
  version         INTEGER NOT NULL DEFAULT 1,
  parent_file_id  UUID REFERENCES files(id) ON DELETE SET NULL,
  is_deliverable  BOOLEAN NOT NULL DEFAULT false,
  is_watermarked  BOOLEAN NOT NULL DEFAULT false,
  download_count  INTEGER NOT NULL DEFAULT 0,
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_files_org ON files(organization_id);
CREATE INDEX idx_files_project ON files(project_id);
CREATE INDEX idx_files_storage ON files(storage_key);
