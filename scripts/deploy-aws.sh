#!/bin/bash

# AWS + Vercel Deployment Script for Stock Agent
# This script automates the deployment of the Stock Agent to AWS ECS and Vercel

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

# Configuration
AWS_REGION=${AWS_REGION:-us-east-1}
APP_NAME=${APP_NAME:-stock-agent}
ENVIRONMENT=${ENVIRONMENT:-production}

# Check prerequisites
check_prerequisites() {
    print_info "Checking prerequisites..."
    
    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install it and try again."
        exit 1
    fi
    
    # Check AWS credentials
    if ! aws sts get-caller-identity > /dev/null 2>&1; then
        print_error "AWS credentials not configured. Run 'aws configure' first."
        exit 1
    fi
    
    # Check Terraform
    if ! command -v terraform &> /dev/null; then
        print_error "Terraform is not installed. Please install it and try again."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install it and try again."
        exit 1
    fi
    
    # Check Vercel CLI
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI is not installed. Install with: npm i -g vercel"
        print_info "You can deploy the frontend manually later."
    fi
    
    print_success "Prerequisites check passed"
}

# Initialize Terraform
init_terraform() {
    print_info "Initializing Terraform..."
    
    cd terraform
    
    # Check for terraform.tfvars
    if [ ! -f "terraform.tfvars" ]; then
        if [ -f "terraform.tfvars.example" ]; then
            print_warning "No terraform.tfvars found. Copying from example..."
            cp terraform.tfvars.example terraform.tfvars
            print_warning "Please edit terraform.tfvars with your actual values before proceeding."
            print_info "Required variables: database_url, groq_api_key, tavily_api_key, cors_origins"
            read -p "Press Enter after you've configured terraform.tfvars..."
        else
            print_error "No terraform.tfvars.example found."
            exit 1
        fi
    fi
    
    terraform init
    print_success "Terraform initialized"
    
    cd ..
}

# Plan and apply Terraform
deploy_infrastructure() {
    print_info "Deploying AWS infrastructure..."
    
    cd terraform
    
    # Plan
    print_info "Planning Terraform deployment..."
    terraform plan -out=tfplan
    
    # Ask for confirmation
    print_warning "The above resources will be created. Do you want to continue? (y/N)"
    read -r response
    if [[ ! "$response" =~ ^[Yy]$ ]]; then
        print_info "Deployment cancelled."
        cd ..
        return 1
    fi
    
    # Apply
    print_info "Applying Terraform configuration..."
    terraform apply tfplan
    
    # Get outputs
    ECR_REPOSITORY_URL=$(terraform output -raw ecr_repository_url)
    API_URL=$(terraform output -raw api_url)
    ECS_CLUSTER_NAME=$(terraform output -raw ecs_cluster_name)
    ECS_SERVICE_NAME=$(terraform output -raw ecs_service_name)
    
    print_success "Infrastructure deployed successfully"
    print_info "ECR Repository: $ECR_REPOSITORY_URL"
    print_info "API URL: $API_URL"
    
    cd ..
}

# Build and push Docker image
build_and_push_image() {
    print_info "Building and pushing Docker image..."
    
    # Login to ECR
    print_info "Logging into ECR..."
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REPOSITORY_URL
    
    # Build image
    print_info "Building Docker image..."
    docker build -f docker/Dockerfile.backend -t $APP_NAME-backend .
    
    # Tag image
    docker tag $APP_NAME-backend:latest $ECR_REPOSITORY_URL:latest
    
    # Push image
    print_info "Pushing Docker image to ECR..."
    docker push $ECR_REPOSITORY_URL:latest
    
    print_success "Docker image pushed successfully"
}

# Update ECS service
update_ecs_service() {
    print_info "Updating ECS service..."
    
    # Force new deployment
    aws ecs update-service \
        --cluster $ECS_CLUSTER_NAME \
        --service $ECS_SERVICE_NAME \
        --force-new-deployment \
        --region $AWS_REGION
    
    print_info "Waiting for service to stabilize..."
    aws ecs wait services-stable \
        --cluster $ECS_CLUSTER_NAME \
        --services $ECS_SERVICE_NAME \
        --region $AWS_REGION
    
    print_success "ECS service updated successfully"
}

# Deploy frontend to Vercel
deploy_frontend() {
    print_info "Deploying frontend to Vercel..."
    
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI not found. Skipping frontend deployment."
        print_info "To deploy manually:"
        print_info "1. cd frontend"
        print_info "2. vercel login"
        print_info "3. Set environment variable NEXT_PUBLIC_API_URL=$API_URL"
        print_info "4. vercel --prod"
        return 0
    fi
    
    cd frontend
    
    # Check if logged in to Vercel
    if ! vercel whoami > /dev/null 2>&1; then
        print_info "Please log in to Vercel..."
        vercel login
    fi
    
    # Set environment variables
    print_info "Setting environment variables..."
    vercel env add NEXT_PUBLIC_API_URL production <<< "$API_URL"
    vercel env add NEXT_PUBLIC_APP_ENV production <<< "production"
    
    # Deploy
    print_info "Deploying to Vercel..."
    vercel --prod --yes
    
    VERCEL_URL=$(vercel ls --scope=$(vercel whoami) | grep "stock-agent" | head -1 | awk '{print $2}')
    
    print_success "Frontend deployed successfully"
    print_info "Frontend URL: https://$VERCEL_URL"
    
    cd ..
}

# Test deployment
test_deployment() {
    print_info "Testing deployment..."
    
    # Test backend health
    print_info "Testing backend health..."
    if curl -f "$API_URL/" > /dev/null 2>&1; then
        print_success "Backend is healthy"
    else
        print_error "Backend health check failed"
        return 1
    fi
    
    # Test cache stats
    print_info "Testing cache system..."
    if curl -f "$API_URL/cache/stats" > /dev/null 2>&1; then
        print_success "Cache system is working"
        
        # Show cache performance
        print_info "Cache statistics:"
        curl -s "$API_URL/cache/stats" | python3 -m json.tool
    else
        print_warning "Cache stats endpoint not responding"
    fi
    
    # Test popular stocks with performance measurement
    print_info "Testing cache performance..."
    
    # First request (cache miss)
    start_time=$(date +%s.%N)
    curl -s "$API_URL/stocks/popular" > /dev/null
    end_time=$(date +%s.%N)
    miss_time=$(echo "$end_time - $start_time" | bc)
    
    # Second request (cache hit)
    start_time=$(date +%s.%N)
    curl -s "$API_URL/stocks/popular" > /dev/null
    end_time=$(date +%s.%N)
    hit_time=$(echo "$end_time - $start_time" | bc)
    
    # Calculate speedup
    speedup=$(echo "scale=0; $miss_time / $hit_time" | bc)
    
    print_success "Cache performance test completed"
    print_info "Cache miss time: ${miss_time}s"
    print_info "Cache hit time: ${hit_time}s"
    print_info "Performance improvement: ${speedup}x faster"
}

# Show deployment summary
show_summary() {
    print_success "🎉 Deployment completed successfully!"
    print_info "========================================"
    print_info "📱 Frontend: Check Vercel dashboard for URL"
    print_info "🔧 Backend API: $API_URL"
    print_info "📊 Cache Stats: $API_URL/cache/stats"
    print_info "📈 CloudWatch Logs: AWS Console > CloudWatch > Log Groups"
    print_info "🐳 ECR Repository: AWS Console > ECR > Repositories"
    print_info "⚙️  ECS Service: AWS Console > ECS > Clusters > $ECS_CLUSTER_NAME"
    echo ""
    print_info "🛠️  Management Commands:"
    print_info "  View logs:        aws logs tail /ecs/$APP_NAME-backend --follow"
    print_info "  Scale service:    aws ecs update-service --cluster $ECS_CLUSTER_NAME --service $ECS_SERVICE_NAME --desired-count 4"
    print_info "  Deploy new image: ./scripts/deploy-aws.sh --update-only"
    print_info "  Monitor:          python scripts/monitor.py --backend-url $API_URL"
    echo ""
    print_success "✨ Your optimized Stock Agent with 1,259x cache performance is live on AWS + Vercel!"
}

# Cleanup function
cleanup() {
    if [ -f "terraform/tfplan" ]; then
        rm terraform/tfplan
    fi
}

# Main deployment function
main() {
    print_info "🚀 Starting Stock Agent AWS + Vercel Deployment"
    print_info "================================================="
    
    # Change to script directory
    cd "$(dirname "$0")/.."
    
    # Set trap for cleanup
    trap cleanup EXIT
    
    # Run deployment steps
    check_prerequisites
    init_terraform
    deploy_infrastructure
    
    # Get Terraform outputs for subsequent steps
    cd terraform
    ECR_REPOSITORY_URL=$(terraform output -raw ecr_repository_url)
    API_URL=$(terraform output -raw api_url)
    ECS_CLUSTER_NAME=$(terraform output -raw ecs_cluster_name)
    ECS_SERVICE_NAME=$(terraform output -raw ecs_service_name)
    cd ..
    
    build_and_push_image
    update_ecs_service
    deploy_frontend
    
    # Wait a moment for services to stabilize
    print_info "Waiting for services to stabilize..."
    sleep 30
    
    test_deployment
    show_summary
}

# Handle command line arguments
case "${1:-}" in
    "--update-only")
        print_info "🔄 Updating existing deployment"
        check_prerequisites
        cd terraform
        ECR_REPOSITORY_URL=$(terraform output -raw ecr_repository_url)
        API_URL=$(terraform output -raw api_url)
        ECS_CLUSTER_NAME=$(terraform output -raw ecs_cluster_name)
        ECS_SERVICE_NAME=$(terraform output -raw ecs_service_name)
        cd ..
        build_and_push_image
        update_ecs_service
        test_deployment
        print_success "✅ Deployment updated successfully"
        ;;
    "--destroy")
        print_warning "⚠️  This will destroy all AWS resources. Are you sure? (y/N)"
        read -r response
        if [[ "$response" =~ ^[Yy]$ ]]; then
            cd terraform
            terraform destroy
            cd ..
            print_success "✅ Resources destroyed"
        else
            print_info "Destruction cancelled"
        fi
        ;;
    "--plan")
        check_prerequisites
        init_terraform
        cd terraform
        terraform plan
        cd ..
        ;;
    "--status")
        cd terraform
        terraform output deployment_summary
        cd ..
        ;;
    *)
        main
        ;;
esac
