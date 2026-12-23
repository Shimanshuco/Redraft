-- Database schema for the LinkedIn content platform (PostgreSQL 15+ / Supabase).
-- Safe to run more than once: every statement checks whether the object already exists.

-- People who can sign in. With Supabase Auth the password lives in Supabase
-- and only auth_user_id is stored here.
CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id  uuid UNIQUE,
  name          text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 100),
  email         text NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash text,
  role          text NOT NULL DEFAULT 'content_manager' CHECK (role IN ('admin', 'content_manager')),
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (auth_user_id IS NOT NULL OR password_hash IS NOT NULL)
);

-- LinkedIn accounts we are allowed to publish to. Tokens are encrypted by the app.
CREATE TABLE IF NOT EXISTS destinations (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   text NOT NULL,
  type                   text NOT NULL CHECK (type IN ('member', 'organization', 'test')),
  linkedin_urn           text NOT NULL UNIQUE,
  access_token_encrypted text,
  token_expires_at       timestamptz,
  is_active              boolean NOT NULL DEFAULT true,
  connected_by           uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now(),
  CHECK (type = 'test' OR access_token_encrypted IS NOT NULL)
);

-- LinkedIn pages whose posts we follow.
CREATE TABLE IF NOT EXISTS source_pages (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 120),
  page_url          text NOT NULL UNIQUE,
  collection_method text NOT NULL DEFAULT 'manual'
                    CHECK (collection_method IN ('manual', 'linkedin_api', 'sample')),
  linkedin_urn      text,
  notes             text NOT NULL DEFAULT '',
  is_active         boolean NOT NULL DEFAULT true,
  last_collected_at timestamptz,
  created_by        uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (collection_method <> 'linkedin_api' OR linkedin_urn ~ '^urn:li:organization:[0-9]+$')
);

-- One row for every run of the collection workflow.
CREATE TABLE IF NOT EXISTS collection_history (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trigger_type    text NOT NULL CHECK (trigger_type IN ('scheduled', 'manual')),
  run_date        date NOT NULL,
  status          text NOT NULL DEFAULT 'running'
                  CHECK (status IN ('running', 'completed', 'completed_with_errors', 'failed')),
  sources_checked integer NOT NULL DEFAULT 0 CHECK (sources_checked >= 0),
  posts_collected integer NOT NULL DEFAULT 0 CHECK (posts_collected >= 0),
  duplicates      integer NOT NULL DEFAULT 0 CHECK (duplicates >= 0),
  errors          integer NOT NULL DEFAULT 0 CHECK (errors >= 0),
  details         jsonb NOT NULL DEFAULT '[]',
  started_by      uuid REFERENCES users(id) ON DELETE SET NULL,
  started_at      timestamptz NOT NULL DEFAULT now(),
  finished_at     timestamptz
);

-- The scheduled job can only run once per day, even if two servers try at the same time.
CREATE UNIQUE INDEX IF NOT EXISTS one_scheduled_run_per_day
  ON collection_history (run_date)
  WHERE trigger_type = 'scheduled' AND status <> 'failed';

-- Original posts. url_key and content_hash are what stops duplicates.
CREATE TABLE IF NOT EXISTS collected_posts (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_page_id       uuid REFERENCES source_pages(id) ON DELETE SET NULL,
  collection_run_id    uuid REFERENCES collection_history(id) ON DELETE SET NULL,
  source_url           text NOT NULL,
  url_key              text NOT NULL UNIQUE,
  author_name          text NOT NULL,
  content              text NOT NULL CHECK (length(content) BETWEEN 30 AND 10000),
  content_hash         text NOT NULL UNIQUE,
  posted_at            timestamptz,
  origin               text NOT NULL CHECK (origin IN ('manual', 'linkedin_api', 'sample')),
  permission_confirmed boolean NOT NULL DEFAULT false,
  permission_note      text NOT NULL DEFAULT '',
  submitted_by         uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at           timestamptz NOT NULL DEFAULT now(),
  CHECK (origin <> 'manual' OR permission_confirmed)
);

-- AI versions of a post. Regenerating adds a new version_no; editing raises revision.
CREATE TABLE IF NOT EXISTS ai_rewritten_posts (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collected_post_id   uuid NOT NULL REFERENCES collected_posts(id) ON DELETE RESTRICT,
  version_no          integer NOT NULL CHECK (version_no > 0),
  revision            integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  headline            text NOT NULL,
  caption             text NOT NULL,
  hashtags            text[] NOT NULL DEFAULT '{}',
  include_attribution boolean NOT NULL DEFAULT true,
  tone                text NOT NULL DEFAULT 'professional',
  category            text NOT NULL DEFAULT 'Other',
  sentiment           text NOT NULL DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  topics              text[] NOT NULL DEFAULT '{}',
  ai_model            text NOT NULL,
  status              text NOT NULL DEFAULT 'pending_review'
                      CHECK (status IN ('pending_review', 'approved', 'rejected', 'publishing',
                                        'published', 'failed', 'superseded')),
  destination_id      uuid REFERENCES destinations(id) ON DELETE SET NULL,
  scheduled_at        timestamptz,
  created_by          uuid REFERENCES users(id) ON DELETE SET NULL,
  edited_by           uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collected_post_id, version_no),
  CHECK (scheduled_at IS NULL OR status IN ('approved', 'publishing', 'published', 'failed'))
);

-- Who approved or rejected what, and the exact text they saw.
CREATE TABLE IF NOT EXISTS approval_records (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rewritten_post_id uuid NOT NULL REFERENCES ai_rewritten_posts(id) ON DELETE RESTRICT,
  revision          integer NOT NULL,
  decision          text NOT NULL CHECK (decision IN ('approved', 'rejected')),
  comment           text NOT NULL DEFAULT '',
  content_snapshot  text NOT NULL,
  reviewer_id       uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  decided_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (decision <> 'rejected' OR length(trim(comment)) > 0),
  UNIQUE (rewritten_post_id, revision)
);

-- One row for every attempt to publish.
CREATE TABLE IF NOT EXISTS publishing_logs (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rewritten_post_id uuid NOT NULL REFERENCES ai_rewritten_posts(id) ON DELETE RESTRICT,
  destination_id    uuid REFERENCES destinations(id) ON DELETE SET NULL,
  attempt_no        integer NOT NULL CHECK (attempt_no > 0),
  mode              text NOT NULL CHECK (mode IN ('live', 'test')),
  trigger_type      text NOT NULL CHECK (trigger_type IN ('manual', 'scheduled')),
  -- "unknown" means LinkedIn did not answer, so the post may or may not be live
  status            text NOT NULL DEFAULT 'started' CHECK (status IN ('started', 'success', 'failed', 'unknown')),
  linkedin_post_id  text,
  linkedin_post_url text,
  error_message     text,
  published_by      uuid REFERENCES users(id) ON DELETE SET NULL,
  started_at        timestamptz NOT NULL DEFAULT now(),
  finished_at       timestamptz,
  UNIQUE (rewritten_post_id, attempt_no),
  CHECK (status <> 'success' OR linkedin_post_id IS NOT NULL)
);

-- A post can be published successfully only once.
CREATE UNIQUE INDEX IF NOT EXISTS one_success_per_post
  ON publishing_logs (rewritten_post_id) WHERE status = 'success';

CREATE TABLE IF NOT EXISTS error_logs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  area       text NOT NULL CHECK (area IN ('auth', 'collection', 'ai', 'publishing', 'linkedin', 'server')),
  message    text NOT NULL,
  details    jsonb NOT NULL DEFAULT '{}',
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_posts_source ON collected_posts (source_page_id);
CREATE INDEX IF NOT EXISTS idx_posts_created ON collected_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rewrites_status ON ai_rewritten_posts (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_rewrites_schedule ON ai_rewritten_posts (scheduled_at) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS idx_approvals_decided ON approval_records (decided_at DESC);
CREATE INDEX IF NOT EXISTS idx_publishing_started ON publishing_logs (started_at DESC);
CREATE INDEX IF NOT EXISTS idx_errors_created ON error_logs (created_at DESC);

-- Keep updated_at correct without having to remember it in every query.
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

CREATE OR REPLACE TRIGGER users_updated BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER destinations_updated BEFORE UPDATE ON destinations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER source_pages_updated BEFORE UPDATE ON source_pages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER rewrites_updated BEFORE UPDATE ON ai_rewritten_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- The approval history is an audit trail, so nobody may change or delete it.
CREATE OR REPLACE FUNCTION block_approval_changes() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'Approval records cannot be changed or deleted';
END $$;

CREATE OR REPLACE TRIGGER approvals_are_final BEFORE UPDATE OR DELETE ON approval_records
  FOR EACH ROW EXECUTE FUNCTION block_approval_changes();

-- Supabase also exposes tables through its public REST API. Row level security with no
-- policies closes that door; our server connects as the table owner and is not affected.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE collected_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_rewritten_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE publishing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE error_logs ENABLE ROW LEVEL SECURITY;

-- A safe place to practise publishing. Nothing sent here reaches LinkedIn.
INSERT INTO destinations (name, type, linkedin_urn)
VALUES ('Test destination', 'test', 'urn:test:destination')
ON CONFLICT (linkedin_urn) DO NOTHING;
