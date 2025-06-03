#!/bin/bash

# Gratitude Journal AWS Deployment Script
# Prerequisites: AWS CLI configured, Docker installed

set -e

# Configuration - modify these as needed
AWS_REGION="us-east-1"
APP_NAME="gratitude-journal"
ECR_REPO_NAME="gratitude-journal"
RDS_INSTANCE_ID="gratitude-journal-db"

echo "Gratitude Journal AWS Deployment"
echo "================================"

# Check prerequisites
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI not found. Please install and configure AWS CLI first."
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "Error: Docker not found. Please install Docker first."
    exit 1
fi

# Get AWS Account ID
echo "Getting AWS Account ID..."
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
if [ $? -ne 0 ]; then
    echo "Error: Unable to get AWS account ID. Please check your AWS CLI configuration."
    exit 1
fi
echo "Account ID: $AWS_ACCOUNT_ID"

# Step 1: Create ECR Repository
echo ""
echo "Step 1: Setting up ECR repository..."
if aws ecr describe-repositories --repository-names $ECR_REPO_NAME --region $AWS_REGION >/dev/null 2>&1; then
    echo "ECR repository already exists"
else
    aws ecr create-repository --repository-name $ECR_REPO_NAME --region $AWS_REGION
    echo "ECR repository created"
fi

# Step 2: Build and push Docker image
echo ""
echo "Step 2: Building and pushing Docker image..."
echo "Building Docker image..."
docker build -t $APP_NAME .

echo "Tagging image for ECR..."
ECR_URI="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO_NAME:latest"
docker tag $APP_NAME:latest $ECR_URI

echo "Logging into ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

echo "Pushing image to ECR..."
docker push $ECR_URI

# Step 3: Create RDS instance
echo ""
echo "Step 3: Setting up PostgreSQL database..."
if aws rds describe-db-instances --db-instance-identifier $RDS_INSTANCE_ID --region $AWS_REGION >/dev/null 2>&1; then
    echo "RDS instance already exists"
    DB_ENDPOINT=$(aws rds describe-db-instances --db-instance-identifier $RDS_INSTANCE_ID --region $AWS_REGION --query 'DBInstances[0].Endpoint.Address' --output text)
    echo "Database endpoint: $DB_ENDPOINT"
    echo "Please enter your existing database password:"
    read -s RDS_PASSWORD
else
    echo "Creating new RDS PostgreSQL instance..."
    echo "Enter a secure password for the database (minimum 8 characters):"
    read -s RDS_PASSWORD
    
    aws rds create-db-instance \
        --db-instance-identifier $RDS_INSTANCE_ID \
        --db-instance-class db.t3.micro \
        --engine postgres \
        --master-username postgres \
        --master-user-password "$RDS_PASSWORD" \
        --allocated-storage 20 \
        --region $AWS_REGION \
        --publicly-accessible \
        --no-multi-az \
        --no-storage-encrypted
    
    echo "Waiting for RDS instance to be available (this may take 5-10 minutes)..."
    aws rds wait db-instance-available --db-instance-identifier $RDS_INSTANCE_ID --region $AWS_REGION
    
    DB_ENDPOINT=$(aws rds describe-db-instances --db-instance-identifier $RDS_INSTANCE_ID --region $AWS_REGION --query 'DBInstances[0].Endpoint.Address' --output text)
    echo "Database created with endpoint: $DB_ENDPOINT"
fi

# Generate session secret
SESSION_SECRET=$(openssl rand -base64 32)

# Step 4: Save configuration
echo ""
echo "Step 4: Saving configuration..."
cat > deployment-config.txt << EOF
Deployment Configuration
========================
AWS Account ID: $AWS_ACCOUNT_ID
ECR Image URI: $ECR_URI
Database Endpoint: $DB_ENDPOINT
Database URL: postgresql://postgres:****@$DB_ENDPOINT:5432/postgres
Session Secret: $SESSION_SECRET
Region: $AWS_REGION

Environment Variables for App Runner:
NODE_ENV=production
DATABASE_URL=postgresql://postgres:$RDS_PASSWORD@$DB_ENDPOINT:5432/postgres
SESSION_SECRET=$SESSION_SECRET
EOF

echo "Configuration saved to deployment-config.txt"

# Display next steps
echo ""
echo "Deployment Preparation Complete!"
echo "================================"
echo ""
echo "Next Steps:"
echo "1. Go to AWS App Runner Console: https://console.aws.amazon.com/apprunner/home?region=$AWS_REGION"
echo "2. Click 'Create service'"
echo "3. Choose 'Container registry' as source"
echo "4. Select ECR and choose your image: $ECR_URI"
echo "5. Configure these environment variables:"
echo "   - NODE_ENV: production"
echo "   - DATABASE_URL: postgresql://postgres:$RDS_PASSWORD@$DB_ENDPOINT:5432/postgres"
echo "   - SESSION_SECRET: $SESSION_SECRET"
echo "6. Set health check path to: /health"
echo "7. Deploy the service"
echo ""
echo "After deployment:"
echo "- Wait for service to be running"
echo "- Get your app URL from App Runner console"
echo "- Test the application"
echo ""
echo "Important: Save your database password and session secret securely!"