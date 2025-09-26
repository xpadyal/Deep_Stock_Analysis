# Networking Outputs
output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.main.id
}

output "public_subnet_ids" {
  description = "IDs of the public subnets"
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "IDs of the private subnets"
  value       = aws_subnet.private[*].id
}

# Load Balancer Outputs
output "alb_dns_name" {
  description = "The DNS name of the load balancer"
  value       = aws_lb.main.dns_name
}

output "alb_zone_id" {
  description = "The canonical hosted zone ID of the load balancer"
  value       = aws_lb.main.zone_id
}

output "alb_arn" {
  description = "The ARN of the load balancer"
  value       = aws_lb.main.arn
}

# API URL
output "api_url" {
  description = "The URL of the API endpoint"
  value       = var.certificate_arn != "" ? "https://${aws_lb.main.dns_name}" : "http://${aws_lb.main.dns_name}"
}

output "api_url_for_vercel" {
  description = "API URL formatted for Vercel environment variable"
  value       = var.certificate_arn != "" ? "https://${aws_lb.main.dns_name}" : "http://${aws_lb.main.dns_name}"
}

# ECS Outputs
output "ecs_cluster_id" {
  description = "ID of the ECS cluster"
  value       = aws_ecs_cluster.main.id
}

output "ecs_cluster_name" {
  description = "Name of the ECS cluster"
  value       = aws_ecs_cluster.main.name
}

output "ecs_service_name" {
  description = "Name of the ECS service"
  value       = aws_ecs_service.backend.name
}

output "ecs_task_definition_arn" {
  description = "ARN of the ECS task definition"
  value       = aws_ecs_task_definition.backend.arn
}

# ECR Outputs
output "ecr_repository_url" {
  description = "The URL of the ECR repository"
  value       = aws_ecr_repository.backend.repository_url
}

output "ecr_repository_name" {
  description = "The name of the ECR repository"
  value       = aws_ecr_repository.backend.name
}

# Security Groups
output "alb_security_group_id" {
  description = "ID of the ALB security group"
  value       = aws_security_group.alb.id
}

output "ecs_security_group_id" {
  description = "ID of the ECS security group"
  value       = aws_security_group.ecs.id
}

# Secrets Manager
output "secrets_manager_arn" {
  description = "ARN of the Secrets Manager secret"
  value       = aws_secretsmanager_secret.app_secrets.arn
  sensitive   = true
}

# CloudWatch
output "cloudwatch_log_group_name" {
  description = "Name of the CloudWatch log group"
  value       = aws_cloudwatch_log_group.ecs.name
}

# IAM Roles
output "ecs_task_execution_role_arn" {
  description = "ARN of the ECS task execution role"
  value       = aws_iam_role.ecs_task_execution.arn
}

output "ecs_task_role_arn" {
  description = "ARN of the ECS task role"
  value       = aws_iam_role.ecs_task.arn
}

# Auto Scaling
output "autoscaling_target_resource_id" {
  description = "Resource ID of the auto scaling target"
  value       = aws_appautoscaling_target.ecs_target.resource_id
}

# Deployment Information
output "deployment_commands" {
  description = "Commands to deploy the application"
  value = {
    docker_login = "aws ecr get-login-password --region ${var.aws_region} | docker login --username AWS --password-stdin ${aws_ecr_repository.backend.repository_url}"
    docker_build = "docker build -f docker/Dockerfile.backend -t ${aws_ecr_repository.backend.name} ."
    docker_tag   = "docker tag ${aws_ecr_repository.backend.name}:latest ${aws_ecr_repository.backend.repository_url}:latest"
    docker_push  = "docker push ${aws_ecr_repository.backend.repository_url}:latest"
    ecs_update   = "aws ecs update-service --cluster ${aws_ecs_cluster.main.name} --service ${aws_ecs_service.backend.name} --force-new-deployment"
  }
}

# Environment Variables for Vercel
output "vercel_environment_variables" {
  description = "Environment variables to set in Vercel"
  value = {
    NEXT_PUBLIC_API_URL = var.certificate_arn != "" ? "https://${aws_lb.main.dns_name}" : "http://${aws_lb.main.dns_name}"
    NEXT_PUBLIC_APP_ENV = "production"
  }
}

# Monitoring URLs
output "monitoring_urls" {
  description = "URLs for monitoring the deployment"
  value = {
    cloudwatch_logs     = "https://console.aws.amazon.com/cloudwatch/home?region=${var.aws_region}#logsV2:log-groups/log-group/${replace(aws_cloudwatch_log_group.ecs.name, "/", "$252F")}"
    ecs_service        = "https://console.aws.amazon.com/ecs/home?region=${var.aws_region}#/clusters/${aws_ecs_cluster.main.name}/services/${aws_ecs_service.backend.name}/details"
    load_balancer      = "https://console.aws.amazon.com/ec2/v2/home?region=${var.aws_region}#LoadBalancers:search=${aws_lb.main.name}"
    ecr_repository     = "https://console.aws.amazon.com/ecr/repositories/private/${data.aws_caller_identity.current.account_id}/${aws_ecr_repository.backend.name}?region=${var.aws_region}"
    secrets_manager    = "https://console.aws.amazon.com/secretsmanager/home?region=${var.aws_region}#!/secret?name=${aws_secretsmanager_secret.app_secrets.name}"
  }
}

# Cache Performance Testing
output "cache_test_commands" {
  description = "Commands to test cache performance"
  value = {
    health_check    = "curl -f ${var.certificate_arn != "" ? "https" : "http"}://${aws_lb.main.dns_name}/"
    cache_stats     = "curl -f ${var.certificate_arn != "" ? "https" : "http"}://${aws_lb.main.dns_name}/cache/stats"
    popular_stocks  = "curl -f ${var.certificate_arn != "" ? "https" : "http"}://${aws_lb.main.dns_name}/stocks/popular"
    performance_test = "python scripts/monitor.py --backend-url ${var.certificate_arn != "" ? "https" : "http"}://${aws_lb.main.dns_name}"
  }
}

# Data source for current AWS account ID
data "aws_caller_identity" "current" {}

# Summary
output "deployment_summary" {
  description = "Summary of the deployed infrastructure"
  value = {
    region               = var.aws_region
    environment          = var.environment
    api_url             = var.certificate_arn != "" ? "https://${aws_lb.main.dns_name}" : "http://${aws_lb.main.dns_name}"
    ecs_cluster         = aws_ecs_cluster.main.name
    ecs_service         = aws_ecs_service.backend.name
    ecr_repository      = aws_ecr_repository.backend.repository_url
    cloudwatch_logs     = aws_cloudwatch_log_group.ecs.name
    auto_scaling_enabled = true
    min_capacity        = var.min_capacity
    max_capacity        = var.max_capacity
    ssl_enabled         = var.certificate_arn != "" ? true : false
  }
}
