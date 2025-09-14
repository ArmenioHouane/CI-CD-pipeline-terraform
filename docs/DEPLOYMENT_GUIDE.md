# Guia de Deploy - Pipeline CI/CD

Este guia detalha como configurar e executar o deploy da aplicação usando a pipeline CI/CD.

## 📋 Pré-requisitos

### 1. Contas e Serviços
- Conta GitHub com Actions habilitado
- Conta AWS com permissões administrativas
- AWS CLI configurado localmente
- Terraform instalado (versão 1.6+)

### 2. Ferramentas Locais
\`\`\`bash
# Node.js e npm
node --version  # >= 18.0.0
npm --version   # >= 8.0.0

# AWS CLI
aws --version

# Terraform
terraform --version
\`\`\`

## 🚀 Configuração Inicial

### 1. Fork e Clone do Repositório

\`\`\`bash
# Clone seu fork
git clone https://github.com/SEU-USUARIO/cicd-pipeline.git
cd cicd-pipeline

# Instale dependências
npm install
\`\`\`

### 2. Configuração AWS

#### 2.1. Criar Bucket S3 para Terraform State

\`\`\`bash
# Substitua pelo nome único do seu bucket
aws s3 mb s3://seu-terraform-state-bucket-unique-name
\`\`\`

#### 2.2. Configurar Backend no Terraform

Edite `terraform/main.tf`:

```hcl
backend "s3" {
  bucket = "seu-terraform-state-bucket-unique-name"
  key    = "cicd-pipeline/terraform.tfstate"
  region = "us-east-1"
}
