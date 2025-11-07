/**
 * Authentication API Service
 * 
 * Handles all authentication-related API calls
 */

import { apiClient, ApiResponse } from '../api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  accountId: number;
  email: string;
  role: 'admin' | 'employee';
  employeeId?: string;
}

export interface LoginResponse {
  message: string;
  user: User;
}

/**
 * Admin Login
 */
export async function adminLogin(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/api/auth/admin/login', credentials);
  return response.data;
}

/**
 * Employee Login
 */
export async function employeeLogin(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/api/auth/employee/login', credentials);
  return response.data;
}

/**
 * Logout
 */
export async function logout(): Promise<ApiResponse> {
  const response = await apiClient.post<ApiResponse>('/api/auth/logout');
  return response.data;
}

/**
 * Get current user
 */
export async function getCurrentUser(): Promise<{ user: User }> {
  const response = await apiClient.get<{ user: User }>('/api/auth/me');
  return response.data;
}

/**
 * Forgot Password
 */
export async function forgotPassword(email: string): Promise<ApiResponse> {
  const response = await apiClient.post<ApiResponse>('/api/auth/forgot-password', { email });
  return response.data;
}

/**
 * Reset Password
 */
export async function resetPassword(email: string, resetCode: string, newPassword: string): Promise<ApiResponse> {
  const response = await apiClient.post<ApiResponse>('/api/auth/reset-password', {
    email,
    resetCode,
    newPassword,
  });
  return response.data;
}

