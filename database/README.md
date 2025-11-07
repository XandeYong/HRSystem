# HR System Database Schema

PostgreSQL database schema for the iHub Agency HR System.

## Database Setup

### Prerequisites
- PostgreSQL 12 or higher
- psql command-line tool or pgAdmin

### Installation

1. **Create the database:**
```bash
createdb ihub_agency
```

2. **Run the schema:**
```bash
psql -d ihub_agency -f schema.sql
```

Or using psql interactively:
```bash
psql -d ihub_agency
\i schema.sql
```

3. **Create application user (recommended for production):**
```bash
# First, edit create_app_user.sql and change the password
psql -U postgres -d ihub_agency -f create_app_user.sql
```

4. **Create admin user (for database administrators):**
```bash
# First, edit create_admin_user.sql and change the password
psql -U postgres -d ihub_agency -f create_admin_user.sql
```

**Important:** Change the passwords in both SQL files before running them!

### User Accounts Created:

- **`ihub_agency_app`**: Application user with limited privileges (SELECT, INSERT, UPDATE, DELETE only)
  - Use this for your web application connection
  - Cannot create/drop tables or modify schema

- **`ihub_agency_admin`**: Admin user with full database privileges
  - Use this for direct database administration
  - Can create/modify/drop tables, functions, and sequences
  - Cannot create databases or users (unless explicitly granted)

## Schema Overview

### Tables

1. **company_settings** - Company information and default working hours
2. **department** - Department information with optional custom work hours
3. **account** - User accounts (admin/employee login credentials)
4. **account_detail** - Personal information for employees
5. **employment** - Employment details and job information
6. **emergency_contact** - Emergency contact information for employees
7. **salary** - Salary and benefits information (supports salary history)
8. **payment_info** - Payment and banking information for employees
9. **attendance** - Daily attendance records
10. **leave** - Leave types/policies by employee level
11. **leave_request** - Employee leave requests
12. **leave_balance** - Tracks leave balance for each employee by leave type and year
13. **audit_log** - Audit trail for all system changes

## Table Relationships

```
company_settings (1) ──┐
              │
department (1) ──┐
                 │
account (1) ─────┼─── (1) account_detail
                 │
                 ├─── (1) employment ── (1) department
                 │
                 ├─── (*) emergency_contact
                 │
                 ├─── (*) salary
                 │
                 ├─── (*) payment_info
                 │
                 ├─── (*) attendance
                 │
                 ├─── (*) leave_request ── (1) leave
                 │
                 ├─── (*) leave_balance ── (1) leave
                 │
                 └─── (*) audit_log
```

## Key Features

- **UUID Extension**: Enabled for future UUID support
- **Automatic Timestamps**: `created_at` and `updated_at` fields with auto-update triggers
- **Data Integrity**: Foreign keys, check constraints, and unique constraints
- **Performance**: Indexes on frequently queried columns
- **Seed Data**: Default company record and leave types for all levels

## Default Data

The schema includes seed data for:
- Default company record (iHub Agency)
- Leave types for Manager, Senior, and Junior levels

## Notes

- All timestamps use `TIMESTAMP WITH TIME ZONE` for proper timezone handling
- Employee levels are constrained to: Junior, Senior, Manager
- Leave request statuses: Pending, Approved, Rejected, Cancelled
- Attendance statuses: Present, Late, Absent, On Leave, Half-day

## Example Queries

### Get all employees with their departments
```sql
SELECT 
    a.email,
    ad.full_name,
    e.level,
    e.position,
    d.name as department_name
FROM account a
JOIN account_detail ad ON a.id = ad.account_id
JOIN employment e ON a.id = e.account_id
LEFT JOIN department d ON e.department_id = d.id
WHERE a.role = 'employee';
```

### Get attendance records for a date range
```sql
SELECT 
    ad.full_name,
    att.date,
    att.clock_in,
    att.clock_out,
    att.status
FROM attendance att
JOIN account_detail ad ON att.account_id = ad.account_id
WHERE att.date BETWEEN '2025-11-01' AND '2025-11-30'
ORDER BY att.date DESC;
```

### Get employee with all details (personal, employment, salary, payment)
```sql
SELECT 
    a.email,
    ad.full_name,
    ad.phone,
    e.position,
    e.level,
    d.name as department_name,
    s.base_salary,
    s.currency,
    pi.bank_name,
    pi.bank_account_number
FROM account a
JOIN account_detail ad ON a.id = ad.account_id
JOIN employment e ON a.id = e.account_id
LEFT JOIN department d ON e.department_id = d.id
LEFT JOIN salary s ON a.id = s.account_id AND s.end_date IS NULL
LEFT JOIN payment_info pi ON a.id = pi.account_id AND pi.is_primary = TRUE
WHERE a.id = 1;
```

### Get current salary for all employees
```sql
SELECT 
    ad.full_name,
    s.base_salary,
    s.currency,
    s.transport_allowance,
    s.meal_allowance,
    s.housing_allowance,
    s.effective_date
FROM salary s
JOIN account_detail ad ON s.account_id = ad.account_id
WHERE s.end_date IS NULL
ORDER BY ad.full_name;
```

### Get pending leave requests
```sql
SELECT 
    ad.full_name,
    l.type as leave_type,
    lr.start_date,
    lr.end_date,
    lr.total_days,
    lr.reason,
    lr.status
FROM leave_request lr
JOIN account_detail ad ON lr.account_id = ad.account_id
JOIN leave l ON lr.leave_id = l.id
WHERE lr.status = 'Pending'
ORDER BY lr.start_date;
```

### Get leave balance for an employee
```sql
SELECT 
    ad.full_name,
    l.type as leave_type,
    lb.total_days,
    lb.used_days,
    lb.remaining_days,
    lb.year
FROM leave_balance lb
JOIN account_detail ad ON lb.account_id = ad.account_id
JOIN leave l ON lb.leave_id = l.id
WHERE lb.account_id = 1 AND lb.year = 2025
ORDER BY l.type;
```

## Maintenance

### Backup
```bash
pg_dump -d ihub_agency > backup_$(date +%Y%m%d).sql
```

### Restore
```bash
psql -d ihub_agency < backup_YYYYMMDD.sql
```

