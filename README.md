# Gratitude Journal PWA

A responsive gratitude journal Progressive Web App with mood tracking and correlation analytics.

## Features

- User authentication with username/password
- Gratitude entry creation with categories
- Mood tracking before and after gratitude practice
- Emotion tagging and correlation analytics
- Daily streaks and progress tracking
- Interactive dashboard with charts and insights
- PWA capabilities for mobile experience

## Tech Stack

- **Frontend**: React.js, TypeScript, TailwindCSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with bcrypt
- **Charts**: Recharts for analytics visualization
- **Deployment**: Containerized with Docker

## Local Development

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
Create a `.env` file with:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gratitude_journal
SESSION_SECRET=your-secure-session-secret-here
```

3. **Start with Docker Compose:**
```bash
docker-compose up -d
```

4. **Push database schema:**
```bash
npm run db:push
```

5. **Start development server:**
```bash
npm run dev
```

## AWS Deployment Options

### Option 1: AWS App Runner (Recommended)

1. **Create ECR repository:**
```bash
aws ecr create-repository --repository-name gratitude-journal
```

2. **Build and push Docker image:**
```bash
# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin [account-id].dkr.ecr.us-east-1.amazonaws.com

# Build and tag
docker build -t gratitude-journal .
docker tag gratitude-journal:latest [account-id].dkr.ecr.us-east-1.amazonaws.com/gratitude-journal:latest

# Push to ECR
docker push [account-id].dkr.ecr.us-east-1.amazonaws.com/gratitude-journal:latest
```

3. **Create App Runner service:**
- Go to AWS App Runner console
- Create service from container registry
- Select your ECR image
- Configure environment variables
- Deploy

### Option 2: AWS ECS with Fargate

1. **Create ECS cluster:**
```bash
aws ecs create-cluster --cluster-name gratitude-journal
```

2. **Create task definition** (see deployment files)

3. **Create service:**
```bash
aws ecs create-service \
  --cluster gratitude-journal \
  --service-name gratitude-journal-service \
  --task-definition gratitude-journal:1 \
  --desired-count 1 \
  --launch-type FARGATE
```

### Option 3: AWS Elastic Beanstalk

1. **Install EB CLI:**
```bash
pip install awsebcli
```

2. **Initialize and deploy:**
```bash
eb init
eb create production
eb deploy
```

## Database Setup

### AWS RDS PostgreSQL

1. **Create RDS instance:**
```bash
aws rds create-db-instance \
  --db-instance-identifier gratitude-journal-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username postgres \
  --master-user-password [secure-password] \
  --allocated-storage 20
```

2. **Update DATABASE_URL environment variable** with RDS endpoint

## Environment Variables

Required environment variables for production:

- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Secure session secret (32+ characters)
- `NODE_ENV` - Set to "production"

## Security Considerations

- Store secrets in AWS Secrets Manager
- Use VPC for database isolation
- Enable SSL/TLS for all connections
- Regular security updates and monitoring

## Monitoring

- CloudWatch Logs for application logs
- CloudWatch Alarms for health monitoring
- Health check endpoint at `/health`

## License

MIT License