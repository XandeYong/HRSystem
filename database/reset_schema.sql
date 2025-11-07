-- ============================================
-- DROP AND CREATE ALL TABLES SCRIPT
-- iHub Agency HR System Database Reset
-- ============================================
-- This script drops all tables, triggers, functions, and indexes
-- then recreates everything from scratch
-- ============================================
-- WARNING: This will delete ALL data in the database!
-- ============================================

-- ============================================
-- STEP 1: DROP ALL TRIGGERS
-- ============================================
DROP TRIGGER IF EXISTS update_company_settings_updated_at ON company_settings;
DROP TRIGGER IF EXISTS update_department_updated_at ON department;
DROP TRIGGER IF EXISTS update_account_updated_at ON account;
DROP TRIGGER IF EXISTS update_account_detail_updated_at ON account_detail;
DROP TRIGGER IF EXISTS update_employment_updated_at ON employment;
DROP TRIGGER IF EXISTS update_emergency_contact_updated_at ON emergency_contact;
DROP TRIGGER IF EXISTS update_salary_updated_at ON salary;
DROP TRIGGER IF EXISTS update_payment_info_updated_at ON payment_info;
DROP TRIGGER IF EXISTS update_attendance_updated_at ON attendance;
DROP TRIGGER IF EXISTS update_leave_updated_at ON leave;
DROP TRIGGER IF EXISTS update_leave_request_updated_at ON leave_request;
DROP TRIGGER IF EXISTS update_leave_balance_updated_at ON leave_balance;

-- ============================================
-- STEP 2: DROP ALL TABLES (in reverse dependency order)
-- ============================================
DROP TABLE IF EXISTS leave_balance CASCADE;
DROP TABLE IF EXISTS leave_request CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS payment_info CASCADE;
DROP TABLE IF EXISTS salary CASCADE;
DROP TABLE IF EXISTS emergency_contact CASCADE;
DROP TABLE IF EXISTS employment CASCADE;
DROP TABLE IF EXISTS account_detail CASCADE;
DROP TABLE IF EXISTS leave CASCADE;
DROP TABLE IF EXISTS account CASCADE;
DROP TABLE IF EXISTS department CASCADE;
DROP TABLE IF EXISTS company_settings CASCADE;

-- ============================================
-- STEP 3: DROP FUNCTION
-- ============================================
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- ============================================
-- STEP 4: CREATE EXTENSIONS
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- STEP 5: CREATE ALL TABLES
-- ============================================

-- ============================================
-- 1. COMPANY_SETTINGS TABLE
-- ============================================
CREATE TABLE company_settings (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL DEFAULT 'iHub Agency',
    email VARCHAR(255),
    address TEXT,
    start_time TIME NOT NULL DEFAULT '09:00:00',
    end_time TIME NOT NULL DEFAULT '18:00:00',
    late_threshold INTEGER NOT NULL DEFAULT 15, -- minutes
    timezone VARCHAR(50) DEFAULT 'Asia/Bangkok',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. DEPARTMENT TABLE
-- ============================================
CREATE TABLE department (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    custom_work_hours BOOLEAN DEFAULT FALSE,
    timezone VARCHAR(50) DEFAULT 'GMT+7',
    start_time TIME,
    end_time TIME,
    late_threshold INTEGER, -- minutes
    working_days VARCHAR(100) DEFAULT 'Mon,Tue,Wed,Thu,Fri', -- comma-separated
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 3. ACCOUNT TABLE (Admin/Employee Login)
-- ============================================
CREATE TABLE account (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'employee')),
    employee_id VARCHAR(50) UNIQUE, -- Only for employees
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    reset_code VARCHAR(10), -- 6-digit reset code
    reset_code_expiry TIMESTAMP WITH TIME ZONE, -- Expiry time for reset code
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 4a. ACCOUNT_DETAIL TABLE (Personal Information Only)
-- ============================================
CREATE TABLE account_detail (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    date_of_birth DATE,
    nationality VARCHAR(100),
    country VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_account_detail UNIQUE (account_id)
);

-- ============================================
-- 4b. EMPLOYMENT TABLE (Employment Details)
-- ============================================
CREATE TABLE employment (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    department_id INTEGER REFERENCES department(id) ON DELETE SET NULL,
    position VARCHAR(255),
    join_date DATE,
    employment_type VARCHAR(50) DEFAULT 'Full-time' CHECK (employment_type IN ('Full-time', 'Part-time', 'Contract', 'Intern')),
    work_location VARCHAR(50) DEFAULT 'On-site' CHECK (work_location IN ('On-site', 'Remote', 'Hybrid')),
    work_type VARCHAR(50) DEFAULT 'Office' CHECK (work_type IN ('Office', 'Remote', 'Hybrid')),
    level VARCHAR(50) DEFAULT 'Junior' CHECK (level IN ('Junior', 'Senior', 'Manager')),
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Terminated', 'On Leave')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_employment UNIQUE (account_id)
);

-- ============================================
-- 4c. EMERGENCY_CONTACT TABLE
-- ============================================
CREATE TABLE emergency_contact (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    relation VARCHAR(100) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    address TEXT,
    is_primary BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 4d. SALARY TABLE (Salary & Benefits)
-- ============================================
CREATE TABLE salary (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    base_salary DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    transport_allowance DECIMAL(10, 2) DEFAULT 0,
    meal_allowance DECIMAL(10, 2) DEFAULT 0,
    housing_allowance DECIMAL(10, 2) DEFAULT 0,
    other_allowances DECIMAL(10, 2) DEFAULT 0,
    effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE, -- NULL means currently active
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_salary_dates CHECK (end_date IS NULL OR end_date >= effective_date)
);

-- ============================================
-- 4e. PAYMENT_INFO TABLE (Payment/Banking Information)
-- ============================================
CREATE TABLE payment_info (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    payment_method VARCHAR(50) DEFAULT 'Bank Transfer' CHECK (payment_method IN ('Bank Transfer', 'Cash', 'Check', 'Other')),
    bank_name VARCHAR(255),
    bank_account_number VARCHAR(100),
    bank_account_name VARCHAR(255),
    swift_code VARCHAR(50),
    branch_name VARCHAR(255),
    branch_address TEXT,
    is_primary BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 5. ATTENDANCE TABLE
-- ============================================
CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    clock_in TIME,
    clock_out TIME,
    status VARCHAR(50) NOT NULL DEFAULT 'Present' CHECK (status IN ('Present', 'Late', 'Absent', 'On Leave', 'Half-day')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_attendance_per_day UNIQUE (account_id, date)
);

-- ============================================
-- 6. LEAVE TABLE (Leave Types/Policies)
-- ============================================
CREATE TABLE leave (
    id SERIAL PRIMARY KEY,
    level VARCHAR(50) NOT NULL CHECK (level IN ('Junior', 'Senior', 'Manager')),
    type VARCHAR(255) NOT NULL,
    office_days INTEGER NOT NULL,
    description TEXT,
    requires_advance_notice BOOLEAN DEFAULT TRUE,
    advance_notice_days INTEGER DEFAULT 5, -- days before leave starts
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_leave_type_per_level UNIQUE (level, type)
);

-- ============================================
-- 7. LEAVE_REQUEST TABLE
-- ============================================
CREATE TABLE leave_request (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    leave_id INTEGER NOT NULL REFERENCES leave(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL, -- calculated days (inclusive)
    reason TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Cancelled')),
    reviewed_by INTEGER REFERENCES account(id) ON DELETE SET NULL, -- admin who reviewed
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

-- ============================================
-- 8. LEAVE_BALANCE TABLE
-- ============================================
CREATE TABLE leave_balance (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    leave_id INTEGER NOT NULL REFERENCES leave(id) ON DELETE RESTRICT,
    total_days INTEGER NOT NULL DEFAULT 0, -- Total allocated days
    used_days INTEGER NOT NULL DEFAULT 0, -- Days already used
    remaining_days INTEGER NOT NULL DEFAULT 0, -- Calculated: total - used
    year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_leave_balance_per_year UNIQUE (account_id, leave_id, year)
);

-- ============================================
-- STEP 6: CREATE INDEXES for Performance
-- ============================================

-- Account indexes
CREATE INDEX idx_account_email ON account(email);
CREATE INDEX idx_account_role ON account(role);
CREATE INDEX idx_account_employee_id ON account(employee_id);
CREATE INDEX idx_account_status ON account(status);

-- Account Detail indexes
CREATE INDEX idx_account_detail_account_id ON account_detail(account_id);

-- Employment indexes
CREATE INDEX idx_employment_account_id ON employment(account_id);
CREATE INDEX idx_employment_department_id ON employment(department_id);
CREATE INDEX idx_employment_level ON employment(level);
CREATE INDEX idx_employment_status ON employment(status);

-- Emergency Contact indexes
CREATE INDEX idx_emergency_contact_account_id ON emergency_contact(account_id);
CREATE INDEX idx_emergency_contact_is_primary ON emergency_contact(is_primary);

-- Salary indexes
CREATE INDEX idx_salary_account_id ON salary(account_id);
CREATE INDEX idx_salary_effective_date ON salary(effective_date);
CREATE INDEX idx_salary_end_date ON salary(end_date);

-- Payment Info indexes
CREATE INDEX idx_payment_info_account_id ON payment_info(account_id);
CREATE INDEX idx_payment_info_is_primary ON payment_info(is_primary);

-- Attendance indexes
CREATE INDEX idx_attendance_account_id ON attendance(account_id);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_attendance_account_date ON attendance(account_id, date);
CREATE INDEX idx_attendance_status ON attendance(status);

-- Leave indexes
CREATE INDEX idx_leave_level ON leave(level);
CREATE INDEX idx_leave_type ON leave(type);

-- Leave Request indexes
CREATE INDEX idx_leave_request_account_id ON leave_request(account_id);
CREATE INDEX idx_leave_request_leave_id ON leave_request(leave_id);
CREATE INDEX idx_leave_request_status ON leave_request(status);
CREATE INDEX idx_leave_request_start_date ON leave_request(start_date);
CREATE INDEX idx_leave_request_end_date ON leave_request(end_date);
CREATE INDEX idx_leave_request_reviewed_by ON leave_request(reviewed_by);

-- Department indexes
CREATE INDEX idx_department_name ON department(name);

-- Leave Balance indexes
CREATE INDEX idx_leave_balance_account_id ON leave_balance(account_id);
CREATE INDEX idx_leave_balance_leave_id ON leave_balance(leave_id);
CREATE INDEX idx_leave_balance_year ON leave_balance(year);

-- ============================================
-- STEP 7: CREATE TRIGGERS for updated_at
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_company_settings_updated_at BEFORE UPDATE ON company_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_department_updated_at BEFORE UPDATE ON department
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_account_updated_at BEFORE UPDATE ON account
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_account_detail_updated_at BEFORE UPDATE ON account_detail
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employment_updated_at BEFORE UPDATE ON employment
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_emergency_contact_updated_at BEFORE UPDATE ON emergency_contact
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_salary_updated_at BEFORE UPDATE ON salary
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_info_updated_at BEFORE UPDATE ON payment_info
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON attendance
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leave_updated_at BEFORE UPDATE ON leave
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leave_request_updated_at BEFORE UPDATE ON leave_request
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leave_balance_updated_at BEFORE UPDATE ON leave_balance
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STEP 8: INSERT INITIAL DATA
-- ============================================

-- Insert default company settings record
INSERT INTO company_settings (name, email, address, start_time, end_time, late_threshold, timezone)
VALUES ('iHub Agency', '', '', '09:00:00', '18:00:00', 15, 'Asia/Bangkok');

-- Insert default leave types for each level
INSERT INTO leave (level, type, office_days, description, requires_advance_notice, advance_notice_days) VALUES
-- Manager Level
('Manager', 'Annual Leave', 20, 'Annual Leave for Manager level', TRUE, 5),
('Manager', 'Birthday Leave', 1, 'Birthday Leave for Manager level', TRUE, 5),
('Manager', 'Compassionate Leave', 3, 'Compassionate Leave for Manager level', TRUE, 5),
('Manager', 'Emergency Leave', 5, 'Emergency Leave (for urgent matters that cannot be planned)', FALSE, 0),
('Manager', 'Marriage Leave', 3, 'Marriage Leave for Manager level', TRUE, 5),
('Manager', 'Medical Leave', 14, 'Medical Leave for Manager level', TRUE, 5),
('Manager', 'Paternity Leave', 7, 'Paternity Leave for Manager level', TRUE, 5),
('Manager', 'Unpaid Leave', 365, 'Unpaid Leave (salary will be deducted)', TRUE, 5),
-- Senior Level
('Senior', 'Annual Leave', 16, 'Annual Leave for Senior level', TRUE, 5),
('Senior', 'Birthday Leave', 1, 'Birthday Leave for Senior level', TRUE, 5),
('Senior', 'Compassionate Leave', 3, 'Compassionate Leave for Senior level', TRUE, 5),
('Senior', 'Emergency Leave', 5, 'Emergency Leave (for urgent matters that cannot be planned)', FALSE, 0),
('Senior', 'Marriage Leave', 3, 'Marriage Leave for Senior level', TRUE, 5),
('Senior', 'Medical Leave', 14, 'Medical Leave for Senior level', TRUE, 5),
('Senior', 'Paternity Leave', 7, 'Paternity Leave for Senior level', TRUE, 5),
('Senior', 'Unpaid Leave', 365, 'Unpaid Leave (salary will be deducted)', TRUE, 5),
-- Junior Level
('Junior', 'Annual Leave', 14, 'Annual Leave for Junior level', TRUE, 5),
('Junior', 'Birthday Leave', 1, 'Birthday Leave for Junior level', TRUE, 5),
('Junior', 'Compassionate Leave', 3, 'Compassionate Leave for Junior level', TRUE, 5),
('Junior', 'Emergency Leave', 5, 'Emergency Leave (for urgent matters that cannot be planned)', FALSE, 0),
('Junior', 'Marriage Leave', 3, 'Marriage Leave for Junior level', TRUE, 5),
('Junior', 'Medical Leave', 14, 'Medical Leave for Junior level', TRUE, 5),
('Junior', 'Paternity Leave', 7, 'Paternity Leave for Junior level', TRUE, 5),
('Junior', 'Unpaid Leave', 365, 'Unpaid Leave (salary will be deducted)', TRUE, 5);

-- ============================================
-- STEP 9: ADD COMMENTS for Documentation
-- ============================================

COMMENT ON TABLE company_settings IS 'Company information and default working hours';
COMMENT ON TABLE department IS 'Department information with optional custom work hours';
COMMENT ON TABLE account IS 'User accounts for admin and employees (login credentials)';
COMMENT ON TABLE account_detail IS 'Personal information for employees';
COMMENT ON TABLE employment IS 'Employment details and job information';
COMMENT ON TABLE emergency_contact IS 'Emergency contact information for employees';
COMMENT ON TABLE salary IS 'Salary and benefits information (supports salary history)';
COMMENT ON TABLE payment_info IS 'Payment and banking information for employees';
COMMENT ON TABLE attendance IS 'Daily attendance records for employees';
COMMENT ON TABLE leave IS 'Leave types/policies defined by employee level';
COMMENT ON TABLE leave_request IS 'Employee leave requests and their status';
COMMENT ON TABLE leave_balance IS 'Tracks leave balance for each employee by leave type and year';

COMMENT ON COLUMN account.role IS 'User role: admin or employee';
COMMENT ON COLUMN account.employee_id IS 'Unique employee identifier (only for employees)';
COMMENT ON COLUMN employment.level IS 'Employee level: Junior, Senior, or Manager';
COMMENT ON COLUMN employment.status IS 'Employment status: Active, Inactive, Terminated, On Leave';
COMMENT ON COLUMN salary.effective_date IS 'Date when this salary becomes effective';
COMMENT ON COLUMN salary.end_date IS 'Date when this salary ends (NULL = currently active)';
COMMENT ON COLUMN emergency_contact.is_primary IS 'Whether this is the primary emergency contact';
COMMENT ON COLUMN payment_info.is_primary IS 'Whether this is the primary payment method';
COMMENT ON COLUMN attendance.status IS 'Attendance status: Present, Late, Absent, On Leave, Half-day';
COMMENT ON COLUMN leave.requires_advance_notice IS 'Whether this leave type requires advance notice';
COMMENT ON COLUMN leave.advance_notice_days IS 'Number of days before leave starts that notice is required';
COMMENT ON COLUMN leave_request.total_days IS 'Total number of days requested (inclusive of start and end date)';
COMMENT ON COLUMN leave_request.status IS 'Request status: Pending, Approved, Rejected, Cancelled';
COMMENT ON COLUMN leave_balance.total_days IS 'Total allocated leave days for the year';
COMMENT ON COLUMN leave_balance.used_days IS 'Days already used/consumed';
COMMENT ON COLUMN leave_balance.remaining_days IS 'Remaining days available (total - used)';
COMMENT ON COLUMN leave_balance.year IS 'Year for which this balance applies';

-- ============================================
-- SCRIPT COMPLETE
-- ============================================
-- All tables, indexes, triggers, and initial data have been created
-- ============================================

