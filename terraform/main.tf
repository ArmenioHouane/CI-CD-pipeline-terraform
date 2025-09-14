terraform {
  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Backend configuration for state management
  backend "s3" {
    # Configure these values in your terraform init command or backend config file
    # bucket = "your-terraform-state-bucket"
    # key    = "cicd-pipeline/terraform.tfstate"
    # region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Local values
locals {
  account_id = data.aws_caller_identity.current.account_id
  region     = data.aws_region.current.name
  
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# AppRunner module
module "apprunner" {
  source = "./modules/apprunner"

  project_name    = var.project_name
  environment     = var.environment
  app_name        = var.app_name
  
  # Container configuration
  container_image_uri = var.container_image_uri
  container_port      = var.container_port
  
  # Instance configuration
  instance_configuration = var.instance_configuration
  
  # Auto scaling
  auto_scaling_configuration = var.auto_scaling_configuration
  
  # Environment variables
  environment_variables = var.environment_variables
  
  # Health check
  health_check_configuration = var.health_check_configuration
  
  tags = local.common_tags
}

# CloudWatch Log Group for AppRunner
resource "aws_cloudwatch_log_group" "apprunner_logs" {
  name              = "/aws/apprunner/${var.project_name}-${var.environment}"
  retention_in_days = var.log_retention_days

  tags = local.common_tags
}

# IAM role for GitHub Actions
module "github_actions_role" {
  source = "./modules/iam"

  project_name = var.project_name
  environment  = var.environment
  
  github_repository = var.github_repository
  
  tags = local.common_tags
}
