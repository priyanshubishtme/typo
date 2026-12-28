-- Run once as the project owner on a direct connection. Set the runtime
-- role password separately using a secure prompt before starting the web app.
BEGIN;
CREATE SCHEMA IF NOT EXISTS typo;
CREATE TABLE IF NOT EXISTS typo.accounts (
  name text PRIMARY KEY,
  salt bytea NOT NULL,
  verifier bytea NOT NULL,
  revision bigint NOT NULL CHECK (revision > 0),
  envelope text NOT NULL
);
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'typo_app') THEN
    CREATE ROLE typo_app LOGIN;
  END IF;
END $$;
REVOKE ALL ON SCHEMA typo FROM PUBLIC;
GRANT USAGE ON SCHEMA typo TO typo_app;
GRANT SELECT, INSERT, UPDATE (revision,envelope) ON typo.accounts TO typo_app;
COMMIT;
