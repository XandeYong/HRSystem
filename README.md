# HR System - Complete Setup Guide

A full-stack HR Management System built with React Next.js, Node Express.js, and PostgreSQL.

## Tech Stack

- **Frontend**: React 19.2.0 + Next.js 16.0.1 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express.js + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Session-based with express-session

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** or **yarn** package manager
- **Git** (optional, for version control)

## Quick Start

### 1. Clone/Download the Project

```bash
cd /home/ubuntu/HRSystem
```

### 2. Database Setup

#### Step 1: Create PostgreSQL Database

```bash
# Login to PostgreSQL as superuser
sudo -u postgres psql

# Create the database
CREATE DATABASE ihub_agency;

# Exit PostgreSQL
\q
```

#### Step 2: Run Database Schema

**On Linux systems**, use `sudo -u postgres` to run as the postgres user:

```bash
cd database
sudo -u postgres psql -d ihub_agency < schema.sql
```

**Alternative methods**:

```bash
# Method 1: Using input redirection (recommended for Linux)
cd database
sudo -u postgres psql -d ihub_agency < schema.sql

# Method 2: Using -f flag (if postgres user has directory access)
sudo -u postgres psql -d ihub_agency -f schema.sql

# Method 3: Switch to postgres user first
sudo su - postgres
psql -d ihub_agency < /home/ubuntu/HRSystem/database/schema.sql
exit

# Method 4: Using password authentication (if configured)
psql -U postgres -d ihub_agency -f schema.sql
```

#### Step 3: (Optional) Create Database Users

For production, create separate database users:

```bash
cd database

# Edit the password in create_app_user.sql first!
sudo -u postgres psql -d ihub_agency < create_app_user.sql

# Edit the password in create_admin_user.sql first!
sudo -u postgres psql -d ihub_agency < create_admin_user.sql
```

**Note**: If you skip this step, use your PostgreSQL superuser credentials in the `.env` file.

### 3. Backend Setup

#### Step 1: Install Dependencies

```bash
cd ../server
npm install
```

#### Step 2: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your database credentials
nano .env  # or use your preferred editor
```

Update the following variables in `.env`:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ihub_agency?schema=public"
PORT=3001
NODE_ENV=development
SESSION_SECRET=your-secret-key-change-this-in-production
FRONTEND_URL=http://localhost:3000
```

**Important**: 
- Replace `username` and `password` with your PostgreSQL credentials
- Change `SESSION_SECRET` to a random secure string
- If you created the app user, use: `postgresql://ihub_agency_app:your_password@localhost:5432/ihub_agency?schema=public`

#### Step 3: Generate Prisma Client

```bash
npm run prisma:generate
```

#### Step 4: Start Backend Server

```bash
npm run dev
```

The backend API will be available at `http://localhost:3001`

### 4. Frontend Setup

#### Step 1: Install Dependencies

Open a new terminal window:

```bash
cd /home/ubuntu/HRSystem/web
npm install
```

#### Step 2: Configure Environment Variables (if needed)

```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local if you need to change API URL
nano .env.local
```

Default configuration:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### Step 3: Start Frontend Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Project Structure

```
HRSystem/
├── database/           # PostgreSQL schema and setup scripts
│   ├── schema.sql      # Main database schema
│   ├── seed_data.sql   # Seed data (optional)
│   └── README.md       # Database documentation
├── server/             # Express.js backend API
│   ├── src/            # Source code
│   ├── prisma/         # Prisma schema
│   ├── .env.example    # Environment variables template
│   └── README.md       # Backend documentation
├── web/                # Next.js frontend
│   ├── src/            # Source code
│   ├── .env.example    # Environment variables template
│   └── README.md       # Frontend documentation
├── tools/              # Utility tools
│   └── README.md       # Tools documentation
└── README.md           # This file
```

## Development Workflow

### Running Both Servers

You'll need two terminal windows:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd web
npm run dev
```

### Available Scripts

#### Backend (server/)
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:studio` - Open Prisma Studio GUI

#### Frontend (web/)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## API Endpoints

### Authentication
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/employee/login` - Employee login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Admin Routes (require admin authentication)
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `GET /api/admin/employees` - List employees
- `POST /api/admin/employees` - Create employee
- `GET /api/admin/attendance` - List attendance records
- `GET /api/admin/leave-requests` - List leave requests
- And more... (see `server/README.md` for complete list)

### Employee Routes (require employee authentication)
- `GET /api/employee/dashboard` - Employee dashboard
- `GET /api/employee/profile` - Get profile
- `POST /api/employee/leave/request` - Submit leave request
- And more... (see `server/README.md` for complete list)

## Default Credentials

After setting up the database, you'll need to create admin/employee accounts. Check the `database/seed_data.sql` file or use the tools in the `tools/` directory to generate password hashes.

## Troubleshooting

### Database Connection Issues

1. **Verify PostgreSQL is running:**
   ```bash
   sudo systemctl status postgresql
   ```

2. **Check database exists:**
   ```bash
   sudo -u postgres psql -l | grep ihub_agency
   ```

3. **Peer Authentication Failed Error:**
   If you see "Peer authentication failed for user postgres", use `sudo -u postgres`:
   ```bash
   # Instead of: psql -U postgres -d ihub_agency -f schema.sql
   # Use: sudo -u postgres psql -d ihub_agency < schema.sql
   # Note: Use input redirection (<) instead of -f flag to avoid permission issues
   ```

4. **Verify DATABASE_URL in `.env`:**
   - Check username, password, host, port, and database name
   - Ensure the user has proper permissions

### Prisma Issues

1. **Prisma Client not generated:**
   ```bash
   cd server
   npm run prisma:generate
   ```

2. **Schema out of sync:**
   ```bash
   cd server
   npm run prisma:db:pull
   npm run prisma:generate
   ```

### Port Already in Use

If port 3000 or 3001 is already in use:

**Backend:** Change `PORT` in `server/.env`
**Frontend:** Change port in `web/package.json` scripts:
```json
"dev": "next dev -p 3002"
```

### CORS Issues

Ensure `FRONTEND_URL` in `server/.env` matches your frontend URL (default: `http://localhost:3000`)

## Production Deployment

### Backend

1. Build the TypeScript code:
   ```bash
   cd server
   npm run build
   ```

2. Set `NODE_ENV=production` in `.env`

3. Start with PM2 or similar:
   ```bash
   npm start
   ```

### Frontend

1. Build the Next.js app:
   ```bash
   cd web
   npm run build
   ```

2. Start production server:
   ```bash
   npm start
   ```

Or deploy to Vercel, Netlify, or similar platforms.

## Security Notes

- **Never commit `.env` files** - They contain sensitive credentials
- Change `SESSION_SECRET` to a strong random string in production
- Use environment-specific database credentials
- Enable HTTPS in production
- Regularly update dependencies for security patches

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Support

For detailed documentation on each component:
- Backend: See `server/README.md`
- Database: See `database/README.md`
- Frontend: See `web/README.md`

## License

[Add your license here]

