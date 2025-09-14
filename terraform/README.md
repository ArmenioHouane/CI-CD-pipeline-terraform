# Terraform Infrastructure

Este diretório contém a configuração Terraform para provisionar a infraestrutura AWS necessária para a aplicação CI/CD Pipeline.

## Estrutura

\`\`\`
terraform/
├── main.tf                 # Configuração principal
├── variables.tf            # Variáveis globais
├── outputs.tf             # Outputs globais
├── modules/               # Módulos reutilizáveis
│   ├── apprunner/         # Módulo do AWS AppRunner
│   └── iam/               # Módulo IAM para GitHub Actions
├── environments/          # Configurações por ambiente
│   ├── dev.tfvars         # Variáveis para desenvolvimento
│   └── prod.tfvars        # Variáveis para produção
└── scripts/
    └── deploy.sh          # Script de deploy
\`\`\`

## Recursos Provisionados

### AWS AppRunner
- Serviço AppRunner para hospedar a aplicação
- Configuração de auto scaling
- Health checks
- Variáveis de ambiente por ambiente

### IAM
- Role para GitHub Actions com OIDC
- Políticas necessárias para deploy
- Roles para o AppRunner

### CloudWatch
- Log groups para monitoramento
- Retenção configurável por ambiente

## Configuração Inicial

### 1. Backend S3 (Recomendado)

Crie um bucket S3 para armazenar o state do Terraform:

\`\`\`bash
aws s3 mb s3://your-terraform-state-bucket
\`\`\`

Configure o backend no `main.tf`:

```hcl
backend "s3" {
  bucket = "your-terraform-state-bucket"
  key    = "cicd-pipeline/terraform.tfstate"
  region = "us-east-1"
}
