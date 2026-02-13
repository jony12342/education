#!/bin/bash

# 智慧教育平台 - 部署脚本
# Smart Education Platform - Deployment Script

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    print_info "Docker is installed"
}

# Check if Docker Compose is installed
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    print_info "Docker Compose is installed"
}

# Create necessary directories
create_directories() {
    print_info "Creating necessary directories..."
    mkdir -p uploads
    mkdir -p logs
    mkdir -p docker/mysql
    mkdir -p docker/redis
    mkdir -p docker/nginx/ssl
    print_info "Directories created"
}

# Set up environment variables
setup_env() {
    if [ ! -f .env ]; then
        print_warn ".env file not found. Creating from .env.example..."
        cp .env.example .env
        print_warn "Please edit .env file with your configuration before continuing."
        exit 1
    fi
    print_info "Environment variables loaded from .env"
}

# Build Docker images
build_images() {
    print_info "Building Docker images..."
    docker-compose build
    print_info "Docker images built successfully"
}

# Start services
start_services() {
    print_info "Starting services..."
    docker-compose up -d
    print_info "Services started"

    # Show running containers
    print_info "Running containers:"
    docker-compose ps
}

# Stop services
stop_services() {
    print_info "Stopping services..."
    docker-compose down
    print_info "Services stopped"
}

# Restart services
restart_services() {
    print_info "Restarting services..."
    docker-compose restart
    print_info "Services restarted"
}

# Show logs
show_logs() {
    service=${1:-}
    if [ -z "$service" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$service"
    fi
}

# Database migration
run_migrations() {
    print_info "Running database migrations..."
    docker-compose exec backend alembic upgrade head
    print_info "Migrations completed"
}

# Create database backup
backup_database() {
    backup_dir="backups"
    mkdir -p "$backup_dir"

    timestamp=$(date +%Y%m%d_%H%M%S)
    backup_file="$backup_dir/db_backup_$timestamp.sql"

    print_info "Creating database backup..."
    docker-compose exec mysql mysqldump -u root -p"${DB_PASSWORD}" education_platform > "$backup_file"
    print_info "Backup saved to: $backup_file"
}

# Restore database
restore_database() {
    backup_file=$1

    if [ -z "$backup_file" ]; then
        print_error "Please provide backup file path"
        echo "Usage: ./deploy.sh restore <backup_file>"
        exit 1
    fi

    if [ ! -f "$backup_file" ]; then
        print_error "Backup file not found: $backup_file"
        exit 1
    fi

    print_warn "This will restore the database from: $backup_file"
    read -p "Are you sure? (yes/no): " confirm

    if [ "$confirm" != "yes" ]; then
        print_info "Restore cancelled"
        exit 0
    fi

    print_info "Restoring database..."
    docker-compose exec -T mysql mysql -u root -p"${DB_PASSWORD}" education_platform < "$backup_file"
    print_info "Database restored"
}

# Clean up
cleanup() {
    print_info "Cleaning up..."
    docker-compose down -v
    docker system prune -f
    print_info "Cleanup completed"
}

# Health check
health_check() {
    print_info "Checking service health..."

    # Check backend
    if curl -f http://localhost:8000/health &> /dev/null; then
        print_info "Backend: ✓ Healthy"
    else
        print_error "Backend: ✗ Unhealthy"
    fi

    # Check MySQL
    if docker-compose exec mysql mysqladmin ping -h localhost &> /dev/null; then
        print_info "MySQL: ✓ Healthy"
    else
        print_error "MySQL: ✗ Unhealthy"
    fi

    # Check Redis
    if docker-compose exec redis redis-cli ping &> /dev/null; then
        print_info "Redis: ✓ Healthy"
    else
        print_error "Redis: ✗ Unhealthy"
    fi
}

# Show help
show_help() {
    cat << EOF
智慧教育平台 - 部署脚本
Smart Education Platform - Deployment Script

Usage: ./deploy.sh [COMMAND] [OPTIONS]

Commands:
    build           Build Docker images
    start           Start all services
    stop            Stop all services
    restart         Restart all services
    logs [SERVICE]  Show logs for all services or specific service
    status          Show status of all services
    migrate         Run database migrations
    backup          Backup database
    restore <file>  Restore database from backup
    cleanup         Stop and remove all containers and volumes
    health          Check health of all services
    help            Show this help message

Services:
    backend         Backend API service
    mysql           MySQL database
    redis           Redis cache
    celery_worker   Celery worker
    celery_beat    Celery beat scheduler
    nginx           Nginx reverse proxy

Examples:
    ./deploy.sh build           # Build images
    ./deploy.sh start           # Start services
    ./deploy.sh logs backend    # Show backend logs
    ./deploy.sh backup          # Backup database
    ./deploy.sh restore backups/db_backup_20250115.sql

For development:
    docker-compose up            # Start in development mode
    docker-compose up -d backend # Start only backend

For production:
    docker-compose -f docker-compose.prod.yml up -d

EOF
}

# Main script
main() {
    check_docker
    check_docker_compose
    setup_env

    case "${1:-}" in
        build)
            build_images
            ;;
        start)
            create_directories
            start_services
            ;;
        stop)
            stop_services
            ;;
        restart)
            restart_services
            ;;
        logs)
            show_logs "${2:-}"
            ;;
        status)
            docker-compose ps
            ;;
        migrate)
            run_migrations
            ;;
        backup)
            backup_database
            ;;
        restore)
            restore_database "$2"
            ;;
        cleanup)
            cleanup
            ;;
        health)
            health_check
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_error "Unknown command: $1"
            show_help
            exit 1
            ;;
    esac
}

# Run main
main "$@"
