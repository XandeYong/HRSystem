# Quick Deployment Guide

## Build and Deploy in 3 Steps

### Step 1: Build for Production

```bash
npm run build
```

This will:
- Install dependencies for both frontend and backend
- Build the TypeScript backend to JavaScript
- Generate Prisma Client
- Build the Next.js frontend for production

### Step 2: Configure Environment Variables

**Backend** (`server/.env`):
```env
DATABASE_URL="postgresql://username:password@localhost:5432/ihub_agency?schema=public"
PORT=3001
NODE_ENV=production
SESSION_SECRET="your-secure-secret-key"
FRONTEND_URL="http://localhost:3000"
```

**Frontend** (`web/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Step 3: Start Production Servers

**Start both servers:**
```bash
npm start
```

**Start on custom ports:**
```bash
# Windows PowerShell
$env:SERVER_PORT=4001; $env:WEB_PORT=4000; npm start

# Linux/Mac
SERVER_PORT=4001 WEB_PORT=4000 npm start
```

**Start servers individually:**
```bash
npm run start:server  # Backend only (port 3001)
npm run start:web     # Frontend only (port 3000)
```

## Access Your Application

- **Frontend**: http://localhost:3000 (or your custom port)
- **Backend API**: http://localhost:3001 (or your custom port)
- **Health Check**: http://localhost:3001/api/health

## Available Commands

```bash
# Build
npm run build              # Build both
npm run build:server       # Build backend only
npm run build:web          # Build frontend only

# Start
npm start                  # Start both servers
npm run start:server       # Start backend only
npm run start:web          # Start frontend only

# Install dependencies
npm run install:all        # Install all dependencies
npm run install:server     # Install backend dependencies
npm run install:web        # Install frontend dependencies
```

## Troubleshooting

**Port already in use?**
- Change `PORT` in `server/.env` for backend
- Use `PORT=4000 npm run start:web` for frontend

**Build fails?**
- Ensure Node.js v18+ is installed
- Check database connection in `server/.env`
- Run `npm run prisma:generate` manually

**Need more details?**
See `DEPLOYMENT.md` for comprehensive deployment options including PM2, Docker, and Nginx.

