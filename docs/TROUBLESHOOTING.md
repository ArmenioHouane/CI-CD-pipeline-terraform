# Guia de Troubleshooting

Este guia ajuda a diagnosticar e resolver problemas comuns na pipeline CI/CD.

## 🚨 Problemas Comuns

### 1. Falhas na Pipeline

#### 1.1. Testes Falhando

**Sintomas:**
- Pipeline para no estágio de testes
- Mensagem: "Tests failed"

**Diagnóstico:**
\`\`\`bash
# Executar testes localmente
npm test

# Verificar coverage
npm run test:coverage

# Testes de integração
npm run test:integration
\`\`\`

**Soluções:**
1. Corrigir testes quebrados
2. Atualizar snapshots se necessário
3. Verificar dependências desatualizadas

#### 1.2. Build Docker Falhando

**Sintomas:**
- Erro durante docker build
- "No space left on device"
- Dependências não encontradas

**Diagnóstico:**
\`\`\`bash
# Build local
docker build -t test-app .

# Verificar logs
docker build --no-cache -t test-app .
\`\`\`

**Soluções:**
\`\`\`bash
# Limpar cache Docker
docker system prune -a

# Verificar Dockerfile
# Corrigir dependências no package.json
\`\`\`

#### 1.3. Deploy Falhando

**Sintomas:**
- Terraform apply falha
- AppRunner service não inicia
- Health checks falhando

**Diagnóstico:**
\`\`\`bash
# Verificar estado Terraform
terraform show

# Logs do AppRunner
aws logs tail /aws/apprunner/cicd-pipeline-dev --follow

# Status do serviço
aws apprunner describe-service --service-arn YOUR_ARN
\`\`\`

### 2. Problemas de Infraestrutura

#### 2.1. Terraform State Lock

**Sintomas:**
- "Error locking state"
- Pipeline trava no Terraform

**Diagnóstico:**
\`\`\`bash
# Verificar locks
terraform force-unlock LOCK_ID
\`\`\`

**Soluções:**
\`\`\`bash
# Aguardar timeout natural (15 minutos)
# Ou forçar unlock se necessário
terraform force-unlock LOCK_ID

# Verificar se outro processo está rodando
\`\`\`

#### 2.2. Permissões AWS

**Sintomas:**
- "Access Denied"
- "User is not authorized"

**Diagnóstico:**
\`\`\`bash
# Verificar identidade
aws sts get-caller-identity

# Verificar role
aws iam get-role --role-name ROLE_NAME

# Testar permissões
aws apprunner list-services
\`\`\`

**Soluções:**
1. Verificar ARN do role nos secrets
2. Confirmar trust policy do role
3. Verificar políticas anexadas

#### 2.3. AppRunner Service Issues

**Sintomas:**
- Serviço não inicia
- Health checks falhando
- Timeout durante deploy

**Diagnóstico:**
\`\`\`bash
# Status detalhado
aws apprunner describe-service --service-arn YOUR_ARN

# Logs da aplicação
aws logs tail /aws/apprunner/cicd-pipeline-dev --follow

# Operações recentes
aws apprunner list-operations --service-arn YOUR_ARN
\`\`\`

**Soluções:**
1. Verificar configuração de health check
2. Confirmar variáveis de ambiente
3. Verificar recursos (CPU/Memory)

### 3. Problemas de Aplicação

#### 3.1. Health Checks Falhando

**Sintomas:**
- `/health` retorna 500
- Timeout nos health checks
- Aplicação não responde

**Diagnóstico:**
\`\`\`bash
# Testar localmente
curl -f http://localhost:3000/health

# Usar script de health check
node scripts/health-check.js https://your-url.com

# Verificar logs
aws logs tail /aws/apprunner/cicd-pipeline-dev --follow
\`\`\`

**Soluções:**
1. Verificar dependências da aplicação
2. Confirmar variáveis de ambiente
3. Verificar conectividade de rede

#### 3.2. Performance Issues

**Sintomas:**
- Resposta lenta
- Timeouts frequentes
- Alta utilização de CPU/Memory

**Diagnóstico:**
\`\`\`bash
# Load test
node scripts/load-test.js https://your-url.com --concurrency 10

# Verificar métricas
curl https://your-url.com/metrics

# Logs de performance
aws logs filter-log-events --log-group-name /aws/apprunner/cicd-pipeline-dev --filter-pattern "ERROR"
\`\`\`

**Soluções:**
1. Otimizar código da aplicação
2. Aumentar recursos (CPU/Memory)
3. Implementar cache
4. Otimizar queries de banco

### 4. Problemas de Segurança

#### 4.1. Vulnerabilidades Detectadas

**Sintomas:**
- Security scan falha
- Vulnerabilidades críticas encontradas

**Diagnóstico:**
\`\`\`bash
# Audit local
npm audit

# Verificar dependências
npm audit --audit-level=high

# Scan com Snyk
npx snyk test
\`\`\`

**Soluções:**
\`\`\`bash
# Atualizar dependências
npm audit fix

# Atualizar manualmente
npm update

# Verificar alternativas
npm audit fix --force
\`\`\`

#### 4.2. Secrets Expostos

**Sintomas:**
- Secrets aparecem em logs
- Erro de autenticação

**Diagnóstico:**
1. Verificar logs da pipeline
2. Confirmar configuração de secrets
3. Verificar variáveis de ambiente

**Soluções:**
1. Rotacionar secrets comprometidos
2. Configurar masking adequado
3. Revisar código para hardcoded secrets

## 🔧 Ferramentas de Diagnóstico

### 1. Scripts Utilitários

\`\`\`bash
# Health check completo
npm run health-check https://your-url.com --verbose

# Smoke tests
npm run smoke-test https://your-url.com production

# Load test
npm run load-test https://your-url.com --duration 60
\`\`\`

### 2. Comandos AWS CLI

\`\`\`bash
# Listar serviços AppRunner
aws apprunner list-services

# Descrever serviço específico
aws apprunner describe-service --service-arn YOUR_ARN

# Logs em tempo real
aws logs tail /aws/apprunner/cicd-pipeline-dev --follow

# Métricas CloudWatch
aws cloudwatch get-metric-statistics \
  --namespace AWS/AppRunner \
  --metric-name CPUUtilization \
  --dimensions Name=ServiceName,Value=your-service \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-01T23:59:59Z \
  --period 300 \
  --statistics Average
\`\`\`

### 3. Comandos Terraform

\`\`\`bash
# Verificar estado atual
terraform show

# Planejar mudanças
terraform plan -var-file="environments/dev.tfvars"

# Refresh estado
terraform refresh -var-file="environments/dev.tfvars"

# Importar recurso existente
terraform import aws_apprunner_service.main SERVICE_ARN
\`\`\`

## 📊 Monitoramento Proativo

### 1. Alertas Recomendados

**CloudWatch Alarms:**
- CPU > 80% por 5 minutos
- Memory > 85% por 5 minutos
- Error rate > 5% por 2 minutos
- Response time > 2s (p95) por 3 minutos

### 2. Dashboards

**Métricas Essenciais:**
- Request rate
- Error rate
- Response time (p50, p95, p99)
- CPU/Memory utilization
- Active connections

### 3. Log Analysis

**Padrões para Monitorar:**
\`\`\`bash
# Erros críticos
aws logs filter-log-events \
  --log-group-name /aws/apprunner/cicd-pipeline-prod \
  --filter-pattern "ERROR"

# Requests lentos
aws logs filter-log-events \
  --log-group-name /aws/apprunner/cicd-pipeline-prod \
  --filter-pattern "[timestamp, requestId, duration > 1000]"

# Falhas de health check
aws logs filter-log-events \
  --log-group-name /aws/apprunner/cicd-pipeline-prod \
  --filter-pattern "health check failed"
\`\`\`

## 🚀 Procedimentos de Emergência

### 1. Rollback Rápido

\`\`\`bash
# Via Git (recomendado)
git revert HEAD
git push origin main

# Via Terraform (estado anterior)
terraform apply -var-file="environments/prod.tfvars" -target=module.apprunner

# Via AWS Console
# AppRunner > Service > Deployments > Rollback to previous
\`\`\`

### 2. Hotfix Deployment

\`\`\`bash
# Criar branch de hotfix
git checkout -b hotfix/critical-fix main

# Fazer correção
# ... editar arquivos ...

# Commit e push
git add .
git commit -m "hotfix: corrigir problema crítico"
git push origin hotfix/critical-fix

# Merge direto para main (bypass PR se necessário)
git checkout main
git merge hotfix/critical-fix
git push origin main
\`\`\`

### 3. Disaster Recovery

**Cenário: Perda completa do ambiente**

1. **Verificar backups:**
   \`\`\`bash
   # Terraform state
   aws s3 ls s3://your-terraform-state-bucket/

   # Código fonte
   git log --oneline -10
   \`\`\`

2. **Recriar infraestrutura:**
   \`\`\`bash
   cd terraform
   terraform init
   terraform apply -var-file="environments/prod.tfvars"
   \`\`\`

3. **Redeploy aplicação:**
   \`\`\`bash
   # Trigger manual da pipeline
   # Ou push para main
   git commit --allow-empty -m "trigger redeploy"
   git push origin main
   \`\`\`

## 📞 Escalação

### Níveis de Severidade

**P0 - Crítico (< 15 min)**
- Produção completamente indisponível
- Perda de dados
- Vulnerabilidade de segurança crítica

**P1 - Alto (< 1 hora)**
- Funcionalidade principal afetada
- Performance severamente degradada
- Pipeline completamente quebrada

**P2 - Médio (< 4 horas)**
- Funcionalidade secundária afetada
- Performance moderadamente degradada
- Alguns testes falhando

**P3 - Baixo (< 24 horas)**
- Problemas cosméticos
- Documentação desatualizada
- Melhorias de performance

### Contatos de Emergência

1. **DevOps Team Lead**
2. **Platform Engineering**
3. **Security Team** (para problemas de segurança)
4. **AWS Support** (para problemas de infraestrutura)

## 📚 Recursos Adicionais

### Documentação
- [AWS AppRunner Troubleshooting](https://docs.aws.amazon.com/apprunner/latest/dg/troubleshooting.html)
- [GitHub Actions Troubleshooting](https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows)
- [Terraform Troubleshooting](https://www.terraform.io/docs/internals/debugging.html)

### Ferramentas
- [AWS CLI](https://aws.amazon.com/cli/)
- [Terraform](https://www.terraform.io/)
- [Docker](https://www.docker.com/)
- [Node.js Debugging](https://nodejs.org/en/docs/guides/debugging-getting-started/)

### Comunidade
- [AWS AppRunner GitHub](https://github.com/aws/apprunner-roadmap)
- [Terraform AWS Provider](https://github.com/hashicorp/terraform-provider-aws)
- [GitHub Actions Community](https://github.community/c/github-actions)
