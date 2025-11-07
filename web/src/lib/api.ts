/**
 * API Configuration and Utility Functions
 * 
 * Centralized API client for making requests to the backend
 */

import axios, { AxiosInstance, AxiosError } from 'axios';

// Get API URL from environment variable or use default
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Create axios instance with default configuration
 * - Includes credentials (cookies) for session management
 * - Sets default headers
 * - Handles errors consistently
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Important: enables cookie/session support
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor - can be used to add auth tokens, etc.
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add any request modifications here
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - handles errors globally
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data as any;

      // Handle 401 Unauthorized - redirect to login
      if (status === 401) {
        // Don't redirect if already on login page
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          // Determine which login page based on current path
          const isAdmin = window.location.pathname.startsWith('/admin');
          window.location.href = isAdmin ? '/admin/login' : '/employee/login';
        }
      }

      // Return error with message, preserving original error structure
      return Promise.reject({
        ...error,
        response: error.response,
        request: error.request,
        status,
        message: data?.error || data?.message || 'An error occurred',
        data: data,
      });
    } else if (error.request) {
      // Request made but no response received
      return Promise.reject({
        ...error,
        request: error.request,
        status: 0,
        message: 'Network error. Please check your connection.',
      });
    } else {
      // Something else happened
      return Promise.reject({
        ...error,
        status: 0,
        message: error.message || 'An unexpected error occurred',
      });
    }
  }
);

/**
 * API Response wrapper type
 */
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

/**
 * Helper function to handle API errors
 */
export function handleApiError(error: any): string {
  // Handle axios error structure
  if (error?.response) {
    // Server responded with error status
    const data = error.response.data;
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    return `Server error: ${error.response.status} ${error.response.statusText}`;
  }
  
  // Handle network errors (no response)
  if (error?.request) {
    return 'Network error. Please check if the backend server is running.';
  }
  
  // Handle error object with message property
  if (error?.message) {
    return error.message;
  }
  
  // Handle string errors
  if (typeof error === 'string') {
    return error;
  }
  
  // Fallback: try to stringify the error
  try {
    const errorStr = JSON.stringify(error);
    if (errorStr !== '{}') {
      return `Error: ${errorStr}`;
    }
  } catch (e) {
    // Ignore JSON.stringify errors
  }
  
  return 'An unexpected error occurred. Please check the console for details.';
}

