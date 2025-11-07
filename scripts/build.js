#!/usr/bin/env node

/**
 * Production Build Script
 * Builds both backend and frontend for production deployment
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting production build...\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function exec(command, cwd = process.cwd()) {
  try {
    log(`Running: ${command}`, 'blue');
    execSync(command, { 
      cwd, 
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'production' }
    });
    return true;
  } catch (error) {
    log(`Error: ${error.message}`, 'red');
    return false;
  }
}

// Check if directories exist
const serverDir = path.join(process.cwd(), 'server');
const webDir = path.join(process.cwd(), 'web');

if (!fs.existsSync(serverDir)) {
  log('Error: server directory not found', 'red');
  process.exit(1);
}

if (!fs.existsSync(webDir)) {
  log('Error: web directory not found', 'red');
  process.exit(1);
}

// Build backend
log('\n📦 Building backend...', 'yellow');
if (!exec('npm install', serverDir)) {
  log('Failed to install backend dependencies', 'red');
  process.exit(1);
}

if (!exec('npm run build', serverDir)) {
  log('Failed to build backend', 'red');
  process.exit(1);
}

// Generate Prisma Client
log('\n🔧 Generating Prisma Client...', 'yellow');
if (!exec('npm run prisma:generate', serverDir)) {
  log('Failed to generate Prisma Client', 'red');
  process.exit(1);
}

// Build frontend
log('\n🌐 Building frontend...', 'yellow');
if (!exec('npm install', webDir)) {
  log('Failed to install frontend dependencies', 'red');
  process.exit(1);
}

if (!exec('npm run build', webDir)) {
  log('Failed to build frontend', 'red');
  process.exit(1);
}

log('\n✅ Production build completed successfully!', 'green');
log('\nNext steps:', 'blue');
log('1. Ensure your .env files are configured:', 'blue');
log('   - server/.env (DATABASE_URL, PORT, SESSION_SECRET, etc.)', 'blue');
log('   - web/.env.local (NEXT_PUBLIC_API_URL)', 'blue');
log('2. Run: npm start', 'blue');
log('   Or use: npm run start:server (backend only)', 'blue');
log('   Or use: npm run start:web (frontend only)', 'blue');

