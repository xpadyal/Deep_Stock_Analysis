variable "aws_region" {
  description = "AWS region for deployment"
  type        = string
  default     = "us-east-1"
}

variable "app_name" {
  description = "Application name used for resource naming"
  type        = string
  default     = "stock-agent"
}

variable "environment" {
  description = "Environment name (e.g., dev, staging, production)"
  type        = string
  default     = "production"
}

variable "container_cpu" {
  description = "CPU units for the container (1024 = 1 vCPU)"
  type        = number
  default     = 512
}

variable "container_memory" {
  description = "Memory for the container in MB"
  type        = number
  default     = 1024
}

variable "desired_count" {
  description = "Desired number of ECS tasks"
  type        = number
  default     = 2
}

variable "min_capacity" {
  description = "Minimum number of ECS tasks for auto scaling"
  type        = number
  default     = 1
}

variable "max_capacity" {
  description = "Maximum number of ECS tasks for auto scaling"
  type        = number
  default     = 10
}

# Sensitive Variables (passed via environment or tfvars file)
variable "database_url" {
  description = "PostgreSQL database connection URL"
  type        = string
  sensitive   = true
}

variable "supabase_url" {
  description = "Supabase project URL"
  type        = string
  sensitive   = true
}

variable "supabase_anon_key" {
  description = "Supabase anonymous key"
  type        = string
  sensitive   = true
}

variable "groq_api_key" {
  description = "Groq API key for LLM services"
  type        = string
  sensitive   = true
}

variable "tavily_api_key" {
  description = "Tavily API key for web search"
  type        = string
  sensitive   = true
}

variable "secret_key" {
  description = "Secret key for application security"
  type        = string
  sensitive   = true
  default     = ""
}

variable "cors_origins" {
  description = "Comma-separated list of CORS allowed origins"
  type        = string
  default     = "https://your-app.vercel.app"
}

# Networking
variable "vpc_cidr" {
  description = "CIDR block for VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)
  default     = ["10.0.3.0/24", "10.0.4.0/24"]
}

# Cache Configuration
variable "cache_ttl_live_prices" {
  description = "Cache TTL for live prices in seconds"
  type        = number
  default     = 30
}

variable "cache_ttl_chart_data" {
  description = "Cache TTL for chart data in seconds"
  type        = number
  default     = 300
}

variable "cache_ttl_popular_stocks" {
  description = "Cache TTL for popular stocks in seconds"
  type        = number
  default     = 300
}

variable "cache_ttl_technical_analysis" {
  description = "Cache TTL for technical analysis in seconds"
  type        = number
  default     = 900
}

variable "cache_ttl_stock_search" {
  description = "Cache TTL for stock search in seconds"
  type        = number
  default     = 600
}

variable "cache_ttl_market_summary" {
  description = "Cache TTL for market summary in seconds"
  type        = number
  default     = 180
}

# Monitoring
variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 30
}

variable "enable_detailed_monitoring" {
  description = "Enable detailed CloudWatch monitoring"
  type        = bool
  default     = true
}

# Domain and SSL
variable "domain_name" {
  description = "Custom domain name for the API (optional)"
  type        = string
  default     = ""
}

variable "certificate_arn" {
  description = "ACM certificate ARN for HTTPS (optional)"
  type        = string
  default     = ""
}

# Tags
variable "tags" {
  description = "Additional tags to apply to all resources"
  type        = map(string)
  default = {
    Project     = "Stock Agent"
    ManagedBy   = "Terraform"
    Environment = "production"
  }
}
