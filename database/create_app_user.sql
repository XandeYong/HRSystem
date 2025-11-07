-- ============================================
-- CREATE APPLICATION USER FOR iHub Agency HR System
-- ============================================
-- This script creates a dedicated PostgreSQL user for the web application
-- with only the necessary permissions (principle of least privilege)
-- ============================================

-- Step 1: Create the user (change password as needed)
-- Note: Replace 'your_secure_password_here' with a strong password
CREATE USER ihub_agency_app WITH PASSWORD 'app';

-- Step 2: Grant connection privilege to the database
GRANT CONNECT ON DATABASE ihub_agency TO ihub_agency_app;

-- Step 3: Grant usage on the public schema
-- This allows the user to access tables and functions in the public schema
GRANT USAGE ON SCHEMA public TO ihub_agency_app;

-- Step 4: Grant permissions on all existing tables
-- SELECT: Read data
-- INSERT: Create new records
-- UPDATE: Modify existing records
-- DELETE: Remove records (if needed)
-- Note: Transactions (BEGIN, COMMIT, ROLLBACK) work automatically - no special permission needed
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ihub_agency_app;

-- Step 5: Grant permissions on all sequences
-- This is needed for SERIAL columns (auto-incrementing IDs)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ihub_agency_app;

-- Step 6: Grant execute permission on functions
-- This is needed for trigger functions (e.g., update_updated_at_column)
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO ihub_agency_app;

-- Step 7: Set default privileges for future tables
-- This ensures new tables created later will automatically have permissions
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ihub_agency_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO ihub_agency_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO ihub_agency_app;

-- Step 8: Grant CREATE privilege on public schema for session table
-- This is needed for connect-pg-simple to create and manage the session table
-- This is safe because the user can only create tables, not modify existing ones
GRANT CREATE ON SCHEMA public TO ihub_agency_app;

-- Step 9: Grant permissions on session table (if it already exists)
-- If the session table doesn't exist yet, connect-pg-simple will create it automatically
-- This grants permissions for when the table is created
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.session TO ihub_agency_app;

-- Step 10: Grant permissions on the session table sequence (if it exists)
-- This is needed for the session table's auto-incrementing sid
GRANT USAGE, SELECT ON SEQUENCE public.session_sid_seq TO ihub_agency_app;

-- ============================================
-- ALTERNATIVE: Create session table manually (Optional)
-- ============================================
-- If you prefer not to grant CREATE privilege, you can create the table manually
-- by running this as a superuser or admin user before running this script:
--
-- CREATE TABLE IF NOT EXISTS "session" (
--   "sid" varchar NOT NULL COLLATE "default",
--   "sess" json NOT NULL,
--   "expire" timestamp(6) NOT NULL
-- )
-- WITH (OIDS=FALSE);
--
-- ALTER TABLE "session" ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE;
--
-- CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
--
-- Then remove Step 8 from this script and keep Steps 9-10 for permissions only.
-- ============================================

-- ============================================
-- VERIFICATION QUERIES (Run these to verify)
-- ============================================
-- Check user exists:
-- SELECT usename FROM pg_user WHERE usename = 'ihub_agency_app';

-- Check permissions on tables:
-- SELECT grantee, table_schema, table_name, privilege_type 
-- FROM information_schema.table_privileges 
-- WHERE grantee = 'ihub_agency_app' 
-- ORDER BY table_name, privilege_type;

-- Check permissions on sequences:
-- SELECT grantee, sequence_schema, sequence_name, privilege_type 
-- FROM information_schema.sequence_privileges 
-- WHERE grantee = 'ihub_agency_app';

-- ============================================
-- NOTES:
-- ============================================
-- 1. Transactions: All PostgreSQL users can use transactions (BEGIN, COMMIT, ROLLBACK)
--    by default - no special permissions required. The operations within transactions
--    (SELECT, INSERT, UPDATE, DELETE) require the table-level permissions granted above.
--
-- 2. The user does NOT have:
--    - DROP privileges (cannot delete tables)
--    - ALTER privileges (cannot modify table structure)
--    - SUPERUSER privileges
--    - CREATEDB privileges (cannot create databases)
--
--    NOTE: CREATE privilege is granted in Step 8 for session table creation
--
-- 3. If you need to revoke DELETE permission (read-only access):
--    REVOKE DELETE ON ALL TABLES IN SCHEMA public FROM ihub_agency_app;
--    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE DELETE ON TABLES FROM ihub_agency_app;
--
-- 4. To change the password later:
--    ALTER USER ihub_agency_app WITH PASSWORD 'new_secure_password';
--
-- 5. To remove the user (if needed):
--    REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM ihub_agency_app;
--    REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM ihub_agency_app;
--    REVOKE ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public FROM ihub_agency_app;
--    DROP USER ihub_agency_app;

