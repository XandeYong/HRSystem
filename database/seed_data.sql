-- ============================================
-- DUMMY DATA / SEED DATA FOR iHub Agency HR System (FIXED VERSION)
-- ============================================
-- This file contains sample data for all tables
-- Uses subqueries to get account IDs by email to avoid foreign key errors
-- Run this after creating the schema
-- ============================================

-- Clear existing data (optional - use with caution!)
-- This will reset all data AND reset auto-increment IDs back to 1
-- TRUNCATE TABLE leave_balance, leave_request, attendance, payment_info, salary, emergency_contact, employment, account_detail, account, department, company_settings RESTART IDENTITY CASCADE;

-- ============================================
-- 1. COMPANY_SETTINGS
-- ============================================
UPDATE company_settings 
SET 
    name = 'iHub Agency',
    email = 'info@ihub.agency',
    address = '123 Business Street, Bangkok, Thailand 10110',
    start_time = '09:00:00',
    end_time = '18:00:00',
    late_threshold = 15,
    timezone = 'Asia/Bangkok'
WHERE id = 1;

-- ============================================
-- 2. DEPARTMENTS
-- ============================================
INSERT INTO department (name, description, custom_work_hours, timezone, start_time, end_time, late_threshold, working_days) VALUES
('Engineering', 'Software development and technical team', FALSE, 'GMT+7', NULL, NULL, NULL, 'Mon,Tue,Wed,Thu,Fri'),
('Human Resources', 'HR management and employee relations', FALSE, 'GMT+7', NULL, NULL, NULL, 'Mon,Tue,Wed,Thu,Fri'),
('Marketing', 'Marketing and brand management', FALSE, 'GMT+7', NULL, NULL, NULL, 'Mon,Tue,Wed,Thu,Fri'),
('Sales', 'Sales and business development', TRUE, 'GMT+7', '08:00:00', '17:00:00', 10, 'Mon,Tue,Wed,Thu,Fri'),
('Finance', 'Finance and accounting', FALSE, 'GMT+7', NULL, NULL, NULL, 'Mon,Tue,Wed,Thu,Fri'),
('Operations', 'Operations and logistics', TRUE, 'GMT+7', '10:00:00', '19:00:00', 20, 'Mon,Tue,Wed,Thu,Fri,Sat'),
('Design', 'UI/UX and graphic design', FALSE, 'GMT+7', NULL, NULL, NULL, 'Mon,Tue,Wed,Thu,Fri')
ON CONFLICT DO NOTHING;

-- ============================================
-- 3. ACCOUNTS (Admin and Employees)
-- ============================================
INSERT INTO account (email, password_hash, role, employee_id, status, last_login) VALUES
-- Admin account
('admin@ihub.agency', '$2b$10$Rky845HdtwFvyyx9wl6o4epq9yXdC3o1gcW3SgpM/JnpuIizb847u', 'admin', NULL, 'active', '2025-11-05 09:00:00+07'),
-- Employee accounts
('john.doe@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP001', 'active', '2025-11-05 08:45:00+07'),
('jane.smith@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP002', 'active', '2025-11-05 09:15:00+07'),
('mike.johnson@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP003', 'active', '2025-11-04 17:30:00+07'),
('sarah.williams@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP004', 'active', '2025-11-05 08:50:00+07'),
('david.brown@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP005', 'active', '2025-11-05 09:00:00+07'),
('emily.davis@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP006', 'active', '2025-11-05 09:05:00+07'),
('chris.wilson@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP007', 'active', '2025-11-05 08:55:00+07'),
('lisa.moore@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP008', 'active', '2025-11-05 09:10:00+07'),
('robert.taylor@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP009', 'active', '2025-11-05 08:48:00+07'),
('amanda.anderson@ihub.agency', '$2b$10$h3cb.aD0howp8h8emRfQ7.Do5kq5yfqStI/tQbWQjrtdXBHpWvf6C', 'employee', 'EMP010', 'active', '2025-11-05 09:02:00+07')
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- Helper: Create a function to get account_id by email
-- ============================================
-- We'll use subqueries instead of a function for portability

-- ============================================
-- 4. ACCOUNT_DETAIL (Personal Information)
-- ============================================
INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'John Doe', '+66-81-234-5678', '1990-05-15', 'Thai', 'Thailand', 'Bangkok', '123 Sukhumvit Road, Bangkok 10110' FROM account WHERE email = 'john.doe@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Jane Smith', '+66-82-345-6789', '1988-08-22', 'American', 'Thailand', 'Bangkok', '456 Silom Road, Bangkok 10500' FROM account WHERE email = 'jane.smith@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Mike Johnson', '+66-83-456-7890', '1992-03-10', 'British', 'Thailand', 'Bangkok', '789 Rama IV Road, Bangkok 10120' FROM account WHERE email = 'mike.johnson@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Sarah Williams', '+66-84-567-8901', '1991-11-30', 'Thai', 'Thailand', 'Bangkok', '321 Asoke Road, Bangkok 10110' FROM account WHERE email = 'sarah.williams@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'David Brown', '+66-85-678-9012', '1989-07-18', 'Australian', 'Thailand', 'Bangkok', '654 Thonglor Road, Bangkok 10110' FROM account WHERE email = 'david.brown@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Emily Davis', '+66-86-789-0123', '1993-02-25', 'Thai', 'Thailand', 'Bangkok', '987 Ekkamai Road, Bangkok 10110' FROM account WHERE email = 'emily.davis@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Chris Wilson', '+66-87-890-1234', '1990-09-12', 'Canadian', 'Thailand', 'Bangkok', '147 Phrom Phong Road, Bangkok 10110' FROM account WHERE email = 'chris.wilson@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Lisa Moore', '+66-88-901-2345', '1994-04-05', 'Thai', 'Thailand', 'Bangkok', '258 On Nut Road, Bangkok 10250' FROM account WHERE email = 'lisa.moore@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Robert Taylor', '+66-89-012-3456', '1987-12-20', 'American', 'Thailand', 'Bangkok', '369 Ladprao Road, Bangkok 10230' FROM account WHERE email = 'robert.taylor@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

INSERT INTO account_detail (account_id, full_name, phone, date_of_birth, nationality, country, city, address)
SELECT id, 'Amanda Anderson', '+66-90-123-4567', '1992-06-08', 'Thai', 'Thailand', 'Bangkok', '741 Ratchada Road, Bangkok 10400' FROM account WHERE email = 'amanda.anderson@ihub.agency'
ON CONFLICT (account_id) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, date_of_birth = EXCLUDED.date_of_birth, nationality = EXCLUDED.nationality, country = EXCLUDED.country, city = EXCLUDED.city, address = EXCLUDED.address;

-- ============================================
-- 5. EMPLOYMENT (Employment Details)
-- ============================================
INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 1, 'Senior Software Engineer', '2023-01-15', 'Full-time', 'On-site', 'Office', 'Senior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 1, 'Software Engineer', '2023-06-01', 'Full-time', 'Hybrid', 'Hybrid', 'Junior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 1, 'Engineering Manager', '2022-03-10', 'Full-time', 'On-site', 'Office', 'Manager', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 2, 'HR Manager', '2022-05-20', 'Full-time', 'On-site', 'Office', 'Manager', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), 3, 'Marketing Specialist', '2023-08-01', 'Full-time', 'Remote', 'Remote', 'Junior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 3, 'Senior Marketing Manager', '2021-11-15', 'Full-time', 'On-site', 'Office', 'Senior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency'), 4, 'Sales Representative', '2023-09-10', 'Full-time', 'On-site', 'Office', 'Junior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency'), 5, 'Finance Analyst', '2023-02-20', 'Full-time', 'On-site', 'Office', 'Junior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency'), 6, 'Operations Coordinator', '2023-04-05', 'Full-time', 'On-site', 'Office', 'Junior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

INSERT INTO employment (account_id, department_id, position, join_date, employment_type, work_location, work_type, level, status)
SELECT (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency'), 7, 'UI/UX Designer', '2023-07-12', 'Full-time', 'Hybrid', 'Hybrid', 'Junior', 'Active'
ON CONFLICT (account_id) DO UPDATE SET department_id = EXCLUDED.department_id, position = EXCLUDED.position, join_date = EXCLUDED.join_date, employment_type = EXCLUDED.employment_type, work_location = EXCLUDED.work_location, work_type = EXCLUDED.work_type, level = EXCLUDED.level, status = EXCLUDED.status;

-- ============================================
-- 6. EMERGENCY_CONTACT
-- ============================================
INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 'Mary Doe', 'Spouse', '+66-81-999-8888', 'mary.doe@email.com', '123 Sukhumvit Road, Bangkok 10110', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 'Robert Smith', 'Father', '+66-82-888-7777', 'robert.smith@email.com', '456 Silom Road, Bangkok 10500', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 'Emma Johnson', 'Sister', '+66-83-777-6666', 'emma.johnson@email.com', '789 Rama IV Road, Bangkok 10120', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 'Tom Williams', 'Brother', '+66-84-666-5555', 'tom.williams@email.com', '321 Asoke Road, Bangkok 10110', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), 'Sophie Brown', 'Spouse', '+66-85-555-4444', 'sophie.brown@email.com', '654 Thonglor Road, Bangkok 10110', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'david.brown@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 'James Davis', 'Father', '+66-86-444-3333', 'james.davis@email.com', '987 Ekkamai Road, Bangkok 10110', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency'), 'Anna Wilson', 'Mother', '+66-87-333-2222', 'anna.wilson@email.com', '147 Phrom Phong Road, Bangkok 10110', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency'), 'Peter Moore', 'Brother', '+66-88-222-1111', 'peter.moore@email.com', '258 On Nut Road, Bangkok 10250', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency'), 'Linda Taylor', 'Spouse', '+66-89-111-0000', 'linda.taylor@email.com', '369 Ladprao Road, Bangkok 10230', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency') AND is_primary = TRUE);

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency'), 'Kevin Anderson', 'Father', '+66-90-000-9999', 'kevin.anderson@email.com', '741 Ratchada Road, Bangkok 10400', TRUE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency') AND is_primary = TRUE);

-- Additional emergency contacts (non-primary)
INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 'John Doe Sr.', 'Father', '+66-81-111-2222', 'john.sr@email.com', '123 Sukhumvit Road, Bangkok 10110', FALSE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND name = 'John Doe Sr.');

INSERT INTO emergency_contact (account_id, name, relation, phone, email, address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 'Jane Smith Jr.', 'Daughter', '+66-82-222-3333', 'jane.jr@email.com', '456 Silom Road, Bangkok 10500', FALSE
WHERE NOT EXISTS (SELECT 1 FROM emergency_contact WHERE account_id = (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency') AND name = 'Jane Smith Jr.');

-- ============================================
-- 7. SALARY (Salary & Benefits)
-- ============================================
INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 80000.00, 'USD', 5000.00, 3000.00, 0.00, 0.00, '2024-01-01', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 50000.00, 'USD', 3000.00, 2000.00, 0.00, 0.00, '2023-06-01', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 120000.00, 'USD', 8000.00, 5000.00, 15000.00, 0.00, '2024-01-01', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 100000.00, 'USD', 6000.00, 4000.00, 0.00, 0.00, '2023-01-01', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), 45000.00, 'USD', 2000.00, 2000.00, 0.00, 0.00, '2023-08-01', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'david.brown@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 95000.00, 'USD', 5000.00, 3000.00, 0.00, 0.00, '2022-01-01', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency'), 40000.00, 'USD', 2000.00, 2000.00, 0.00, 0.00, '2023-09-10', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency'), 42000.00, 'USD', 2000.00, 2000.00, 0.00, 0.00, '2023-02-20', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency'), 38000.00, 'USD', 2000.00, 2000.00, 0.00, 0.00, '2023-04-05', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency') AND end_date IS NULL);

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency'), 48000.00, 'USD', 2000.00, 2000.00, 0.00, 0.00, '2023-07-12', NULL
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency') AND end_date IS NULL);

-- Salary history (previous salaries with end_date)
INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 70000.00, 'USD', 4000.00, 2500.00, 0.00, 0.00, '2023-01-15', '2023-12-31'
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND effective_date = '2023-01-15');

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 45000.00, 'USD', 2000.00, 2000.00, 0.00, 0.00, '2023-06-01', '2023-12-31'
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency') AND effective_date = '2023-06-01' AND end_date = '2023-12-31');

INSERT INTO salary (account_id, base_salary, currency, transport_allowance, meal_allowance, housing_allowance, other_allowances, effective_date, end_date)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 110000.00, 'USD', 7000.00, 4000.00, 12000.00, 0.00, '2023-01-01', '2023-12-31'
WHERE NOT EXISTS (SELECT 1 FROM salary WHERE account_id = (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency') AND effective_date = '2023-01-01' AND end_date = '2023-12-31');

-- ============================================
-- 8. PAYMENT_INFO (Payment/Banking Information)
-- ============================================
INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 'Bank Transfer', 'Bangkok Bank', '123-456-7890', 'John Doe', 'BKKBTHBK', 'Sukhumvit Branch', '123 Sukhumvit Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 'Bank Transfer', 'Kasikorn Bank', '234-567-8901', 'Jane Smith', 'KASITHBK', 'Silom Branch', '456 Silom Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 'Bank Transfer', 'Siam Commercial Bank', '345-678-9012', 'Mike Johnson', 'SICOTHBK', 'Rama IV Branch', '789 Rama IV Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 'Bank Transfer', 'Bangkok Bank', '456-789-0123', 'Sarah Williams', 'BKKBTHBK', 'Asoke Branch', '321 Asoke Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), 'Bank Transfer', 'Kasikorn Bank', '567-890-1234', 'David Brown', 'KASITHBK', 'Thonglor Branch', '654 Thonglor Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'david.brown@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 'Bank Transfer', 'Siam Commercial Bank', '678-901-2345', 'Emily Davis', 'SICOTHBK', 'Ekkamai Branch', '987 Ekkamai Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency'), 'Bank Transfer', 'Bangkok Bank', '789-012-3456', 'Chris Wilson', 'BKKBTHBK', 'Phrom Phong Branch', '147 Phrom Phong Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency'), 'Bank Transfer', 'Kasikorn Bank', '890-123-4567', 'Lisa Moore', 'KASITHBK', 'On Nut Branch', '258 On Nut Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency'), 'Bank Transfer', 'Siam Commercial Bank', '901-234-5678', 'Robert Taylor', 'SICOTHBK', 'Ladprao Branch', '369 Ladprao Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'robert.taylor@ihub.agency') AND is_primary = TRUE);

INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency'), 'Bank Transfer', 'Bangkok Bank', '012-345-6789', 'Amanda Anderson', 'BKKBTHBK', 'Ratchada Branch', '741 Ratchada Road, Bangkok', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'amanda.anderson@ihub.agency') AND is_primary = TRUE);

-- Additional payment methods (non-primary)
INSERT INTO payment_info (account_id, payment_method, bank_name, bank_account_number, bank_account_name, swift_code, branch_name, branch_address, is_primary)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 'Bank Transfer', 'Kasikorn Bank', '999-888-7777', 'John Doe', 'KASITHBK', 'Sukhumvit Branch', '123 Sukhumvit Road, Bangkok', FALSE
WHERE NOT EXISTS (SELECT 1 FROM payment_info WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND bank_account_number = '999-888-7777');

-- ============================================
-- 9. ATTENDANCE (Attendance Records)
-- ============================================
INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE - INTERVAL '6 days', '08:55:00', '18:10:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE - INTERVAL '5 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE - INTERVAL '4 days', '08:50:00', '17:55:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE - INTERVAL '3 days', '09:15:00', '18:20:00', 'Late', 'Traffic jam'
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE - INTERVAL '2 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE - INTERVAL '1 days', NULL, NULL, 'On Leave', 'Annual Leave'
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), CURRENT_DATE, '08:58:00', NULL, 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

-- Jane Smith
INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE - INTERVAL '6 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE - INTERVAL '5 days', '08:55:00', '17:50:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE - INTERVAL '4 days', '09:05:00', '18:10:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE - INTERVAL '3 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE - INTERVAL '2 days', '08:50:00', '17:45:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE - INTERVAL '1 days', '09:00:00', '13:00:00', 'Half-day', 'Medical appointment'
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), CURRENT_DATE, '09:02:00', NULL, 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

-- Mike Johnson
INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE - INTERVAL '6 days', '08:45:00', '18:30:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE - INTERVAL '5 days', '08:50:00', '18:15:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE - INTERVAL '4 days', '08:40:00', '18:20:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE - INTERVAL '3 days', '08:55:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE - INTERVAL '2 days', '08:50:00', '18:10:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE - INTERVAL '1 days', '08:45:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), CURRENT_DATE, '08:48:00', NULL, 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

-- Sarah Williams
INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE - INTERVAL '6 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE - INTERVAL '5 days', '08:55:00', '17:55:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE - INTERVAL '4 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE - INTERVAL '3 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE - INTERVAL '2 days', '08:50:00', '17:50:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE - INTERVAL '1 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), CURRENT_DATE, '09:00:00', NULL, 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

-- David Brown
INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), CURRENT_DATE - INTERVAL '4 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), CURRENT_DATE - INTERVAL '3 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), CURRENT_DATE - INTERVAL '2 days', NULL, NULL, 'Absent', 'No show'
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), CURRENT_DATE - INTERVAL '1 days', '09:00:00', '18:00:00', 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

INSERT INTO attendance (account_id, date, clock_in, clock_out, status, notes)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), CURRENT_DATE, '09:00:00', NULL, 'Present', NULL
ON CONFLICT (account_id, date) DO NOTHING;

-- ============================================
-- 10. LEAVE_BALANCE (Leave Balances for 2025)
-- ============================================
-- Note: Leave balances are based on employee level (Junior: 14, Senior: 16, Manager: 20 for Annual Leave)
-- We need to get leave IDs from the leave table first, but for now we'll use the IDs from the schema
-- John Doe (Senior) - Annual Leave ID = 9 (Senior Annual Leave)
INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 9, 16, 2, 14, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 10, 1, 0, 1, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 11, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 12, 5, 0, 5, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 13, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 14, 14, 1, 13, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 15, 7, 0, 7, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 16, 365, 0, 365, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

-- Jane Smith (Junior) - Annual Leave ID = 17 (Junior Annual Leave)
INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 17, 14, 0, 14, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 18, 1, 0, 1, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 19, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 20, 5, 0, 5, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 21, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 22, 14, 0, 14, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 23, 7, 0, 7, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 24, 365, 0, 365, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

-- Mike Johnson (Manager) - Annual Leave ID = 1 (Manager Annual Leave)
INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 1, 20, 5, 15, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 2, 1, 0, 1, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 3, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 4, 5, 1, 4, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 5, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 6, 14, 0, 14, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 7, 7, 0, 7, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 8, 365, 0, 365, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

-- Sarah Williams (Manager)
INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 1, 20, 3, 17, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 2, 1, 0, 1, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 3, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 4, 5, 0, 5, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 5, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 6, 14, 0, 14, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 7, 7, 0, 7, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 8, 365, 0, 365, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

-- Emily Davis (Senior)
INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 9, 16, 1, 15, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 10, 1, 0, 1, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 11, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 12, 5, 0, 5, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 13, 3, 0, 3, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 14, 14, 0, 14, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 15, 7, 0, 7, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

INSERT INTO leave_balance (account_id, leave_id, total_days, used_days, remaining_days, year)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 16, 365, 0, 365, 2025
ON CONFLICT (account_id, leave_id, year) DO UPDATE SET total_days = EXCLUDED.total_days, used_days = EXCLUDED.used_days, remaining_days = EXCLUDED.remaining_days;

-- ============================================
-- 11. LEAVE_REQUEST (Leave Requests)
-- ============================================
INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 9, '2025-11-10', '2025-11-11', 2, 'Family vacation', 'Approved', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-11-01 10:00:00+07', 'Approved - sufficient balance'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND start_date = '2025-11-10');

INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 1, '2025-11-15', '2025-11-19', 5, 'Personal time off', 'Approved', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-11-02 14:30:00+07', 'Approved'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency') AND start_date = '2025-11-15');

INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency'), 1, '2025-11-20', '2025-11-22', 3, 'Family event', 'Approved', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-11-03 09:15:00+07', 'Approved'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'sarah.williams@ihub.agency') AND start_date = '2025-11-20');

INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency'), 9, '2025-11-25', '2025-11-25', 1, 'Personal day', 'Approved', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-11-04 11:00:00+07', 'Approved'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'emily.davis@ihub.agency') AND start_date = '2025-11-25');

-- Pending leave requests
INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency'), 17, '2025-12-01', '2025-12-05', 5, 'Holiday trip', 'Pending', NULL, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'jane.smith@ihub.agency') AND start_date = '2025-12-01');

INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'david.brown@ihub.agency'), 17, '2025-12-10', '2025-12-12', 3, 'Wedding', 'Pending', NULL, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'david.brown@ihub.agency') AND start_date = '2025-12-10');

INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency'), 17, '2025-12-15', '2025-12-15', 1, 'Medical checkup', 'Pending', NULL, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'chris.wilson@ihub.agency') AND start_date = '2025-12-15');

-- Rejected leave requests
INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency'), 17, '2025-11-08', '2025-11-10', 3, 'Personal', 'Rejected', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-11-05 16:00:00+07', 'Insufficient advance notice'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'lisa.moore@ihub.agency') AND start_date = '2025-11-08');

-- Emergency leave (approved)
INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency'), 4, '2025-11-06', '2025-11-06', 1, 'Urgent family matter', 'Approved', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-11-06 08:00:00+07', 'Emergency leave approved'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'mike.johnson@ihub.agency') AND start_date = '2025-11-06' AND leave_id = 4);

-- Medical leave
INSERT INTO leave_request (account_id, leave_id, start_date, end_date, total_days, reason, status, reviewed_by, reviewed_at, review_notes)
SELECT (SELECT id FROM account WHERE email = 'john.doe@ihub.agency'), 14, '2025-10-20', '2025-10-20', 1, 'Doctor appointment', 'Approved', (SELECT id FROM account WHERE email = 'admin@ihub.agency'), '2025-10-18 10:00:00+07', 'Medical leave approved'
WHERE NOT EXISTS (SELECT 1 FROM leave_request WHERE account_id = (SELECT id FROM account WHERE email = 'john.doe@ihub.agency') AND start_date = '2025-10-20' AND leave_id = 14);

-- ============================================
-- END OF SEED DATA
-- ============================================

