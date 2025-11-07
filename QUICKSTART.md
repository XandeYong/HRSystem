# Quick Start Guide

Get your HR System up and running in minutes!

## Option 1: Automated Setup (Recommended)

Run the setup script:

```bash
cd /home/ubuntu/HRSystem
./setup.sh
```

The script will:
- Check prerequisites (Node.js, npm, PostgreSQL)
- Set up the database (optional)
- Install backend dependencies
- Install frontend dependencies
- Create environment files
- Generate Prisma Client

## Option 2: Manual Setup

### Step 1: Database Setup

```bash
# Create database (use sudo on Linux)
sudo -u postgres createdb ihub_agency

# Run schema (use sudo on Linux with input redirection)
cd database
sudo -u postgres psql -d ihub_agency < schema.sql
```

**Note**: On Linux, PostgreSQL uses "peer" authentication, so you need to use `sudo -u postgres` to run commands as the postgres user. Use input redirection (`<`) instead of `-f` flag to avoid permission issues.

### Step 2: Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run prisma:generate
```

**Important**: Update `server/.env`:
- `DATABASE_URL` - Your PostgreSQL connection string
- `SESSION_SECRET` - A random secure string

### Step 3: Frontend Setup

```bash
cd ../web
npm install
# .env.local is optional - defaults to http://localhost:3001
```

### Step 4: Start Servers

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

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## Troubleshooting

### Database Connection Error

Check your `DATABASE_URL` in `server/.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/ihub_agency?schema=public"
```

### Port Already in Use

Change ports in:
- Backend: `PORT` in `server/.env`
- Frontend: Modify `"dev"` script in `web/package.json`

### Prisma Client Error

```bash
cd server
npm run prisma:generate
```

## Next Steps

1. Create admin/employee accounts (see `database/seed_data.sql` or use `tools/` utilities)
2. Log in and start using the system!
3. Read the full documentation in `README.md`

