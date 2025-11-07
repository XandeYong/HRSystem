-- ============================================
-- CREATE ADMIN USER FOR iHub Agency HR System
-- ============================================
-- This script creates a PostgreSQL user for database administrators
-- who need direct database access for maintenance and management
-- ============================================

-- Step 1: Create the admin user (change password as needed)
-- Note: Replace 'your_secure_password_here' with a strong password
CREATE USER ihub_agency_admin WITH PASSWORD 'admin';

-- Step 2: Grant connection privilege to the database
GRANT CONNECT ON DATABASE ihub_agency TO ihub_agency_admin;

-- Step 3: Grant usage and create privileges on the public schema
-- This allows the admin to create/modify tables and functions
GRANT USAGE, CREATE ON SCHEMA public TO ihub_agency_admin;

-- Step 4: Grant all privileges on all existing tables
-- Full control: SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
-- Note: Transactions (BEGIN, COMMIT, ROLLBACK) work automatically - no special permission needed
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ihub_agency_admin;

-- Step 5: Grant all privileges on all sequences
-- Full control over auto-incrementing IDs
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ihub_agency_admin;

-- Step 6: Grant all privileges on all functions
-- Can create, modify, and execute functions
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO ihub_agency_admin;

-- Step 7: Set default privileges for future objects
-- Ensures new tables/sequences/functions created later will have admin privileges
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO ihub_agency_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO ihub_agency_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON FUNCTIONS TO ihub_agency_admin;

-- Step 8: Allow admin to create databases (optional - uncomment if needed)
-- GRANT CREATEDB TO ihub_agency_admin;

-- Step 9: Allow admin to create roles/users (optional - uncomment if needed)
-- GRANT CREATEROLE TO ihub_agency_admin;

-- ============================================
-- VERIFICATION QUERIES (Run these to verify)
-- ============================================
-- Check user exists:
-- SELECT usename, usecreatedb, usesuper, usecreaterole FROM pg_user WHERE usename = 'ihub_agency_admin';

-- Check permissions on tables:
-- SELECT grantee, table_schema, table_name, privilege_type 
-- FROM information_schema.table_privileges 
-- WHERE grantee = 'ihub_agency_admin' 
-- ORDER BY table_name, privilege_type;

-- Check permissions on sequences:
-- SELECT grantee, sequence_schema, sequence_name, privilege_type 
-- FROM information_schema.sequence_privileges 
-- WHERE grantee = 'ihub_agency_admin';

-- ============================================
-- NOTES:
-- ============================================
-- 1. Transactions: All PostgreSQL users can use transactions (BEGIN, COMMIT, ROLLBACK)
--    by default - no special permissions required. The operations within transactions
--    require the table-level permissions granted above.
--
-- 2. This admin user has:
--    - Full control over all tables (SELECT, INSERT, UPDATE, DELETE, TRUNCATE, etc.)
--    - Ability to create/modify/drop tables, functions, and sequences
--    - Ability to create indexes and triggers
--    - Full control over sequences
--
-- 3. This admin user does NOT have (by default):
--    - SUPERUSER privileges (cannot bypass all access controls)
--    - CREATEDB privileges (cannot create databases - uncomment Step 8 if needed)
--    - CREATEROLE privileges (cannot create users - uncomment Step 9 if needed)
--
-- 4. If you need SUPERUSER privileges (not recommended for security):
--    ALTER USER ihub_agency_admin WITH SUPERUSER;
--
-- 5. To change the password later:
--    ALTER USER ihub_agency_admin WITH PASSWORD 'new_secure_password';
--
-- 6. To remove the user (if needed):
--    REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM ihub_agency_admin;
--    REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM ihub_agency_admin;
--    REVOKE ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public FROM ihub_agency_admin;
--    REVOKE ALL PRIVILEGES ON DATABASE ihub_agency FROM ihub_agency_admin;
--    DROP USER ihub_agency_admin;

