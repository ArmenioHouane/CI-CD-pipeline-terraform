# Guia de Segurança

Este documento descreve as práticas de segurança implementadas na pipeline CI/CD e como mantê-las.

## 🔒 Visão Geral de Segurança

A segurança é implementada em múltiplas camadas:
- **Código**: Análise estática e dependências
- **Pipeline**: Secrets management e OIDC
- **Infraestrutura**: IAM roles e políticas
- **Runtime**: Container security e network isolation
- **Monitoramento**: Logs e alertas de segurança

## 🛡️ Segurança da Pipeline

### 1. GitHub Actions Security

#### 1.1. OIDC Authentication
\`\`\`yaml
# Sem chaves de longa duração
permissions:
  id-token: write
  contents: read

steps:
- name: Configure AWS credentials
  uses: aws-actions/configure-aws-credentials@v4
  with:
    role-to-assume: ${{ secrets.AWS_ROLE_ARN }}
    aws-region: us-east-1
\`\`\`

**Benefícios:**
- Sem secrets de longa duração
- Rotação automática de tokens
- Auditoria completa de acesso

#### 1.2. Secrets Management

**Secrets Obrigatórios:**
\`\`\`
AWS_ROLE_ARN_DEV    # ARN do role para desenvolvimento
AWS_ROLE_ARN_PROD   # ARN do role para produção
AWS_REGION          # Região AWS
\`\`\`

**Secrets Opcionais:**
\`\`\`
SNYK_TOKEN          # Token para análise de segurança
SLACK_WEBHOOK       # Webhook para notificações
\`\`\`

**Boas Práticas:**
- Usar environment-specific secrets
- Rotacionar secrets regularmente
- Princípio do menor privilégio
- Auditoria de acesso aos secrets

#### 1.3. Workflow Security

\`\`\`yaml
# Restringir execução por branch
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

# Timeout para evitar execução infinita
jobs:
  deploy:
    timeout-minutes: 30
\`\`\`

### 2. Container Security

#### 2.1. Dockerfile Security

\`\`\`dockerfile
# Usar imagem base oficial e minimal
FROM node:18-alpine

# Criar usuário não-root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Copiar apenas arquivos necessários
COPY --chown=nodejs:nodejs . .

# Executar como usuário não-root
USER nodejs

# Health check para monitoramento
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js
\`\`\`

**Práticas Implementadas:**
- Usuário não-root
- Imagem minimal (Alpine)
- Multi-stage build
- Health checks integrados
- Apenas dependências de produção

#### 2.2. Image Scanning

\`\`\`yaml
# Scan de vulnerabilidades com Trivy
- name: Scan Docker image
  uses: aquasecurity/trivy-action@master
  with:
    image-ref: ${{ steps.meta.outputs.tags }}
    format: 'sarif'
    output: 'trivy-results.sarif'

# Upload dos resultados
- name: Upload Trivy scan results
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: 'trivy-results.sarif'
\`\`\`

### 3. Dependency Security

#### 3.1. Automated Scanning

\`\`\`yaml
# npm audit para vulnerabilidades conhecidas
- name: Run npm audit
  run: npm audit --audit-level=high

# Snyk para análise avançada
- name: Run Snyk security scan
  uses: snyk/actions/node@master
  env:
    SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
  with:
    args: --severity-threshold=high
\`\`\`

#### 3.2. Dependabot Configuration

\`\`\`yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    reviewers:
      - "security-team"
\`\`\`

## 🏗️ Segurança da Infraestrutura

### 1. IAM Security

#### 1.1. GitHub Actions Role

\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::ACCOUNT:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:owner/repo:*"
        }
      }
    }
  ]
}
\`\`\`

**Características:**
- OIDC trust relationship
- Restrito ao repositório específico
- Sem chaves de longa duração

#### 1.2. AppRunner Instance Role

\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
\`\`\`

**Princípios:**
- Menor privilégio possível
- Recursos específicos quando possível
- Auditoria regular de permissões

### 2. Network Security

#### 2.1. AppRunner Security

```hcl
# Configuração de rede segura
resource "aws_apprunner_service" "main" {
  # HTTPS obrigatório
  # Isolamento de rede automático
  # WAF integration (opcional)
  
  network_configuration {
    egress_configuration {
      egress_type = "VPC"
      vpc_connector_arn = aws_apprunner_vpc_connector.main.arn
    }
  }
}
