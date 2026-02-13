CREATE TABLE tasks (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id               UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  parent_task_id           UUID REFERENCES tasks(id) ON DELETE CASCADE,
  assigned_to              UUID REFERENCES users(id) ON DELETE SET NULL,
  title                    VARCHAR(300) NOT NULL,
  description              TEXT,
  status                   task_status NOT NULL DEFAULT 'todo',
  priority                 task_priority NOT NULL DEFAULT 'none',
  position                 INTEGER NOT NULL DEFAULT 0,
  due_date                 DATE,
  estimated_hours          NUMERIC(8,2),
  is_milestone             BOOLEAN NOT NULL DEFAULT false,
  milestone_invoice_trigger BOOLEAN NOT NULL DEFAULT false,
  depends_on               UUID[] NOT NULL DEFAULT '{}',
  tags                     TEXT[] NOT NULL DEFAULT '{}',
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at             TIMESTAMPTZ
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX idx_tasks_status ON tasks(project_id, status);
CREATE INDEX idx_tasks_position ON tasks(project_id, status, position);

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
