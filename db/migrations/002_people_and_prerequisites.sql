-- PLAN-S-01.md: several people responsible, and prerequisites.
-- It only adds, so the version running before it keeps working.

-- Empty on rows saved before this: they are read from assignee_id, which now
-- holds the first of the list. The members are the six of db/seed.sql.
ALTER TABLE tasks ADD COLUMN assignee_ids text[]
  CONSTRAINT tasks_assignees_known CHECK (
    cardinality(assignee_ids) BETWEEN 1 AND 6
    AND assignee_ids <@ ARRAY['kyle', 'yhvhan', 'carlos', 'harry', 'bruce', 'mark']
  );

-- `task_id` needs `prerequisite_id` first. A link to a task in the trash stays.
CREATE TABLE task_prerequisites (
  task_id uuid NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  prerequisite_id uuid NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  PRIMARY KEY (task_id, prerequisite_id),
  CONSTRAINT task_prerequisites_not_itself CHECK (task_id <> prerequisite_id)
);

CREATE INDEX task_prerequisites_needed ON task_prerequisites (prerequisite_id);
