#!/bin/bash

# Production Start Script (Bash version)
# Starts both backend and frontend servers

# Default ports
SERVER_PORT=${SERVER_PORT:-3001}
WEB_PORT=${WEB_PORT:-3000}

# Parse arguments
for arg in "$@"; do
  case $arg in
    --server-port=*)
      SERVER_PORT="${arg#*=}"
      shift
      ;;
    --web-port=*)
      WEB_PORT="${arg#*=}"
      shift
      ;;
    --server-only)
      START_WEB=false
      shift
      ;;
    --web-only)
      START_SERVER=false
      shift
      ;;
  esac
done

START_SERVER=${START_SERVER:-true}
START_WEB=${START_WEB:-true}

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check if builds exist
if [ "$START_SERVER" = true ] && [ ! -d "server/dist" ]; then
  echo -e "${RED}Error: Backend not built. Run: npm run build${NC}"
  exit 1
fi

if [ "$START_WEB" = true ] && [ ! -d "web/.next" ]; then
  echo -e "${RED}Error: Frontend not built. Run: npm run build${NC}"
  exit 1
fi

# Function to cleanup on exit
cleanup() {
  echo -e "\n${YELLOW}🛑 Shutting down servers...${NC}"
  kill $SERVER_PID $WEB_PID 2>/dev/null || true
  exit 0
}

trap cleanup SIGINT SIGTERM

# Start backend server
if [ "$START_SERVER" = true ]; then
  echo -e "${YELLOW}🚀 Starting backend server on port $SERVER_PORT...${NC}"
  cd server
  PORT=$SERVER_PORT NODE_ENV=production node dist/server.js &
  SERVER_PID=$!
  cd ..
fi

# Start frontend server
if [ "$START_WEB" = true ]; then
  echo -e "${YELLOW}🌐 Starting frontend server on port $WEB_PORT...${NC}"
  cd web
  PORT=$WEB_PORT NODE_ENV=production npm start &
  WEB_PID=$!
  cd ..
fi

# Wait a bit for servers to start
sleep 2

# Display URLs
echo ""
echo -e "${CYAN}==================================================${NC}"
echo -e "${GREEN}✅ Application is running!${NC}"
if [ "$START_SERVER" = true ]; then
  echo -e "${BLUE}📡 Backend API: http://localhost:$SERVER_PORT${NC}"
fi
if [ "$START_WEB" = true ]; then
  echo -e "${BLUE}🌐 Frontend: http://localhost:$WEB_PORT${NC}"
fi
echo -e "${CYAN}==================================================${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all servers${NC}"
echo ""

# Wait for processes
wait

