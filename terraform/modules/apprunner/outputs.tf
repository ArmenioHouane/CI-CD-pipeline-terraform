output "service_arn" {
  description = "AppRunner service ARN"
  value       = aws_apprunner_service.main.arn
}

output "service_id" {
  description = "AppRunner service ID"
  value       = aws_apprunner_service.main.service_id
}

output "service_url" {
  description = "AppRunner service URL"
  value       = "https://${aws_apprunner_service.main.service_url}"
}

output "service_status" {
  description = "AppRunner service status"
  value       = aws_apprunner_service.main.status
}

output "auto_scaling_configuration_arn" {
  description = "Auto scaling configuration ARN"
  value       = aws_apprunner_auto_scaling_configuration_version.main.arn
}
