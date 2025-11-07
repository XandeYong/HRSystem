/**
 * Admin API Service
 * 
 * Handles all admin-related API calls
 */

import { apiClient, ApiResponse } from '../api';

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaveRequests: number;
  todayAttendance: number;
}

export interface Employee {
  id: number;
  email: string;
  employeeId?: string | null;
  status?: string;
  accountDetail?: {
    fullName?: string;
    phone?: string;
    dateOfBirth?: string | Date;
    nationality?: string;
    country?: string;
    city?: string;
    address?: string;
  };
  employment?: {
    employeeId?: string;
    position?: string;
    departmentId?: number;
    joinDate?: string | Date;
    employmentType?: string;
    workLocation?: string;
    workType?: string;
    level?: string;
    status?: string;
    department?: {
      id?: number;
      name?: string;
    };
  };
  salaries?: Array<{
    baseSalary?: number | string;
    currency?: string;
    transportAllowance?: number | string;
    mealAllowance?: number | string;
    housingAllowance?: number | string;
  }>;
  paymentInfos?: Array<{
    paymentMethod?: string;
    bankName?: string;
    bankAccountNumber?: string;
    bankAccountName?: string;
    swiftCode?: string;
    branchName?: string;
    branchAddress?: string;
  }>;
  emergencyContacts?: Array<{
    name?: string;
    relation?: string;
    phone?: string;
    email?: string;
    address?: string;
  }>;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
  customWorkHours?: boolean;
  timezone?: string;
  startTime?: string;
  endTime?: string;
  lateThreshold?: number;
  workingDays?: string;
  _count?: {
    employment?: number;
  };
  manager?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export interface LeaveRequest {
  id: number;
  accountId: number;
  leaveId: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  account?: Employee;
  leave?: {
    name?: string;
  };
}

export interface LeavePolicy {
  id: number;
  level: 'Junior' | 'Senior' | 'Manager';
  type: string;
  officeDays: number;
  description?: string;
  requiresAdvanceNotice?: boolean;
  advanceNoticeDays?: number;
}

export interface CompanySettings {
  id: number;
  companyName: string;
  companyEmail?: string;
  companyAddress?: string;
  startTime?: string;
  endTime?: string;
  lateThreshold?: number;
}

export interface Attendance {
  id: number;
  accountId: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: string;
  notes?: string;
  account?: Employee;
}

/**
 * Get Dashboard Stats
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiClient.get('/api/admin/dashboard/stats');
  return response.data;
}

/**
 * Get Today's Clock-In Status
 */
export async function getTodayClockInStatus(): Promise<{ attendances: Attendance[] }> {
  const response = await apiClient.get('/api/admin/dashboard/today-clock-in');
  return response.data;
}

/**
 * Get Weekly Overview
 */
export async function getWeeklyOverview(): Promise<{
  totalWorkHours: number;
  attendanceRate: number;
  lateArrivals: number;
  departmentBreakdown: Array<{
    name: string;
    employeeCount: number;
    attendanceCount: number;
  }>;
}> {
  const response = await apiClient.get('/api/admin/dashboard/weekly-overview');
  return response.data;
}

/**
 * Get Employees List
 */
export async function getEmployees(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{
  employees: Employee[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  stats?: {
    total: number;
    active: number;
    remote: number;
    onLeave: number;
  };
}> {
  const response = await apiClient.get('/api/admin/employees', { params });
  return response.data;
}

/**
 * Get Employee by ID
 */
export async function getEmployeeById(id: number): Promise<{ employee: Employee }> {
  const response = await apiClient.get(`/api/admin/employees/${id}`);
  return response.data;
}

/**
 * Create Employee
 */
export async function createEmployee(data: any): Promise<ApiResponse> {
  const response = await apiClient.post('/api/admin/employees', data);
  return response.data;
}

/**
 * Update Employee
 */
export async function updateEmployee(id: number, data: any): Promise<ApiResponse> {
  const response = await apiClient.put(`/api/admin/employees/${id}`, data);
  return response.data;
}

/**
 * Get Departments
 */
export async function getDepartments(): Promise<{ departments: Department[] }> {
  const response = await apiClient.get('/api/admin/departments');
  return response.data;
}

/**
 * Create Department
 */
export async function createDepartment(data: {
  name: string;
  description?: string;
  customWorkHours?: boolean;
  timezone?: string;
  startTime?: string;
  endTime?: string;
  lateThreshold?: number;
  workingDays?: string;
}): Promise<{ department: Department }> {
  const response = await apiClient.post('/api/admin/departments', data);
  return response.data;
}

/**
 * Update Department
 */
export async function updateDepartment(id: number, data: {
  name: string;
  description?: string;
  customWorkHours?: boolean;
  timezone?: string;
  startTime?: string | null;
  endTime?: string | null;
  lateThreshold?: number | null;
  workingDays?: string | null;
}): Promise<{ department: Department }> {
  const response = await apiClient.put(`/api/admin/departments/${id}`, data);
  return response.data;
}

/**
 * Get Leave Requests
 */
export async function getLeaveRequests(params?: {
  status?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  leaveRequests: LeaveRequest[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  stats?: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}> {
  const response = await apiClient.get('/api/admin/leave-requests', { params });
  return response.data;
}

/**
 * Update Leave Request Status
 */
export async function updateLeaveRequestStatus(
  id: number,
  status: 'Approved' | 'Rejected',
  reviewNotes?: string
): Promise<ApiResponse> {
  const response = await apiClient.put(`/api/admin/leave-requests/${id}`, { status, reviewNotes });
  return response.data;
}

/**
 * Get Leave Policies
 */
export async function getLeavePolicies(): Promise<{ leavePolicies: LeavePolicy[] }> {
  const response = await apiClient.get('/api/admin/leave-policies');
  return response.data;
}

/**
 * Create Leave Policy
 */
export async function createLeavePolicy(data: {
  level: 'Junior' | 'Senior' | 'Manager';
  type: string;
  officeDays: number;
  description?: string;
  requiresAdvanceNotice?: boolean;
  advanceNoticeDays?: number;
}): Promise<{ leavePolicy: LeavePolicy }> {
  const response = await apiClient.post('/api/admin/leave-policies', data);
  return response.data;
}

/**
 * Update Leave Policy
 */
export async function updateLeavePolicy(
  id: number,
  data: {
    officeDays?: number;
    description?: string;
    requiresAdvanceNotice?: boolean;
    advanceNoticeDays?: number;
  }
): Promise<{ leavePolicy: LeavePolicy }> {
  const response = await apiClient.put(`/api/admin/leave-policies/${id}`, data);
  return response.data;
}

/**
 * Get Company Settings
 */
export async function getCompanySettings(): Promise<{ settings: CompanySettings }> {
  const response = await apiClient.get('/api/admin/settings');
  return response.data;
}

/**
 * Update Company Settings
 */
export async function updateCompanySettings(data: {
  companyName?: string;
  companyEmail?: string;
  companyAddress?: string;
  startTime?: string;
  endTime?: string;
  lateThreshold?: number;
}): Promise<{ settings: CompanySettings }> {
  const response = await apiClient.put('/api/admin/settings', data);
  return response.data;
}

/**
 * Get Attendance Records
 */
export async function getAttendanceRecords(params?: {
  date?: string;
  employeeId?: number;
  page?: number;
  limit?: number;
}): Promise<{
  attendance: Attendance[];
  attendances?: Attendance[]; // Backend returns 'attendances' (plural)
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}> {
  const response = await apiClient.get('/api/admin/attendance', { params });
  // Backend returns 'attendances' (plural), map it to 'attendance' for consistency
  const data = response.data;
  if (data.attendances && !data.attendance) {
    return {
      attendance: data.attendances,
      pagination: data.pagination,
    };
  }
  return data;
}

/**
 * Create Attendance Record
 */
export async function createAttendanceRecord(data: {
  accountId: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: string;
  notes?: string;
}): Promise<{ attendance: Attendance }> {
  const response = await apiClient.post('/api/admin/attendance', data);
  return response.data;
}

/**
 * Update Attendance Record
 */
export async function updateAttendanceRecord(
  id: number,
  data: {
    clockIn?: string;
    clockOut?: string;
    status?: string;
    notes?: string;
  }
): Promise<{ attendance: Attendance }> {
  const response = await apiClient.put(`/api/admin/attendance/${id}`, data);
  return response.data;
}

/**
 * Delete Attendance Record
 */
export async function deleteAttendanceRecord(id: number): Promise<ApiResponse> {
  const response = await apiClient.delete(`/api/admin/attendance/${id}`);
  return response.data;
}

/**
 * Delete Employee
 */
export async function deleteEmployee(id: number): Promise<ApiResponse> {
  const response = await apiClient.delete(`/api/admin/employees/${id}`);
  return response.data;
}

/**
 * Get Department by ID
 */
export async function getDepartmentById(id: number): Promise<{ department: Department }> {
  const response = await apiClient.get(`/api/admin/departments/${id}`);
  return response.data;
}

/**
 * Delete Department
 */
export async function deleteDepartment(id: number): Promise<ApiResponse> {
  const response = await apiClient.delete(`/api/admin/departments/${id}`);
  return response.data;
}

/**
 * Get Leave Request by ID
 */
export async function getLeaveRequestById(id: number): Promise<{ leaveRequest: LeaveRequest }> {
  const response = await apiClient.get(`/api/admin/leave-requests/${id}`);
  return response.data;
}

/**
 * Delete Leave Policy
 */
export async function deleteLeavePolicy(id: number): Promise<ApiResponse> {
  const response = await apiClient.delete(`/api/admin/leave-policies/${id}`);
  return response.data;
}

