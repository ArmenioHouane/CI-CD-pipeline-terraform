# CI/CD Pipeline com GitHub Actions e AWS AppRunner

Este projeto demonstra uma implementação completa de pipeline CI/CD utilizando GitHub Actions para automatizar a integração contínua e entrega contínua de uma aplicação Node.js hospedada no AWS AppRunner.

## 🏗️ Arquitetura

- **Aplicação**: Node.js com Express
- **Infraestrutura**: AWS AppRunner provisionado via Terraform
- **CI/CD**: GitHub Actions
- **Ambientes**: Development e Production
- **Monitoramento**: Health checks automatizados

## 🚀 Funcionalidades

- ✅ Pipeline CI/CD automatizada
- ✅ Provisionamento de infraestrutura com Terraform
- ✅ Deploy automático em ambientes dev e prod
- ✅ Verificação de saúde da aplicação
- ✅ Rollback automático em caso de falha
- ✅ Variáveis de ambiente por ambiente

## 📋 Pré-requisitos

- Node.js 18+
- AWS CLI configurado
- Terraform 1.0+
- Conta GitHub com Actions habilitado

## 🛠️ Configuração do Ambiente de Desenvolvimento

### 1. Clone o repositório
\`\`\`bash
git clone https://github.com/seu-usuario/cicd-pipeline.git
cd cicd-pipeline
\`\`\`

### 2. Instale as dependências
\`\`\`bash
npm install
\`\`\`

### 3. Configure as variáveis de ambiente
\`\`\`bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
\`\`\`

### 4. Execute a aplicação localmente
\`\`\`bash
npm run dev
\`\`\`

A aplicação estará disponível em `http://localhost:3000`

## 🧪 Executando Testes

\`\`\`bash
# Testes unitários
npm test

# Testes com coverage
npm run test:coverage

# Testes de integração
npm run test:integration
\`\`\`

## 🏗️ Infraestrutura

A infraestrutura é gerenciada via Terraform e inclui:

- AWS AppRunner service
- IAM roles e políticas
- CloudWatch logs
- Variáveis de ambiente por ambiente

### Deploy da infraestrutura

\`\`\`bash
cd terraform
terraform init
terraform plan -var-file="environments/dev.tfvars"
terraform apply -var-file="environments/dev.tfvars"
\`\`\`

## 🔄 Pipeline CI/CD

A pipeline é executada automaticamente em:

- **Push para main**: Deploy em produção
- **Push para develop**: Deploy em desenvolvimento
- **Pull Requests**: Execução de testes

### Estágios da Pipeline

1. **Test**: Execução de testes unitários e de integração
2. **Build**: Build da aplicação e criação da imagem Docker
3. **Deploy Dev**: Deploy no ambiente de desenvolvimento
4. **Health Check**: Verificação da saúde da aplicação em dev
5. **Deploy Prod**: Deploy em produção (apenas se health check passou)

## 🔧 Configuração dos Secrets

Configure os seguintes secrets no GitHub:

\`\`\`
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION
DOCKER_REGISTRY_URL
\`\`\`

## 📊 Monitoramento

A aplicação inclui endpoints de monitoramento:

- `GET /health` - Status da aplicação
- `GET /metrics` - Métricas da aplicação
- `GET /ready` - Readiness probe

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Padrões de Commit

Utilizamos [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` documentação
- `style:` formatação
- `refactor:` refatoração
- `test:` testes
- `chore:` tarefas de manutenção

## 📝 Licença

Este projeto está licenciado sob a MIT License - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

Para dúvidas ou suporte, abra uma issue no GitHub ou entre em contato através de [email@exemplo.com](mailto:email@exemplo.com).

## 🔗 Links Úteis

- [AWS AppRunner Documentation](https://docs.aws.amazon.com/apprunner/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
