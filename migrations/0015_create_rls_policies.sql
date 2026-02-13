-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Organization isolation policy (applied via SET LOCAL in each request)
-- Backend sets: SET LOCAL app.current_org_id = '{org_id}';
-- Backend sets: SET LOCAL app.current_user_id = '{user_id}';

CREATE POLICY org_isolation_organizations ON organizations
  USING (id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_users ON users
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_clients ON clients
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_projects ON projects
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_tasks ON tasks
  USING (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_setting('app.current_org_id', true)::uuid
  ));

CREATE POLICY org_isolation_time_entries ON time_entries
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_proposals ON proposals
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_contracts ON contracts
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_invoices ON invoices
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_messages ON messages
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_files ON files
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_meeting_types ON meeting_types
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_bookings ON bookings
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_automation_rules ON automation_rules
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_audit_log ON audit_log
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY user_isolation_notifications ON notifications
  USING (user_id = current_setting('app.current_user_id', true)::uuid);
