# Arquitetura da Pipeline CI/CD

Este documento descreve a arquitetura completa da solução de CI/CD implementada.

## 🏗️ Visão Geral

A solução implementa uma pipeline CI/CD moderna usando:
- **GitHub Actions** para orquestração
- **AWS AppRunner** para hospedagem
- **Terraform** para infraestrutura como código
- **Docker** para containerização

## 📊 Diagrama de Arquitetura

\`\`\`
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Developer     │    │   GitHub Repo    │    │  GitHub Actions │
│                 │───▶│                  │───▶│                 │
│ - Code Changes  │    │ - Source Code    │    │ - CI/CD Pipeline│
│ - Pull Requests │    │ - Workflows      │    │ - Tests & Build │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   AWS ECR       │    │   Terraform      │    │  AWS AppRunner  │
│                 │◀───│                  │───▶│                 │
│ - Docker Images │    │ - Infrastructure │    │ - Dev Environment│
│ - Registry      │    │ - State Management│    │ - Prod Environment│
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  CloudWatch     │    │   Health Checks  │    │   Monitoring    │
│                 │◀───│                  │───▶│                 │
│ - Logs          │    │ - Automated Tests│    │ - Metrics       │
│ - Metrics       │    │ - Smoke Tests    │    │ - Alerts        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
\`\`\`

## 🔄 Fluxo de Dados

### 1. Desenvolvimento
\`\`\`
Developer → Git Push → GitHub → Trigger Workflow → Run Tests → Build Image
\`\`\`

### 2. Deploy Development
\`\`\`
Merge to develop → GitHub Actions → Build & Push → Terraform Apply → AppRunner Deploy → Health Check
\`\`\`

### 3. Deploy Production
\`\`\`
Merge to main → GitHub Actions → Wait Dev Success → Terraform Apply → AppRunner Deploy → Health Check → Notify
\`\`\`

## 🏛️ Componentes da Arquitetura

### 1. Source Control (GitHub)

**Responsabilidades:**
- Versionamento do código
- Trigger de workflows
- Gerenciamento de branches
- Pull Request reviews

**Estrutura de Branches:**
\`\`\`
main (production)
├── develop (development)
│   ├── feature/nova-funcionalidade
│   ├── feature/bug-fix
│   └── hotfix/critical-fix
\`\`\`

### 2. CI/CD Pipeline (GitHub Actions)

**Workflows Principais:**

#### 2.1. CI/CD Principal (`ci-cd.yml`)
\`\`\`yaml
Triggers: push to main/develop, PR
Jobs:
  - test: Unit & Integration tests
  - build: Docker image build & push
  - deploy-dev: Deploy to development
  - health-check-dev: Validate deployment
  - deploy-prod: Deploy to production (main only)
  - notify: Send deployment notifications
\`\`\`

#### 2.2. Infraestrutura (`infrastructure.yml`)
\`\`\`yaml
Trigger: Manual dispatch
Jobs:
  - terraform: Plan/Apply/Destroy infrastructure
\`\`\`

#### 2.3. Segurança (`security-scan.yml`)
\`\`\`yaml
Triggers: push, PR, schedule
Jobs:
  - security-scan: npm audit, Snyk, Trivy
  - terraform-security: Checkov scan
\`\`\`

### 3. Containerização (Docker)

**Multi-stage Build:**
\`\`\`dockerfile
Stage 1: Builder
- Install dependencies
- Optimize for production

Stage 2: Production
- Minimal runtime image
- Non-root user
- Health checks
\`\`\`

**Características:**
- Imagem baseada em Alpine Linux
- Usuário não-root para segurança
- Health check integrado
- Otimizada para tamanho

### 4. Infraestrutura (Terraform)

**Estrutura Modular:**
\`\`\`
terraform/
├── main.tf              # Configuração principal
├── variables.tf         # Variáveis globais
├── outputs.tf          # Outputs globais
├── modules/
│   ├── apprunner/      # Módulo AppRunner
│   └── iam/            # Módulo IAM
└── environments/
    ├── dev.tfvars      # Config desenvolvimento
    └── prod.tfvars     # Config produção
\`\`\`

**Recursos Provisionados:**
- AWS AppRunner Service
- IAM Roles e Policies
- CloudWatch Log Groups
- Auto Scaling Configuration

### 5. Hospedagem (AWS AppRunner)

**Características:**
- Fully managed container service
- Auto scaling baseado em demanda
- Load balancing integrado
- HTTPS automático
- Health checks nativos

**Configuração por Ambiente:**

| Recurso | Development | Production |
|---------|-------------|------------|
| CPU | 0.25 vCPU | 1 vCPU |
| Memory | 0.5 GB | 2 GB |
| Min Instances | 1 | 2 |
| Max Instances | 3 | 10 |
| Max Concurrency | 50 | 100 |

### 6. Monitoramento

**CloudWatch Logs:**
- Logs estruturados da aplicação
- Retenção configurável por ambiente
- Integração com AWS X-Ray (opcional)

**Métricas Prometheus:**
- Métricas customizadas da aplicação
- Métricas de sistema (CPU, memória)
- Métricas de HTTP (latência, throughput)

**Health Checks:**
- `/health` - Status geral da aplicação
- `/ready` - Readiness probe
- `/metrics` - Métricas Prometheus

## 🔒 Segurança

### 1. Autenticação e Autorização

**GitHub Actions OIDC:**
- Sem chaves de longa duração
- Roles específicos por ambiente
- Princípio do menor privilégio

**IAM Policies:**
\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "apprunner:*",
        "iam:PassRole"
      ],
      "Resource": "*"
    }
  ]
}
\`\`\`

### 2. Segurança de Container

**Práticas Implementadas:**
- Usuário não-root
- Imagem minimal (Alpine)
- Scan de vulnerabilidades (Trivy)
- Dependências auditadas (npm audit, Snyk)

### 3. Segurança de Rede

**AWS AppRunner:**
- HTTPS obrigatório
- Isolamento de rede
- WAF integrado (opcional)

### 4. Secrets Management

**GitHub Secrets:**
- Variáveis sensíveis criptografadas
- Acesso controlado por ambiente
- Rotação regular recomendada

## 📈 Escalabilidade

### 1. Auto Scaling

**AppRunner Auto Scaling:**
- Baseado em CPU e memória
- Baseado em número de requests
- Scale-to-zero em desenvolvimento

### 2. Performance

**Otimizações:**
- Docker multi-stage build
- Node.js clustering (opcional)
- CDN para assets estáticos (opcional)
- Database connection pooling (quando aplicável)

### 3. Disponibilidade

**High Availability:**
- Multi-AZ deployment (AppRunner)
- Health checks automáticos
- Rollback automático em falhas
- Circuit breaker pattern (opcional)

## 🔄 Disaster Recovery

### 1. Backup

**Terraform State:**
- Armazenado no S3
- Versionamento habilitado
- Backup cross-region (recomendado)

**Código:**
- Git como source of truth
- Múltiplos remotes (recomendado)
- Tags para releases

### 2. Recovery

**RTO (Recovery Time Objective):** < 15 minutos
**RPO (Recovery Point Objective):** < 5 minutos

**Procedimentos:**
1. Rollback via Git
2. Redeploy via pipeline
3. Restore via Terraform state

## 📊 Métricas e KPIs

### 1. Pipeline Metrics

- **Build Time:** < 5 minutos
- **Deploy Time:** < 3 minutos
- **Success Rate:** > 95%
- **MTTR:** < 30 minutos

### 2. Application Metrics

- **Response Time:** < 500ms (p95)
- **Uptime:** > 99.9%
- **Error Rate:** < 1%
- **Throughput:** Baseado na demanda

### 3. Business Metrics

- **Deployment Frequency:** Múltiplos por dia
- **Lead Time:** < 1 hora
- **Change Failure Rate:** < 5%
- **Mean Time to Recovery:** < 30 minutos

## 🔮 Roadmap Futuro

### 1. Melhorias Planejadas

- [ ] Implementar Blue/Green deployment
- [ ] Adicionar testes de carga automatizados
- [ ] Integrar com AWS X-Ray para tracing
- [ ] Implementar feature flags
- [ ] Adicionar notificações Slack/Teams

### 2. Otimizações

- [ ] Cache de dependências mais agressivo
- [ ] Paralelização de testes
- [ ] Otimização de imagens Docker
- [ ] CDN para assets estáticos

### 3. Segurança

- [ ] Implementar SAST/DAST
- [ ] Adicionar compliance checks
- [ ] Implementar secrets scanning
- [ ] Adicionar penetration testing automatizado

## 📚 Referências

- [AWS AppRunner Documentation](https://docs.aws.amazon.com/apprunner/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Prometheus Metrics](https://prometheus.io/docs/practices/naming/)
