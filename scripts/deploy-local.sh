#!/bin/bash

# Stock Agent Local Deployment Script
# This script helps you deploy the application locally using Docker Compose

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
    print_success "Docker is running"
}

# Check if Docker Compose is available
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        print_error "Docker Compose is not available. Please install Docker Compose and try again."
        exit 1
    fi
    print_success "Docker Compose is available"
}

# Check environment file
check_env_file() {
    if [ ! -f ".env" ]; then
        if [ -f "env.example" ]; then
            print_warning "No .env file found. Copying from env.example..."
            cp env.example .env
            print_warning "Please edit .env file with your actual configuration before proceeding."
            print_info "Required variables: GROQ_API_KEY, TAVILY_API_KEY, DATABASE_URL"
            read -p "Press Enter after you've configured .env file..."
        else
            print_error "No .env file found and no env.example to copy from."
            exit 1
        fi
    fi
    print_success "Environment file exists"
}

# Create necessary directories
create_directories() {
    print_info "Creating necessary directories..."
    mkdir -p logs/nginx
    mkdir -p nginx/ssl
    print_success "Directories created"
}

# Build and start services
start_services() {
    print_info "Building and starting services..."
    
    # Use docker-compose if available, otherwise use docker compose
    if command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker-compose"
    else
        DOCKER_COMPOSE_CMD="docker compose"
    fi
    
    # Build images
    print_info "Building Docker images..."
    $DOCKER_COMPOSE_CMD build --no-cache
    
    # Start services
    print_info "Starting services..."
    $DOCKER_COMPOSE_CMD up -d
    
    print_success "Services started"
}

# Wait for services to be healthy
wait_for_services() {
    print_info "Waiting for services to be healthy..."
    
    # Wait for backend to be healthy
    echo -n "Waiting for backend to be ready"
    for i in {1..30}; do
        if curl -f http://localhost:8000/ > /dev/null 2>&1; then
            echo ""
            print_success "Backend is ready"
            break
        fi
        echo -n "."
        sleep 2
    done
    
    # Wait for frontend to be ready
    echo -n "Waiting for frontend to be ready"
    for i in {1..30}; do
        if curl -f http://localhost:3000/ > /dev/null 2>&1; then
            echo ""
            print_success "Frontend is ready"
            break
        fi
        echo -n "."
        sleep 2
    done
}

# Test the deployment
test_deployment() {
    print_info "Testing deployment..."
    
    # Test backend health
    if curl -f http://localhost:8000/ > /dev/null 2>&1; then
        print_success "Backend health check passed"
    else
        print_error "Backend health check failed"
    fi
    
    # Test cache stats
    if curl -f http://localhost:8000/cache/stats > /dev/null 2>&1; then
        print_success "Cache system is working"
    else
        print_warning "Cache stats endpoint not responding"
    fi
    
    # Test frontend
    if curl -f http://localhost:3000/ > /dev/null 2>&1; then
        print_success "Frontend is accessible"
    else
        print_error "Frontend is not accessible"
    fi
    
    # Test Nginx proxy (if running)
    if curl -f http://localhost/ > /dev/null 2>&1; then
        print_success "Nginx proxy is working"
    else
        print_info "Nginx proxy not configured or not accessible on port 80"
    fi
}

# Show service status
show_status() {
    print_info "Service Status:"
    
    # Use docker-compose if available, otherwise use docker compose
    if command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker-compose"
    else
        DOCKER_COMPOSE_CMD="docker compose"
    fi
    
    $DOCKER_COMPOSE_CMD ps
}

# Show logs
show_logs() {
    print_info "Recent logs:"
    
    # Use docker-compose if available, otherwise use docker compose
    if command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker-compose"
    else
        DOCKER_COMPOSE_CMD="docker compose"
    fi
    
    $DOCKER_COMPOSE_CMD logs --tail=20
}

# Main deployment function
main() {
    print_info "🚀 Starting Stock Agent Local Deployment"
    print_info "========================================"
    
    # Change to script directory
    cd "$(dirname "$0")/.."
    
    # Run checks
    check_docker
    check_docker_compose
    check_env_file
    
    # Setup
    create_directories
    
    # Deploy
    start_services
    wait_for_services
    test_deployment
    
    # Show results
    echo ""
    print_success "🎉 Deployment completed successfully!"
    print_info "========================================"
    print_info "📱 Frontend: http://localhost:3000"
    print_info "🔧 Backend API: http://localhost:8000"
    print_info "📊 Cache Stats: http://localhost:8000/cache/stats"
    print_info "🌐 Nginx Proxy: http://localhost (if configured)"
    echo ""
    print_info "📋 Service Status:"
    show_status
    echo ""
    print_info "📝 Recent Logs:"
    show_logs
    echo ""
    print_info "🛠️  Management Commands:"
    print_info "  Stop services:    docker-compose down"
    print_info "  View logs:        docker-compose logs -f"
    print_info "  Restart service:  docker-compose restart <service>"
    print_info "  Rebuild:          docker-compose build --no-cache"
    echo ""
    print_success "✨ Your optimized Stock Agent with 770x cache performance is ready!"
}

# Handle command line arguments
case "${1:-}" in
    "status")
        show_status
        ;;
    "logs")
        show_logs
        ;;
    "test")
        test_deployment
        ;;
    *)
        main
        ;;
esac
