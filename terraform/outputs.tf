output "apprunner_service_url" {
  description = "AppRunner service URL"
  value       = module.apprunner.service_url
}

output "apprunner_service_arn" {
  description = "AppRunner service ARN"
  value       = module.apprunner.service_arn
}

output "apprunner_service_id" {
  description = "AppRunner service ID"
  value       = module.apprunner.service_id
}

output "github_actions_role_arn" {
  description = "GitHub Actions IAM role ARN"
  value       = module.github_actions_role.role_arn
}

output "cloudwatch_log_group_name" {
  description = "CloudWatch log group name"
  value       = aws_cloudwatch_log_group.apprunner_logs.name
}

output "environment" {
  description = "Environment name"
  value       = var.environment
}

output "region" {
  description = "AWS region"
  value       = var.aws_region
}
