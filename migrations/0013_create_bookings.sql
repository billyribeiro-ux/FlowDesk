CREATE TABLE meeting_types (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id   UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name              VARCHAR(100) NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  duration_minutes  INTEGER NOT NULL,
  buffer_minutes    INTEGER NOT NULL DEFAULT 0,
  price             NUMERIC(10,2) NOT NULL DEFAULT 0,
  color             VARCHAR(7) NOT NULL DEFAULT '#6366f1',
  is_active         BOOLEAN NOT NULL DEFAULT true,
  availability_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  intake_questions  JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  meeting_type_id UUID NOT NULL REFERENCES meeting_types(id) ON DELETE CASCADE,
  client_id       UUID REFERENCES clients(id) ON DELETE SET NULL,
  assigned_to     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  guest_name      VARCHAR(100) NOT NULL,
  guest_email     VARCHAR(255) NOT NULL,
  starts_at       TIMESTAMPTZ NOT NULL,
  ends_at         TIMESTAMPTZ NOT NULL,
  timezone        VARCHAR(64) NOT NULL,
  status          booking_status NOT NULL DEFAULT 'confirmed',
  meeting_url     VARCHAR(2048),
  notes           TEXT,
  payment_amount  NUMERIC(10,2),
  payment_status  booking_payment_status NOT NULL DEFAULT 'free',
  intake_responses JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_meeting_types_org ON meeting_types(organization_id);
CREATE INDEX idx_bookings_org ON bookings(organization_id);
CREATE INDEX idx_bookings_assigned ON bookings(assigned_to, starts_at);
CREATE INDEX idx_bookings_time ON bookings(starts_at, ends_at);

CREATE TRIGGER trg_meeting_types_updated_at
  BEFORE UPDATE ON meeting_types
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
