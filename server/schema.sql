CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('client', 'witness', 'lawyer', 'admin')),
  bio TEXT,
  district TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  tracking_id TEXT NOT NULL UNIQUE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  incident_type TEXT NOT NULL,
  incident_date DATE NOT NULL,
  district TEXT NOT NULL,
  description TEXT NOT NULL,
  urgency_answer TEXT NOT NULL,
  priority TEXT NOT NULL,
  consent BOOLEAN NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS incident_contacts (
  incident_id TEXT PRIMARY KEY REFERENCES incidents(id) ON DELETE CASCADE,
  contact_phone TEXT
);

CREATE INDEX IF NOT EXISTS idx_incidents_user_id ON incidents(user_id);
CREATE INDEX IF NOT EXISTS idx_incidents_tracking_id ON incidents(tracking_id);

CREATE TABLE IF NOT EXISTS lawyers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  practice_areas TEXT[] NOT NULL DEFAULT '{}',
  district TEXT,
  years_experience INTEGER,
  languages TEXT,
  short_bio TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lawyers_user_id ON lawyers(user_id);

ALTER TABLE lawyers ALTER COLUMN user_id DROP NOT NULL;

CREATE TABLE IF NOT EXISTS case_summaries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  parties TEXT NOT NULL,
  incident_date DATE,
  facts TEXT NOT NULL,
  desired_outcome TEXT,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_case_summaries_user_id ON case_summaries(user_id);

CREATE TABLE IF NOT EXISTS consultation_requests (
  id TEXT PRIMARY KEY,
  lawyer_id TEXT NOT NULL REFERENCES lawyers(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  contact_phone TEXT,
  case_summary_id TEXT REFERENCES case_summaries(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultation_requests_lawyer_id ON consultation_requests(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_consultation_requests_user_id ON consultation_requests(user_id);

CREATE TABLE IF NOT EXISTS consultation_messages (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES consultation_requests(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultation_messages_request_id ON consultation_messages(request_id);

INSERT INTO lawyers (id, user_id, full_name, practice_areas, district, years_experience, languages, short_bio, is_verified, is_sample)
VALUES
  ('sample-lawyer-1', NULL, 'Adv. Nusrat Rahman', ARRAY['Domestic violence and dowry-related violence', 'Family law'], 'Dhaka', 8, 'Bangla, English', 'Sample profile for directory demonstration. Special focus on family safety and legal support.', FALSE, TRUE),
  ('sample-lawyer-2', NULL, 'Adv. Farzana Akter', ARRAY['Child custody', 'Divorce and maintenance'], 'Chattogram', 6, 'Bangla, English', 'Sample profile for directory demonstration. Supports clients with family and custody matters.', FALSE, TRUE),
  ('sample-lawyer-3', NULL, 'Adv. Samira Hossain', ARRAY['Sexual harassment', 'Gender-based discrimination'], 'Sylhet', 10, 'Bangla, English', 'Sample profile for directory demonstration. Focused on workplace and rights-based cases.', FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE incidents ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE lawyers ADD COLUMN IF NOT EXISTS verified_by TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE lawyers ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS incident_notes (
  id TEXT PRIMARY KEY,
  incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  reviewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incident_notes_incident_id ON incident_notes(incident_id);

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log(entity_type, entity_id);

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  authority_name TEXT NOT NULL,
  referral_date DATE NOT NULL,
  reference_details TEXT,
  follow_up TEXT,
  outcome TEXT,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_referrals_incident_id ON referrals(incident_id);

CREATE TABLE IF NOT EXISTS legal_resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  topic TEXT NOT NULL,
  source_date DATE,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'retired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_legal_resources_status ON legal_resources(status);

ALTER TABLE legal_resources ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE legal_resources ADD COLUMN IF NOT EXISTS law_name TEXT;
ALTER TABLE legal_resources ADD COLUMN IF NOT EXISTS section TEXT;
ALTER TABLE legal_resources ADD COLUMN IF NOT EXISTS text_bn TEXT;
ALTER TABLE legal_resources ADD COLUMN IF NOT EXISTS text_en TEXT;

CREATE TABLE IF NOT EXISTS community_posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON community_posts(created_at DESC);

CREATE TABLE IF NOT EXISTS community_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_comments_post_id ON community_comments(post_id, created_at);

CREATE TABLE IF NOT EXISTS community_post_flags (
  post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS community_comment_flags (
  comment_id TEXT NOT NULL REFERENCES community_comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (comment_id, user_id)
);

-- Google sign-in
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub);
