#!/bin/bash

# Production Build Script (Bash version)
# Builds both backend and frontend for production deployment

set -e  # Exit on error

echo "🚀 Starting production build..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Build backend
echo -e "${YELLOW}📦 Building backend...${NC}"
cd server
npm install
npm run build
npm run prisma:generate
cd ..

# Build frontend
echo -e "${YELLOW}🌐 Building frontend...${NC}"
cd web
npm install
npm run build
cd ..

echo ""
echo -e "${GREEN}✅ Production build completed successfully!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo -e "${BLUE}1. Ensure your .env files are configured:${NC}"
echo -e "${BLUE}   - server/.env (DATABASE_URL, PORT, SESSION_SECRET, etc.)${NC}"
echo -e "${BLUE}   - web/.env.local (NEXT_PUBLIC_API_URL)${NC}"
echo -e "${BLUE}2. Run: npm start${NC}"
echo -e "${BLUE}   Or use: npm run start:server (backend only)${NC}"
echo -e "${BLUE}   Or use: npm run start:web (frontend only)${NC}"

