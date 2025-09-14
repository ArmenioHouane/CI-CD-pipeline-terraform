# Production environment configuration
environment = "prod"
aws_region  = "us-east-1"

# Container configuration
container_image_uri = "public.ecr.aws/docker/library/node:18-alpine"

# Instance configuration for production
instance_configuration = {
  cpu    = "1 vCPU"
  memory = "2 GB"
}

# Auto scaling configuration for production
auto_scaling_configuration = {
  max_concurrency = 100
  max_size        = 10
  min_size        = 2
}

# Environment variables for production
environment_variables = {
  NODE_ENV       = "production"
  PORT           = "3000"
  APP_NAME       = "CI/CD Pipeline App - Production"
  LOG_LEVEL      = "info"
  ENABLE_METRICS = "true"
}

# Health check configuration
health_check_configuration = {
  healthy_threshold   = 2
  interval            = 30
  path                = "/health"
  protocol            = "HTTP"
  timeout             = 5
  unhealthy_threshold = 5
}

# Log retention for production
log_retention_days = 30

# GitHub repository (update with your repository)
github_repository = "your-username/cicd-pipeline"
