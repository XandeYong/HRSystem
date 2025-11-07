#!/bin/bash

# HR System Setup Script
# This script helps automate the setup process for the HR System

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored output
print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_header() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
check_prerequisites() {
    print_header "Checking Prerequisites"
    
    local missing=0
    
    if ! command_exists node; then
        print_error "Node.js is not installed. Please install Node.js v18 or higher."
        missing=1
    else
        local node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$node_version" -lt 18 ]; then
            print_error "Node.js version is too old. Please install Node.js v18 or higher."
            missing=1
        else
            print_success "Node.js $(node -v) is installed"
        fi
    fi
    
    if ! command_exists npm; then
        print_error "npm is not installed."
        missing=1
    else
        print_success "npm $(npm -v) is installed"
    fi
    
    if ! command_exists psql; then
        print_warning "PostgreSQL client (psql) is not installed. You'll need to set up the database manually."
    else
        print_success "PostgreSQL client is installed"
    fi
    
    if [ $missing -eq 1 ]; then
        print_error "Please install missing prerequisites and run this script again."
        exit 1
    fi
}

# Setup database
setup_database() {
    print_header "Database Setup"
    
    if ! command_exists psql; then
        print_warning "psql not found. Skipping database setup."
        print_info "Please set up the database manually:"
        echo "  1. Create database: createdb ihub_agency"
        echo "  2. Run schema: psql -d ihub_agency -f database/schema.sql"
        return
    fi
    
    read -p "Do you want to set up the database now? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Skipping database setup. You can set it up manually later."
        return
    fi
    
    print_info "Setting up PostgreSQL database..."
    
    # Check if database exists
    if sudo -u postgres psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw ihub_agency || \
       psql -U postgres -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw ihub_agency; then
        print_warning "Database 'ihub_agency' already exists."
        read -p "Do you want to recreate it? (WARNING: This will delete all data) (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_info "Dropping existing database..."
            sudo -u postgres dropdb ihub_agency 2>/dev/null || dropdb -U postgres ihub_agency 2>/dev/null || true
        else
            print_info "Using existing database."
            return
        fi
    fi
    
    print_info "Creating database 'ihub_agency'..."
    sudo -u postgres createdb ihub_agency || {
        print_error "Failed to create database. Trying with password authentication..."
        createdb -U postgres ihub_agency || {
            print_error "Database creation failed. Please create it manually."
            return 1
        }
    }
    
    print_info "Running schema.sql..."
    # Use input redirection to avoid permission issues with -f flag
    sudo -u postgres psql -d ihub_agency < database/schema.sql || {
        print_error "Failed to run schema. Trying with password authentication..."
        psql -U postgres -d ihub_agency < database/schema.sql || {
            print_error "Schema execution failed. Please run it manually."
            return 1
        }
    }
    
    print_success "Database setup completed!"
    
    read -p "Do you want to create database users? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_warning "Please edit database/create_app_user.sql and database/create_admin_user.sql to set secure passwords!"
        read -p "Press Enter after you've updated the passwords..."
        
        print_info "Creating application user..."
        sudo -u postgres psql -d ihub_agency -f database/create_app_user.sql || \
        psql -U postgres -d ihub_agency -f database/create_app_user.sql
        
        print_info "Creating admin user..."
        sudo -u postgres psql -d ihub_agency -f database/create_admin_user.sql || \
        psql -U postgres -d ihub_agency -f database/create_admin_user.sql
        
        print_success "Database users created!"
    fi
}

# Setup backend
setup_backend() {
    print_header "Backend Setup"
    
    cd server
    
    print_info "Installing backend dependencies..."
    npm install
    
    if [ ! -f .env ]; then
        print_info "Creating .env file from .env.example..."
        if [ -f .env.example ]; then
            cp .env.example .env
            print_warning "Please edit server/.env and update DATABASE_URL and SESSION_SECRET!"
        else
            print_error ".env.example not found. Creating basic .env file..."
            cat > .env << EOF
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ihub_agency?schema=public"
PORT=3001
NODE_ENV=development
SESSION_SECRET=change-this-to-a-random-secure-string
FRONTEND_URL=http://localhost:3000
EOF
            print_warning "Created basic .env file. Please update it with your database credentials!"
        fi
    else
        print_info ".env file already exists. Skipping..."
    fi
    
    print_info "Generating Prisma Client..."
    npm run prisma:generate
    
    print_success "Backend setup completed!"
    cd ..
}

# Setup frontend
setup_frontend() {
    print_header "Frontend Setup"
    
    cd web
    
    print_info "Installing frontend dependencies..."
    npm install
    
    if [ ! -f .env.local ]; then
        print_info "Creating .env.local file..."
        cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3001
EOF
        print_success "Created .env.local file"
    else
        print_info ".env.local file already exists. Skipping..."
    fi
    
    print_success "Frontend setup completed!"
    cd ..
}

# Main setup function
main() {
    print_header "HR System Setup"
    
    print_info "Starting setup process..."
    echo ""
    
    check_prerequisites
    echo ""
    
    setup_database
    echo ""
    
    setup_backend
    echo ""
    
    setup_frontend
    echo ""
    
    print_header "Setup Complete!"
    print_success "All components have been set up successfully!"
    echo ""
    print_info "Next steps:"
    echo "  1. Edit server/.env and update DATABASE_URL and SESSION_SECRET"
    echo "  2. Start the backend server: cd server && npm run dev"
    echo "  3. Start the frontend server: cd web && npm run dev"
    echo ""
    print_info "Backend will run on: http://localhost:3001"
    print_info "Frontend will run on: http://localhost:3000"
    echo ""
}

# Run main function
main

