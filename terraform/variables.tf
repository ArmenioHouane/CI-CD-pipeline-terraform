variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "cicd-pipeline"
}

variable "environment" {
  description = "Environment name (dev, prod)"
  type        = string
}

variable "app_name" {
  description = "Application name"
  type        = string
  default     = "cicd-app"
}

variable "container_image_uri" {
  description = "Container image URI"
  type        = string
}

variable "container_port" {
  description = "Container port"
  type        = number
  default     = 3000
}

variable "instance_configuration" {
  description = "AppRunner instance configuration"
  type = object({
    cpu    = string
    memory = string
  })
  default = {
    cpu    = "0.25 vCPU"
    memory = "0.5 GB"
  }
}

variable "auto_scaling_configuration" {
  description = "Auto scaling configuration"
  type = object({
    max_concurrency = number
    max_size        = number
    min_size        = number
  })
  default = {
    max_concurrency = 100
    max_size        = 10
    min_size        = 1
  }
}

variable "environment_variables" {
  description = "Environment variables for the application"
  type        = map(string)
  default     = {}
}

variable "health_check_configuration" {
  description = "Health check configuration"
  type = object({
    healthy_threshold   = number
    interval            = number
    path                = string
    protocol            = string
    timeout             = number
    unhealthy_threshold = number
  })
  default = {
    healthy_threshold   = 1
    interval            = 10
    path                = "/health"
    protocol            = "HTTP"
    timeout             = 2
    unhealthy_threshold = 5
  }
}

variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 14
}

variable "github_repository" {
  description = "GitHub repository in format owner/repo"
  type        = string
}
