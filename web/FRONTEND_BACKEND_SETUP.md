# Frontend-Backend Integration Setup

This document explains how the frontend is connected to the backend API.

## ✅ What's Been Set Up

### 1. **API Client Configuration** (`src/lib/api.ts`)
- Axios instance configured with cookie support (`withCredentials: true`)
- Automatic error handling and 401 redirects
- Base URL from environment variables

### 2. **API Service Functions**
- `src/lib/api/auth.ts` - Authentication (login, logout, getCurrentUser)
- `src/lib/api/employee.ts` - Employee endpoints (dashboard, profile, leave, etc.)
- `src/lib/api/admin.ts` - Admin endpoints (dashboard, employees, departments, etc.)

### 3. **Login Pages Updated**
- ✅ Admin login (`/admin/login`) - Now uses API
- ✅ Employee login (`/employee/login`) - Now uses API
- Both include error handling and loading states

### 4. **Environment Variables**
- `.env.local` file created (you may need to create this manually)
- `NEXT_PUBLIC_API_URL=http://localhost:3001`

## 🚀 How to Use

### 1. **Set Up Environment Variables**

Create `web/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 2. **Start Backend Server**

```bash
cd server
npm run dev
```

Server runs on `http://localhost:3001` by default.

### 3. **Start Frontend**

```bash
cd web
npm run dev
```

Frontend runs on `http://localhost:3000` by default.

### 4. **Test Login**

- Admin: `admin@ihub.agency` / `admin123`
- Employee: `john.doe@ihub.agency` / `password123`

## 📝 Using API Functions in Components

### Example: Employee Dashboard

```typescript
import { useEffect, useState } from 'react';
import { getEmployeeDashboard } from '@/lib/api/employee';

export default function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const dashboard = await getEmployeeDashboard();
        setData(dashboard);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    // Your component JSX
  );
}
```

### Example: Submit Form

```typescript
import { submitLeaveRequest } from '@/lib/api/employee';

const handleSubmit = async (formData) => {
  try {
    await submitLeaveRequest({
      leaveId: formData.leaveId,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
    });
    // Success - show message or redirect
  } catch (error) {
    // Show error message
    alert(handleApiError(error));
  }
};
```

## 🔐 Session Management

Sessions are handled automatically:

1. **Login** - Sets session cookie
2. **API Calls** - Cookie sent automatically with every request
3. **401 Errors** - Automatically redirects to login page
4. **Logout** - Clears session cookie

## 📋 Next Steps

### To Complete Integration:

1. **Update Logout Handlers** - Replace simple redirects with API logout calls:
   ```typescript
   import { logout } from '@/lib/api/auth';
   
   const handleLogout = async () => {
     await logout();
     router.push('/admin/login'); // or '/employee/login'
   };
   ```

2. **Update Dashboard Pages** - Fetch real data from API instead of mock data

3. **Update Forms** - Connect all forms to API endpoints:
   - Employee profile update
   - Leave request submission
   - Admin employee creation/editing
   - Department management
   - Attendance records
   - Company settings

4. **Add Loading States** - Show loading indicators during API calls

5. **Add Error Handling** - Display user-friendly error messages

## 🐛 Troubleshooting

### CORS Errors
- Make sure backend CORS is configured to allow `http://localhost:3000`
- Check `server/src/app.ts` CORS configuration

### 401 Unauthorized
- Make sure you're logged in
- Check that cookies are being sent (check browser DevTools → Network → Cookies)

### Network Errors
- Verify backend server is running on port 3001
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for detailed error messages

### Session Not Persisting
- Verify `withCredentials: true` is set in API client
- Check that cookies are being set (browser DevTools → Application → Cookies)

## 📚 API Documentation

See `src/lib/README.md` for detailed API function documentation.

