CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL,
  sender_type     VARCHAR(10) NOT NULL CHECK (sender_type IN ('user', 'client')),
  parent_id       UUID REFERENCES messages(id) ON DELETE SET NULL,
  content         TEXT NOT NULL,
  content_type    message_content_type NOT NULL DEFAULT 'text',
  attachments     JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_internal     BOOLEAN NOT NULL DEFAULT false,
  read_by         JSONB NOT NULL DEFAULT '{}'::jsonb,
  edited_at       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_messages_project ON messages(project_id, created_at DESC);
CREATE INDEX idx_messages_thread ON messages(parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX idx_messages_internal ON messages(project_id, is_internal);
