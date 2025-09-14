#!/bin/bash

# Terraform deployment script
set -e

ENVIRONMENT=${1:-dev}
ACTION=${2:-plan}

if [ "$ENVIRONMENT" != "dev" ] && [ "$ENVIRONMENT" != "prod" ]; then
    echo "Error: Environment must be 'dev' or 'prod'"
    exit 1
fi

if [ "$ACTION" != "plan" ] && [ "$ACTION" != "apply" ] && [ "$ACTION" != "destroy" ]; then
    echo "Error: Action must be 'plan', 'apply', or 'destroy'"
    exit 1
fi

echo "Running Terraform $ACTION for $ENVIRONMENT environment..."

# Initialize Terraform
terraform init

# Validate configuration
terraform validate

# Run the specified action
case $ACTION in
    plan)
        terraform plan -var-file="environments/${ENVIRONMENT}.tfvars" -out="${ENVIRONMENT}.tfplan"
        ;;
    apply)
        if [ -f "${ENVIRONMENT}.tfplan" ]; then
            terraform apply "${ENVIRONMENT}.tfplan"
        else
            terraform apply -var-file="environments/${ENVIRONMENT}.tfvars" -auto-approve
        fi
        ;;
    destroy)
        terraform destroy -var-file="environments/${ENVIRONMENT}.tfvars" -auto-approve
        ;;
esac

echo "Terraform $ACTION completed for $ENVIRONMENT environment"
