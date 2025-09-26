# ECS Task Definition
resource "aws_ecs_task_definition" "backend" {
  family                   = "${var.app_name}-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.container_cpu
  memory                   = var.container_memory
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn           = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "${var.app_name}-backend"
      image     = "${aws_ecr_repository.backend.repository_url}:latest"
      essential = true

      portMappings = [
        {
          containerPort = 8000
          hostPort      = 8000
          protocol      = "tcp"
        }
      ]

      environment = [
        {
          name  = "CORS_ORIGINS"
          value = var.cors_origins
        },
        {
          name  = "LOG_LEVEL"
          value = "INFO"
        },
        {
          name  = "LOG_FORMAT"
          value = "json"
        },
        {
          name  = "CACHE_TTL_LIVE_PRICES"
          value = tostring(var.cache_ttl_live_prices)
        },
        {
          name  = "CACHE_TTL_CHART_DATA"
          value = tostring(var.cache_ttl_chart_data)
        },
        {
          name  = "CACHE_TTL_POPULAR_STOCKS"
          value = tostring(var.cache_ttl_popular_stocks)
        },
        {
          name  = "CACHE_TTL_TECHNICAL_ANALYSIS"
          value = tostring(var.cache_ttl_technical_analysis)
        },
        {
          name  = "CACHE_TTL_STOCK_SEARCH"
          value = tostring(var.cache_ttl_stock_search)
        },
        {
          name  = "CACHE_TTL_MARKET_SUMMARY"
          value = tostring(var.cache_ttl_market_summary)
        },
        {
          name  = "PRODUCTION"
          value = "true"
        },
        {
          name  = "WORKERS"
          value = "1"
        }
      ]

      secrets = [
        {
          name      = "DATABASE_URL"
          valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:DATABASE_URL::"
        },
        {
          name      = "SUPABASE_URL"
          valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:SUPABASE_URL::"
        },
        {
          name      = "SUPABASE_ANON_KEY"
          valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:SUPABASE_ANON_KEY::"
        },
        {
          name      = "GROQ_API_KEY"
          valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:GROQ_API_KEY::"
        },
        {
          name      = "TAVILY_API_KEY"
          valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:TAVILY_API_KEY::"
        },
        {
          name      = "SECRET_KEY"
          valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:SECRET_KEY::"
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.ecs.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "ecs"
        }
      }

      healthCheck = {
        command     = ["CMD-SHELL", "curl -f http://localhost:8000/ || exit 1"]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 60
      }

      # Resource limits
      memoryReservation = var.container_memory / 2
      
      # Security
      readonlyRootFilesystem = false
      user                   = "app"
    }
  ])

  tags = {
    Name = "${var.app_name}-backend-task-definition"
  }
}

# ECS Service
resource "aws_ecs_service" "backend" {
  name            = "${var.app_name}-backend-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.ecs.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "${var.app_name}-backend"
    container_port   = 8000
  }

  # Wait for the load balancer to be ready
  depends_on = [aws_lb_listener.backend]

  # Deployment configuration
  deployment_configuration {
    maximum_percent         = 200
    minimum_healthy_percent = 100
    
    deployment_circuit_breaker {
      enable   = true
      rollback = true
    }
  }

  # Health check grace period
  health_check_grace_period_seconds = 120

  # Enable execute command for debugging
  enable_execute_command = true

  # Service discovery (optional)
  # service_registries {
  #   registry_arn = aws_service_discovery_service.backend.arn
  # }

  tags = {
    Name = "${var.app_name}-backend-service"
  }

  lifecycle {
    ignore_changes = [desired_count]
  }
}

# Auto Scaling Target
resource "aws_appautoscaling_target" "ecs_target" {
  max_capacity       = var.max_capacity
  min_capacity       = var.min_capacity
  resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.backend.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"

  tags = {
    Name = "${var.app_name}-autoscaling-target"
  }
}

# Auto Scaling Policy - CPU
resource "aws_appautoscaling_policy" "ecs_cpu_policy" {
  name               = "${var.app_name}-cpu-autoscaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.ecs_target.resource_id
  scalable_dimension = aws_appautoscaling_target.ecs_target.scalable_dimension
  service_namespace  = aws_appautoscaling_target.ecs_target.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
    target_value       = 70.0
    scale_in_cooldown  = 300
    scale_out_cooldown = 300
  }
}

# Auto Scaling Policy - Memory
resource "aws_appautoscaling_policy" "ecs_memory_policy" {
  name               = "${var.app_name}-memory-autoscaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.ecs_target.resource_id
  scalable_dimension = aws_appautoscaling_target.ecs_target.scalable_dimension
  service_namespace  = aws_appautoscaling_target.ecs_target.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageMemoryUtilization"
    }
    target_value       = 80.0
    scale_in_cooldown  = 300
    scale_out_cooldown = 300
  }
}

# Optional: Service Discovery for microservices communication
# resource "aws_service_discovery_private_dns_namespace" "main" {
#   name        = "${var.app_name}.local"
#   description = "Service discovery namespace for ${var.app_name}"
#   vpc         = aws_vpc.main.id
#
#   tags = {
#     Name = "${var.app_name}-service-discovery"
#   }
# }

# resource "aws_service_discovery_service" "backend" {
#   name = "backend"
#
#   dns_config {
#     namespace_id = aws_service_discovery_private_dns_namespace.main.id
#
#     dns_records {
#       ttl  = 10
#       type = "A"
#     }
#
#     routing_policy = "MULTIVALUE"
#   }
#
#   health_check_grace_period_seconds = 30
# }
