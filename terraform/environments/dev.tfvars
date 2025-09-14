# Development environment configuration
environment = "dev"
aws_region  = "us-east-1"

# Container configuration
container_image_uri = "public.ecr.aws/docker/library/node:18-alpine"

# Instance configuration for development
instance_configuration = {
  cpu    = "0.25 vCPU"
  memory = "0.5 GB"
}

# Auto scaling configuration for development
auto_scaling_configuration = {
  max_concurrency = 50
  max_size        = 3
  min_size        = 1
}

# Environment variables for development
environment_variables = {
  NODE_ENV     = "development"
  PORT         = "3000"
  APP_NAME     = "CI/CD Pipeline App - Dev"
  LOG_LEVEL    = "debug"
  ENABLE_METRICS = "true"
}

# Health check configuration
health_check_configuration = {
  healthy_threshold   = 1
  interval            = 10
  path                = "/health"
  protocol            = "HTTP"
  timeout             = 2
  unhealthy_threshold = 3
}

# Log retention for development
log_retention_days = 7

# GitHub repository (update with your repository)
github_repository = "your-username/cicd-pipeline"
