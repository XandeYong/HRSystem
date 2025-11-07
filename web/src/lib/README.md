# API Library

This directory contains the API client and service functions for connecting the frontend to the backend.

## Structure

- `api.ts` - Main API client configuration with axios instance
- `api/auth.ts` - Authentication API functions
- `api/employee.ts` - Employee API functions
- `api/admin.ts` - Admin API functions

## Usage

### Basic Example

```typescript
import { employeeLogin } from '@/lib/api/auth';

try {
  const response = await employeeLogin({ email, password });
  // Handle success
} catch (error) {
  // Handle error
}
```

### Authentication

```typescript
import { adminLogin, employeeLogin, logout, getCurrentUser } from '@/lib/api/auth';

// Admin login
await adminLogin({ email: 'admin@ihub.agency', password: 'password' });

// Employee login
await employeeLogin({ email: 'employee@ihub.agency', password: 'password' });

// Get current user
const { user } = await getCurrentUser();

// Logout
await logout();
```

### Employee APIs

```typescript
import { 
  getEmployeeDashboard,
  getEmployeeProfile,
  updateEmployeeProfile,
  getLeaveTypes,
  submitLeaveRequest
} from '@/lib/api/employee';

// Get dashboard data
const dashboard = await getEmployeeDashboard();

// Get profile
const { profile } = await getEmployeeProfile();

// Update profile
await updateEmployeeProfile({ fullName: 'John Doe', phone: '+1234567890' });

// Submit leave request
await submitLeaveRequest({
  leaveId: 1,
  startDate: '2025-01-15',
  endDate: '2025-01-17',
  reason: 'Vacation'
});
```

### Admin APIs

```typescript
import {
  getDashboardStats,
  getEmployees,
  createEmployee,
  getDepartments,
  createDepartment
} from '@/lib/api/admin';

// Get dashboard stats
const { stats } = await getDashboardStats();

// Get employees list
const { employees, pagination } = await getEmployees({ page: 1, limit: 10 });

// Create employee
await createEmployee({ /* employee data */ });
```

## Error Handling

The API client automatically handles common errors:

- **401 Unauthorized**: Automatically redirects to login page
- **Network errors**: Returns user-friendly error messages
- **Server errors**: Returns error message from server

```typescript
import { handleApiError } from '@/lib/api';

try {
  await someApiCall();
} catch (error) {
  const errorMessage = handleApiError(error);
  // Display errorMessage to user
}
```

## Environment Variables

Create a `.env.local` file in the `web/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Important**: Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Never put sensitive data in these variables.

## Session Management

Sessions are managed automatically via HTTP cookies:

1. Login sets a session cookie
2. All subsequent requests include the cookie automatically
3. Logout clears the cookie
4. 401 errors trigger automatic redirect to login

The API client is configured with `withCredentials: true` to enable cookie handling.

