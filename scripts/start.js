#!/usr/bin/env node

/**
 * Production Start Script
 * Starts both backend and frontend servers
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Parse command line arguments
const args = process.argv.slice(2);
const serverPort = process.env.SERVER_PORT || args.find(arg => arg.startsWith('--server-port='))?.split('=')[1] || '3001';
const webPort = process.env.WEB_PORT || args.find(arg => arg.startsWith('--web-port='))?.split('=')[1] || '3000';
const startServer = !args.includes('--web-only');
const startWeb = !args.includes('--server-only');

// Check if builds exist
const serverDist = path.join(process.cwd(), 'server', 'dist');
const webDist = path.join(process.cwd(), 'web', '.next');

if (startServer && !fs.existsSync(serverDist)) {
  log('Error: Backend not built. Run: npm run build', 'red');
  process.exit(1);
}

if (startWeb && !fs.existsSync(webDist)) {
  log('Error: Frontend not built. Run: npm run build', 'red');
  process.exit(1);
}

// Set environment variables
process.env.PORT = serverPort;
process.env.NODE_ENV = 'production';

const processes = [];

// Start backend server
if (startServer) {
  log(`\n🚀 Starting backend server on port ${serverPort}...`, 'yellow');
  const serverProcess = spawn('node', ['dist/server.js'], {
    cwd: path.join(process.cwd(), 'server'),
    stdio: 'inherit',
    env: { ...process.env, PORT: serverPort, NODE_ENV: 'production' },
    shell: true
  });

  serverProcess.on('error', (error) => {
    log(`Backend error: ${error.message}`, 'red');
  });

  processes.push({ name: 'Backend', process: serverProcess, port: serverPort });
}

// Start frontend server
if (startWeb) {
  // Set PORT for Next.js
  process.env.PORT = webPort;
  
  log(`\n🌐 Starting frontend server on port ${webPort}...`, 'yellow');
  const webProcess = spawn('npm', ['start'], {
    cwd: path.join(process.cwd(), 'web'),
    stdio: 'inherit',
    env: { ...process.env, PORT: webPort, NODE_ENV: 'production' },
    shell: true
  });

  webProcess.on('error', (error) => {
    log(`Frontend error: ${error.message}`, 'red');
  });

  processes.push({ name: 'Frontend', process: webProcess, port: webPort });
}

// Display URLs
setTimeout(() => {
  log('\n' + '='.repeat(50), 'cyan');
  log('✅ Application is running!', 'green');
  if (startServer) {
    log(`📡 Backend API: http://localhost:${serverPort}`, 'blue');
  }
  if (startWeb) {
    log(`🌐 Frontend: http://localhost:${webPort}`, 'blue');
  }
  log('='.repeat(50), 'cyan');
  log('\nPress Ctrl+C to stop all servers\n', 'yellow');
}, 2000);

// Handle graceful shutdown
process.on('SIGINT', () => {
  log('\n\n🛑 Shutting down servers...', 'yellow');
  processes.forEach(({ name, process: proc }) => {
    proc.kill('SIGTERM');
  });
  setTimeout(() => {
    process.exit(0);
  }, 1000);
});

process.on('SIGTERM', () => {
  log('\n\n🛑 Shutting down servers...', 'yellow');
  processes.forEach(({ name, process: proc }) => {
    proc.kill('SIGTERM');
  });
  setTimeout(() => {
    process.exit(0);
  }, 1000);
});

