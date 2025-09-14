variable "project_name" {
  description = "Name of the project"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "app_name" {
  description = "Application name"
  type        = string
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
  description = "Instance configuration"
  type = object({
    cpu    = string
    memory = string
  })
}

variable "auto_scaling_configuration" {
  description = "Auto scaling configuration"
  type = object({
    max_concurrency = number
    max_size        = number
    min_size        = number
  })
}

variable "environment_variables" {
  description = "Environment variables"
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
}

variable "tags" {
  description = "Tags to apply to resources"
  type        = map(string)
  default     = {}
}
