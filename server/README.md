# iHub Agency HR System - Backend API

Express.js backend API server for the iHub Agency HR System.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Session-based (express-session with PostgreSQL store)
- **Language**: TypeScript

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- Database `ihub_agency` created and schema applied

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DATABASE_URL="postgresql://ihub_agency_app:app@localhost:5432/ihub_agency?schema=public"
PORT=3001
NODE_ENV=development
SESSION_SECRET=your-secret-key-change-this-in-production
FRONTEND_URL=http://localhost:3000
```

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3001`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server (requires build first)
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:db:pull` - Pull schema from database (if needed)
- `npm run prisma:studio` - Open Prisma Studio GUI

## API Endpoints

### Authentication
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/employee/login` - Employee login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Admin Routes (require admin authentication)
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `GET /api/admin/attendance` - List attendance records
- `POST /api/admin/attendance` - Create attendance record
- `PUT /api/admin/attendance/:id` - Update attendance record
- `DELETE /api/admin/attendance/:id` - Delete attendance record
- `GET /api/admin/employees` - List employees
- `GET /api/admin/employees/:id` - Get employee details
- `POST /api/admin/employees` - Create employee
- `PUT /api/admin/employees/:id` - Update employee
- `DELETE /api/admin/employees/:id` - Delete employee
- `GET /api/admin/departments` - List departments
- `POST /api/admin/departments` - Create department
- `PUT /api/admin/departments/:id` - Update department
- `DELETE /api/admin/departments/:id` - Delete department
- `GET /api/admin/leave-requests` - List leave requests
- `PUT /api/admin/leave-requests/:id` - Approve/reject leave request
- `GET /api/admin/leave-policies` - List leave policies
- `POST /api/admin/leave-policies` - Create leave policy
- `PUT /api/admin/leave-policies/:id` - Update leave policy
- `GET /api/admin/settings` - Get company settings
- `PUT /api/admin/settings` - Update company settings

### Employee Routes (require employee authentication)
- `GET /api/employee/dashboard` - Employee dashboard data
- `GET /api/employee/profile` - Get profile
- `PUT /api/employee/profile` - Update profile
- `GET /api/employee/leave/types` - Get available leave types
- `GET /api/employee/leave/balance` - Get leave balance
- `POST /api/employee/leave/request` - Submit leave request
- `GET /api/employee/history` - Get leave history

## Project Structure

```
server/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── prisma/
│   └── schema.prisma    # Prisma schema
├── .env                 # Environment variables (gitignored)
├── .env.example         # Environment variables template
├── package.json
└── tsconfig.json
```

## Security Features

- Session-based authentication with httpOnly cookies
- Password hashing with bcrypt
- CORS configuration
- Helmet security headers
- Input validation with express-validator
- Role-based access control (admin/employee)

## Database Connection

The server uses Prisma ORM to connect to PostgreSQL. Make sure:

1. Database `ihub_agency` exists
2. Schema has been applied (run `database/schema.sql`)
3. Application user `ihub_agency_app` has been created with proper permissions
4. `DATABASE_URL` in `.env` matches your database credentials

## Development Notes

- The server runs on port 3001 by default
- CORS is configured to allow requests from `http://localhost:3000` (frontend)
- Sessions are stored in PostgreSQL using `connect-pg-simple`
- All timestamps are in UTC (handled by Prisma)

## Troubleshooting

### Prisma Client not generated
Run `npm run prisma:generate` after installing dependencies.

### Database connection errors
- Verify `DATABASE_URL` in `.env` is correct
- Ensure PostgreSQL is running
- Check database user permissions

### Session store errors
- Ensure `connect-pg-simple` can create the session table
- Check database user has CREATE TABLE permission

