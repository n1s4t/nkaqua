-- Retired: the old script granted public write access.
-- Run supabase/migrations/20261221_secure_store.sql instead.
DO $$ BEGIN RAISE EXCEPTION 'Use supabase/migrations/20261221_secure_store.sql; never disable RLS'; END $$;
