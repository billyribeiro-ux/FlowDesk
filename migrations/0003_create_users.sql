CREATE TABLE users (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email                    VARCHAR(255) NOT NULL,
  name                     VARCHAR(100) NOT NULL,
  avatar_url               VARCHAR(2048),
  role                     user_role NOT NULL DEFAULT 'member',
  auth_provider            auth_provider NOT NULL DEFAULT 'email',
  password_hash            VARCHAR(255),
  totp_secret              VARCHAR(255),
  totp_enabled             BOOLEAN NOT NULL DEFAULT false,
  timezone                 VARCHAR(64) NOT NULL DEFAULT 'America/New_York',
  notification_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_seen_at             TIMESTAMPTZ,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(email, organization_id)
);

CREATE INDEX idx_users_org ON users(organization_id);
CREATE INDEX idx_users_email ON users(email);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
