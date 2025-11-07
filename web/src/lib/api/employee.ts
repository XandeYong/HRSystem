/**
 * Employee API Service
 * 
 * Handles all employee-related API calls
 */

import { apiClient, ApiResponse } from '../api';

export interface EmployeeProfile {
  accountId: number;
  email: string;
  accountDetail?: {
    fullName?: string;
    phone?: string;
    dateOfBirth?: string;
    nationality?: string;
    country?: string;
    city?: string;
    address?: string;
  };
  employeeId?: string; // This is at account level, not employment level
  employment?: {
    position?: string;
    employmentType?: string;
    workLocation?: string;
    workType?: string;
    level?: string; // Note: field name is "level", not "employeeLevel"
    status?: string;
    joinDate?: string;
    department?: {
      name?: string;
      timezone?: string;
      startTime?: string;
      endTime?: string;
      lateThreshold?: number;
    };
  };
  emergencyContacts?: Array<{
    name?: string;
    relation?: string;
    phone?: string;
    isPrimary?: boolean;
  }>;
  paymentInfos?: Array<{
    paymentMethod?: string;
    bankName?: string;
    bankAccountNumber?: string;
    bankAccountName?: string;
    swiftCode?: string;
    isPrimary?: boolean;
  }>;
  salaries?: Array<{
    baseSalary?: number | string;
    currency?: string;
    transportAllowance?: number | string;
    mealAllowance?: number | string;
    housingAllowance?: number | string;
    otherAllowances?: number | string;
  }>;
}

export interface LeaveType {
  id: number;
  name: string;
  description?: string;
  maxDays?: number;
  advanceNoticeDays?: number;
}

export interface LeaveBalance {
  id: number;
  year: number;
  balance: number;
  leave: LeaveType;
}

export interface LeaveRequest {
  id: number;
  leaveId: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  leave?: LeaveType;
}

export interface Attendance {
  id: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: string;
  notes?: string;
}

/**
 * Get Employee Dashboard Data
 */
export async function getEmployeeDashboard(): Promise<{
  employee: EmployeeProfile;
  leaveBalance: LeaveBalance[];
  pendingRequests: number;
  recentAttendance: Attendance[];
}> {
  const response = await apiClient.get('/api/employee/dashboard');
  return response.data;
}

/**
 * Get Employee Profile
 */
export async function getEmployeeProfile(): Promise<{ profile: EmployeeProfile }> {
  const response = await apiClient.get('/api/employee/profile');
  return response.data;
}

/**
 * Update Employee Profile
 */
export async function updateEmployeeProfile(data: {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  nationality?: string;
  country?: string;
  city?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContactPhone?: string;
  paymentMethod?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  swiftCode?: string;
}): Promise<ApiResponse> {
  const response = await apiClient.put('/api/employee/profile', data);
  return response.data;
}

/**
 * Get Leave Types
 */
export async function getLeaveTypes(): Promise<{ leaveTypes: LeaveType[] }> {
  const response = await apiClient.get('/api/employee/leave/types');
  return response.data;
}

/**
 * Get Leave Balance
 */
export async function getLeaveBalance(): Promise<{ leaveBalance: LeaveBalance[] }> {
  const response = await apiClient.get('/api/employee/leave/balance');
  return response.data;
}

/**
 * Get Leave History
 */
export async function getLeaveHistory(params?: {
  status?: string;
  startDate?: string;
  endDate?: string;
}): Promise<{ leaveHistory: LeaveRequest[] }> {
  const response = await apiClient.get('/api/employee/leave/history', { params });
  return response.data;
}

/**
 * Get Attendance History
 */
export async function getAttendanceHistory(params?: {
  status?: string;
  startDate?: string;
  endDate?: string;
}): Promise<{ attendanceHistory: Attendance[] }> {
  const response = await apiClient.get('/api/employee/history', { params });
  return response.data;
}

/**
 * Submit Leave Request
 */
export async function submitLeaveRequest(data: {
  leaveId: number;
  startDate: string;
  endDate: string;
  reason: string;
}): Promise<{ leaveRequest: LeaveRequest }> {
  const response = await apiClient.post('/api/employee/leave/request', data);
  return response.data;
}

/**
 * Clock In
 */
export async function clockIn(): Promise<{ attendance: Attendance }> {
  const response = await apiClient.post('/api/employee/attendance/clock-in');
  return response.data;
}

/**
 * Clock Out
 */
export async function clockOut(): Promise<{ attendance: Attendance }> {
  const response = await apiClient.post('/api/employee/attendance/clock-out');
  return response.data;
}

