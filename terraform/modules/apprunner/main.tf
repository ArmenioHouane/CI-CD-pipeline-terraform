# AppRunner service
resource "aws_apprunner_service" "main" {
  service_name = "${var.project_name}-${var.environment}-${var.app_name}"

  source_configuration {
    image_repository {
      image_configuration {
        port = var.container_port
        
        runtime_environment_variables = var.environment_variables
        
        start_command = "npm start"
      }
      
      image_identifier      = var.container_image_uri
      image_repository_type = "ECR_PUBLIC"
    }
    
    auto_deployments_enabled = false
  }

  instance_configuration {
    cpu    = var.instance_configuration.cpu
    memory = var.instance_configuration.memory
    
    instance_role_arn = aws_iam_role.apprunner_instance_role.arn
  }

  auto_scaling_configuration_arn = aws_apprunner_auto_scaling_configuration_version.main.arn

  health_check_configuration {
    healthy_threshold   = var.health_check_configuration.healthy_threshold
    interval            = var.health_check_configuration.interval
    path                = var.health_check_configuration.path
    protocol            = var.health_check_configuration.protocol
    timeout             = var.health_check_configuration.timeout
    unhealthy_threshold = var.health_check_configuration.unhealthy_threshold
  }

  tags = var.tags
}

# Auto scaling configuration
resource "aws_apprunner_auto_scaling_configuration_version" "main" {
  auto_scaling_configuration_name = "${var.project_name}-${var.environment}-autoscaling"

  max_concurrency = var.auto_scaling_configuration.max_concurrency
  max_size        = var.auto_scaling_configuration.max_size
  min_size        = var.auto_scaling_configuration.min_size

  tags = var.tags
}

# IAM role for AppRunner instance
resource "aws_iam_role" "apprunner_instance_role" {
  name = "${var.project_name}-${var.environment}-apprunner-instance-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "tasks.apprunner.amazonaws.com"
        }
      }
    ]
  })

  tags = var.tags
}

# IAM policy for AppRunner instance
resource "aws_iam_role_policy" "apprunner_instance_policy" {
  name = "${var.project_name}-${var.environment}-apprunner-instance-policy"
  role = aws_iam_role.apprunner_instance_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents",
          "logs:DescribeLogStreams"
        ]
        Resource = "arn:aws:logs:*:*:*"
      }
    ]
  })
}

# IAM role for AppRunner service
resource "aws_iam_role" "apprunner_access_role" {
  name = "${var.project_name}-${var.environment}-apprunner-access-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "build.apprunner.amazonaws.com"
        }
      }
    ]
  })

  tags = var.tags
}

# Attach the AppRunner service role policy
resource "aws_iam_role_policy_attachment" "apprunner_access_role_policy" {
  role       = aws_iam_role.apprunner_access_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AppRunnerServicePolicyForECRAccess"
}
