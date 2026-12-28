-- Enable RLS on every user-data table
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks FORCE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes FORCE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams FORCE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents FORCE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE dna_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dna_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE ip_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ip_entries FORCE ROW LEVEL SECURITY;
ALTER TABLE connect_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE connect_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log FORCE ROW LEVEL SECURITY;

-- Policy: each user sees only their own rows
CREATE POLICY tasks_own_rows ON tasks
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY notes_own_rows ON notes
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY exams_own_rows ON exams
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY documents_own_rows ON documents
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY chat_own_rows ON chat_messages
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY dna_own_rows ON dna_profiles
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY ip_own_rows ON ip_entries
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY connect_own_rows ON connect_profiles
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);

CREATE POLICY audit_own_rows ON audit_log
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::integer);