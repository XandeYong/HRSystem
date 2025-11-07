# Production Deployment Guide

This guide will help you build and deploy the HR System to production.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database (running and accessible)
- npm or yarn package manager

## Quick Start

### 1. Build for Production

Build both frontend and backend:

```bash
npm run build
```

Or build individually:
```bash
npm run build:server  # Backend only
npm run build:web     # Frontend only
```

### 2. Configure Environment Variables

#### Backend Configuration (`server/.env`)

Create or update `server/.env`:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/ihub_agency?schema=public"

# Server
PORT=3001
NODE_ENV=production

# Security
SESSION_SECRET="your-very-secure-random-secret-key-change-this"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"
```

**Important**: 
- Use a strong, random `SESSION_SECRET` in production
- Update `FRONTEND_URL` to match your frontend domain
- Ensure database credentials are correct

#### Frontend Configuration (`web/.env.local`)

Create or update `web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Update this to match your backend API URL.

### 3. Start Production Servers

#### Option A: Start Both Servers (Recommended)

```bash
npm start
```

This will start:
- Backend on port 3001 (or `SERVER_PORT` env variable)
- Frontend on port 3000 (or `WEB_PORT` env variable)

#### Option B: Start Servers on Custom Ports

```bash
# Using environment variables
SERVER_PORT=4001 WEB_PORT=4000 npm start

# Or using command line arguments (Node.js script)
node scripts/start.js --server-port=4001 --web-port=4000
```

#### Option C: Start Servers Individually

**Backend only:**
```bash
npm run start:server
# Or
cd server
PORT=3001 NODE_ENV=production npm start
```

**Frontend only:**
```bash
npm run start:web
# Or
cd web
PORT=3000 NODE_ENV=production npm start
```

## Deployment Options

### Option 1: Single Server Deployment

Deploy both frontend and backend on the same server:

```bash
# Build everything
npm run build

# Start both services
npm start
```

### Option 2: Separate Servers

Deploy frontend and backend on different servers:

**Backend Server:**
```bash
cd server
npm install --production
npm run build
npm run prisma:generate
PORT=3001 NODE_ENV=production npm start
```

**Frontend Server:**
```bash
cd web
npm install --production
npm run build
PORT=3000 NODE_ENV=production npm start
```

**Important**: Update `FRONTEND_URL` in backend `.env` to match your frontend domain.

### Option 3: Using PM2 (Process Manager)

Install PM2 globally:
```bash
npm install -g pm2
```

Create `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [
    {
      name: 'hr-backend',
      cwd: './server',
      script: 'dist/server.js',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    },
    {
      name: 'hr-frontend',
      cwd: './web',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};
```

Start with PM2:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Setup PM2 to start on system boot
```

### Option 4: Using Docker

Create `Dockerfile.backend`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY server/package*.json ./
RUN npm ci --only=production

COPY server/ ./
RUN npm run build
RUN npm run prisma:generate

EXPOSE 3001

CMD ["node", "dist/server.js"]
```

Create `Dockerfile.frontend`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY web/package*.json ./
RUN npm ci --only=production

COPY web/ ./
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
# Backend
docker build -f Dockerfile.backend -t hr-backend .
docker run -p 3001:3001 --env-file server/.env hr-backend

# Frontend
docker build -f Dockerfile.frontend -t hr-frontend .
docker run -p 3000:3000 --env-file web/.env.local hr-frontend
```

### Option 5: Using Nginx Reverse Proxy

Configure Nginx to proxy requests:

```nginx
# /etc/nginx/sites-available/hr-system

# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Port Configuration

### Default Ports
- Backend: `3001`
- Frontend: `3000`

### Change Backend Port

Set `PORT` environment variable in `server/.env`:
```env
PORT=4001
```

Or use command line:
```bash
PORT=4001 npm run start:server
```

### Change Frontend Port

Set `PORT` environment variable:
```bash
PORT=4000 npm run start:web
```

Or modify `web/package.json`:
```json
{
  "scripts": {
    "start": "next start -p 4000"
  }
}
```

## Health Checks

Check if services are running:

**Backend:**
```bash
curl http://localhost:3001/api/health
```

**Frontend:**
```bash
curl http://localhost:3000
```

## Troubleshooting

### Build Fails

1. **Check Node.js version:**
   ```bash
   node --version  # Should be v18+
   ```

2. **Clear node_modules and rebuild:**
   ```bash
   rm -rf node_modules server/node_modules web/node_modules
   npm run install:all
   npm run build
   ```

### Server Won't Start

1. **Check if port is in use:**
   ```bash
   # Windows
   netstat -ano | findstr :3001
   
   # Linux/Mac
   lsof -i :3001
   ```

2. **Check environment variables:**
   ```bash
   # Verify .env files exist and are configured
   cat server/.env
   cat web/.env.local
   ```

3. **Check database connection:**
   ```bash
   # Test PostgreSQL connection
   psql -h localhost -U username -d ihub_agency
   ```

### Database Connection Errors

1. Verify `DATABASE_URL` in `server/.env`
2. Ensure PostgreSQL is running
3. Check database user permissions
4. Verify network/firewall settings

### CORS Errors

Update `FRONTEND_URL` in `server/.env` to match your frontend URL exactly.

## Security Checklist

- [ ] Change `SESSION_SECRET` to a strong random string
- [ ] Use environment-specific database credentials
- [ ] Enable HTTPS in production
- [ ] Set secure session cookie options
- [ ] Configure CORS properly
- [ ] Keep dependencies updated
- [ ] Use a reverse proxy (Nginx) for SSL termination
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Use environment variables for all secrets

## Monitoring

Consider setting up:
- Application monitoring (e.g., PM2 monitoring, New Relic)
- Error tracking (e.g., Sentry)
- Log aggregation (e.g., ELK stack, CloudWatch)
- Database monitoring
- Uptime monitoring

## Next Steps

1. Set up SSL certificates (Let's Encrypt)
2. Configure domain names
3. Set up automated backups
4. Configure monitoring and alerts
5. Set up CI/CD pipeline
6. Review and optimize performance

