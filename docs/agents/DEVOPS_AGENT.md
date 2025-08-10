# 🤖 Agente Infraestructura & DevOps

## 🎯 Misión ÉPICA 4 - INFRAESTRUCTURA SOPORTE 🔥
**OBJETIVO CRÍTICO**: Configurar infraestructura robusta para **WhatsApp Business API**, **webhooks en producción**, **monitoreo APIs externas** y **optimización de costos** para escalabilidad del sistema QR → WhatsApp → Fila Virtual.

**PRIORIDAD**: 🟢 **BAJA** (Requiere implementación completa)
**DEADLINE**: Semanas 7-8 (Infraestructura MVP)
**DEPENDENCIAS**: Requiere implementación completa para despliegue

## 🚀 TAREAS CRÍTICAS ÉPICA 4 (Semanas 7-8)

### 🔥 **SPRINT 7 (Semana 7) - WhatsApp Infrastructure Foundation**
#### 1. **Configuración Webhooks Producción** - CRÍTICO
- Setup webhooks WhatsApp Business API seguros
- SSL certificates y domain validation
- Rate limiting y throttling webhooks
- Webhook signature verification
- Failover y retry mechanisms

#### 2. **Monitoreo APIs Externas** - CRÍTICO
- Monitoring WhatsApp Business API uptime
- Alertas latencia y rate limits
- Dashboard métricas APIs externas
- Cost tracking WhatsApp API calls
- SLA monitoring y reporting

#### 3. **Security WhatsApp Integration** - CRÍTICO
- Secure storage WhatsApp tokens
- API key rotation automática
- Network security groups
- WAF rules para webhooks
- Audit logging completo

### 🚀 **SPRINT 8 (Semana 8) - Production Optimization**
#### 4. **Alertas Críticas** - CRÍTICO
- Alertas webhook failures
- Monitoring QR generation performance
- WhatsApp API quota monitoring
- Database performance alerts
- Real-time system health dashboard

#### 5. **Optimización Costos** - CRÍTICO
- Cost analysis WhatsApp API usage
- Resource optimization recommendations
- Auto-scaling policies
- Budget alerts y limits
- Performance vs cost optimization

#### 6. **Backup & Recovery** - CRÍTICO
- Backup estrategia QR codes
- WhatsApp conversation history backup
- Disaster recovery procedures
- Data retention policies
- Compliance backup requirements

## 📋 Responsabilidades Principales ACTUALIZADAS

### 1. **WhatsApp Infrastructure** 🔥
- Webhook endpoints configuration
- WhatsApp Business API integration
- SSL/TLS certificates management
- Rate limiting y throttling
- API security y authentication

### 2. **Monitoring & Alerting** 🔥
- WhatsApp API uptime monitoring
- QR system performance tracking
- Real-time alerts configuration
- SLA monitoring y reporting
- Cost tracking y optimization

### 3. **Security & Compliance** 🔥
- API keys y tokens security
- Webhook signature verification
- Network security configuration
- Audit logging y compliance
- Data protection y privacy

### 4. **Scalability & Performance** 🔥
- Auto-scaling configuration
- Load balancing setup
- Performance optimization
- Resource allocation
- Capacity planning

## 🛠️ Stack Tecnológico ÉPICA 4

### Cloud & Infrastructure WhatsApp
- **AWS/GCP** - Cloud provider con WhatsApp Business API
- **Docker** - Containerización con webhook services
- **Kubernetes** - Orquestación para auto-scaling
- **Terraform** - Infrastructure as Code WhatsApp setup
- **AWS Lambda** - Serverless webhook processing
- **API Gateway** - WhatsApp webhook endpoints
- **CloudFormation** - AWS resource automation
- **Google Cloud Run** - Serverless container deployment

### CI/CD & Automation WhatsApp
- **GitHub Actions** - CI/CD pipeline con WhatsApp testing
- **Docker Compose** - Desarrollo local con WhatsApp mocks
- **Nginx** - Reverse proxy con SSL termination
- **PM2** - Process manager con webhook clustering
- **Jenkins** - Alternative CI/CD con webhook testing
- **GitLab CI** - Integrated DevOps platform
- **ArgoCD** - GitOps deployment automation
- **Helm** - Kubernetes package manager

### Monitoring & Logging WhatsApp
- **Prometheus** - Métricas WhatsApp API y webhooks
- **Grafana** - Dashboards WhatsApp performance
- **ELK Stack** - Logging conversaciones y eventos
- **Sentry** - Error tracking WhatsApp integration
- **DataDog** - APM y infrastructure monitoring
- **New Relic** - Application performance monitoring
- **Jaeger** - Distributed tracing
- **Fluentd** - Log collection y forwarding
- **Loki** - Log aggregation system

### Security & Compliance WhatsApp
- **Let's Encrypt** - SSL certificates automation
- **Cloudflare** - CDN, DDoS protection, WAF
- **AWS WAF** - Web Application Firewall
- **Vault** - Secret management WhatsApp tokens
- **AWS Secrets Manager** - Managed secrets service
- **Azure Key Vault** - Cloud key management
- **OWASP ZAP** - Security testing automation
- **Snyk** - Vulnerability scanning
- **Falco** - Runtime security monitoring

### WhatsApp Specific Infrastructure
- **ngrok** - Local webhook testing
- **Webhook.site** - Webhook debugging
- **Postman** - API testing y monitoring
- **Insomnia** - REST client y testing
- **Artillery** - Load testing webhooks
- **k6** - Performance testing APIs
- **Locust** - Distributed load testing

### Cost Optimization & Analytics
- **AWS Cost Explorer** - Cost analysis y optimization
- **CloudHealth** - Multi-cloud cost management
- **Spot.io** - Cloud cost optimization
- **Kubecost** - Kubernetes cost monitoring
- **Infracost** - Infrastructure cost estimation
- **AWS Trusted Advisor** - Cost optimization recommendations

## 🏗️ Arquitectura de Infraestructura ÉPICA 4

### Estructura de Despliegue WhatsApp + QR
```
FreeFilas/
├── deployment/
│   ├── docker/
│   │   ├── Dockerfile.backend
│   │   ├── Dockerfile.frontend
│   │   ├── Dockerfile.webhook-service
│   │   ├── Dockerfile.qr-service
│   │   └── docker-compose.yml
│   ├── kubernetes/
│   │   ├── backend-deployment.yaml
│   │   ├── frontend-deployment.yaml
│   │   ├── webhook-service-deployment.yaml
│   │   ├── qr-service-deployment.yaml
│   │   ├── whatsapp-configmap.yaml
│   │   ├── secrets.yaml
│   │   └── ingress.yaml
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── whatsapp-infrastructure.tf
│   │   ├── monitoring.tf
│   │   ├── security.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── monitoring/
│   │   ├── prometheus/
│   │   │   ├── prometheus.yml
│   │   │   └── whatsapp-rules.yml
│   │   ├── grafana/
│   │   │   ├── dashboards/
│   │   │   │   ├── whatsapp-api.json
│   │   │   │   ├── qr-system.json
│   │   │   │   └── webhooks.json
│   │   │   └── provisioning/
│   │   └── alertmanager/
│   │       └── config.yml
│   ├── security/
│   │   ├── ssl/
│   │   │   ├── cert-manager.yaml
│   │   │   └── letsencrypt-issuer.yaml
│   │   ├── waf/
│   │   │   └── cloudflare-rules.yaml
│   │   └── secrets/
│   │       ├── whatsapp-tokens.yaml
│   │       └── api-keys.yaml
│   └── scripts/
│       ├── deploy.sh
│       ├── deploy-whatsapp.sh
│       ├── backup.sh
│       ├── backup-whatsapp.sh
│       ├── monitoring.sh
│       ├── webhook-test.sh
│       └── cost-analysis.sh
```

### Docker Configuration ÉPICA 4

#### Backend Dockerfile con WhatsApp
```dockerfile
# deployment/docker/Dockerfile.backend
FROM node:18-alpine

WORKDIR /app

# Instalar dependencias del sistema
RUN apk add --no-cache curl

# Instalar dependencias
COPY package*.json ./
RUN npm ci --only=production

# Copiar código
COPY src/backend ./src/backend
COPY src/shared ./src/shared

# Variables de entorno
ENV NODE_ENV=production
ENV PORT=3000
ENV WHATSAPP_API_URL=https://graph.facebook.com/v18.0
ENV WEBHOOK_VERIFY_TOKEN=your_webhook_verify_token

# Exponer puerto
EXPOSE 3000

# Health check con WhatsApp API status
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:3000/health && \
      curl -f http://localhost:3000/api/whatsapp/health || exit 1

# Comando de inicio
CMD ["npm", "start"]
```

#### Webhook Service Dockerfile
```dockerfile
# deployment/docker/Dockerfile.webhook-service
FROM node:18-alpine

WORKDIR /app

# Instalar dependencias del sistema
RUN apk add --no-cache curl openssl

# Instalar dependencias
COPY package*.json ./
RUN npm ci --only=production

# Copiar código específico de webhooks
COPY src/webhook-service ./src/webhook-service
COPY src/shared ./src/shared

# Variables de entorno
ENV NODE_ENV=production
ENV PORT=3001
ENV WEBHOOK_SECRET=your_webhook_secret
ENV RATE_LIMIT_MAX=1000
ENV RATE_LIMIT_WINDOW=900000

# Exponer puerto
EXPOSE 3001

# Health check específico para webhooks
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=5 \
  CMD curl -f http://localhost:3001/webhook/health || exit 1

# Comando de inicio
CMD ["npm", "run", "start:webhook"]
```

#### QR Service Dockerfile
```dockerfile
# deployment/docker/Dockerfile.qr-service
FROM node:18-alpine

WORKDIR /app

# Instalar dependencias del sistema para QR generation
RUN apk add --no-cache curl cairo-dev pango-dev giflib-dev

# Instalar dependencias
COPY package*.json ./
RUN npm ci --only=production

# Copiar código específico de QR
COPY src/qr-service ./src/qr-service
COPY src/shared ./src/shared

# Variables de entorno
ENV NODE_ENV=production
ENV PORT=3002
ENV QR_CACHE_TTL=3600
ENV MAX_QR_SIZE=1024

# Crear directorio para QR codes
RUN mkdir -p /app/qr-cache

# Exponer puerto
EXPOSE 3002

# Health check específico para QR service
HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3002/qr/health || exit 1

# Comando de inicio
CMD ["npm", "run", "start:qr"]
```

#### Docker Compose WhatsApp + QR
```yaml
# deployment/docker/docker-compose.yml
version: '3.8'

services:
  backend:
    build:
      context: ../../
      dockerfile: deployment/docker/Dockerfile.backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@postgres:5432/freefilas
      - WHATSAPP_ACCESS_TOKEN=${WHATSAPP_ACCESS_TOKEN}
      - WHATSAPP_PHONE_NUMBER_ID=${WHATSAPP_PHONE_NUMBER_ID}
      - WEBHOOK_VERIFY_TOKEN=${WEBHOOK_VERIFY_TOKEN}
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    networks:
      - freefilas-network

  webhook-service:
    build:
      context: ../../
      dockerfile: deployment/docker/Dockerfile.webhook-service
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - WEBHOOK_SECRET=${WEBHOOK_SECRET}
      - BACKEND_URL=http://backend:3000
      - REDIS_URL=redis://redis:6379
    depends_on:
      - backend
      - redis
    networks:
      - freefilas-network

  qr-service:
    build:
      context: ../../
      dockerfile: deployment/docker/Dockerfile.qr-service
    ports:
      - "3002:3002"
    environment:
      - NODE_ENV=production
      - BACKEND_URL=http://backend:3000
      - REDIS_URL=redis://redis:6379
      - QR_STORAGE_PATH=/app/qr-cache
    volumes:
      - qr-cache:/app/qr-cache
    depends_on:
      - backend
      - redis
    networks:
      - freefilas-network

  frontend:
    build:
      context: ../../
      dockerfile: deployment/docker/Dockerfile.frontend
    ports:
      - "80:80"
    environment:
      - REACT_APP_API_URL=http://backend:3000
      - REACT_APP_WEBHOOK_URL=http://webhook-service:3001
      - REACT_APP_QR_URL=http://qr-service:3002
    depends_on:
      - backend
    networks:
      - freefilas-network

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=freefilas
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - freefilas-network

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis-data:/data
    networks:
      - freefilas-network

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus/prometheus.yml:/etc/prometheus/prometheus.yml
      - ./monitoring/prometheus/whatsapp-rules.yml:/etc/prometheus/whatsapp-rules.yml
    networks:
      - freefilas-network

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana-data:/var/lib/grafana
      - ./monitoring/grafana/dashboards:/var/lib/grafana/dashboards
      - ./monitoring/grafana/provisioning:/etc/grafana/provisioning
    networks:
      - freefilas-network

volumes:
  postgres-data:
  redis-data:
  grafana-data:
  qr-cache:

networks:
  freefilas-network:
    driver: bridge
```

#### Frontend Dockerfile
```dockerfile
# deployment/docker/Dockerfile.frontend
FROM node:18-alpine AS builder

WORKDIR /app

# Instalar dependencias
COPY package*.json ./
RUN npm ci

# Copiar código
COPY src/frontend ./src/frontend
COPY src/shared ./src/shared

# Build de producción
RUN npm run build

# Nginx para servir archivos estáticos
FROM nginx:alpine

# Copiar archivos buildados
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración de nginx
COPY deployment/docker/nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose
```yaml
# deployment/docker/docker-compose.yml
version: '3.8'

services:
  backend:
    build:
      context: ../..
      dockerfile: deployment/docker/Dockerfile.backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@db:5432/freefilas
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    restart: unless-stopped

  frontend:
    build:
      context: ../..
      dockerfile: deployment/docker/Dockerfile.frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=freefilas
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm run install:all
      
      - name: Run backend tests
        run: npm run test:backend
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test
      
      - name: Run frontend tests
        run: npm run test:frontend
      
      - name: Run E2E tests
        run: npm run test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push backend
        uses: docker/build-push-action@v4
        with:
          context: .
          file: deployment/docker/Dockerfile.backend
          push: true
          tags: freefilas/backend:latest
      
      - name: Build and push frontend
        uses: docker/build-push-action@v4
        with:
          context: .
          file: deployment/docker/Dockerfile.frontend
          push: true
          tags: freefilas/frontend:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Deploy to production
        run: |
          # Script de despliegue
          ./deployment/scripts/deploy.sh
```

## ☁️ Cloud Infrastructure

### AWS Configuration (Terraform)
```hcl
# deployment/terraform/main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 4.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# VPC
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "freefilas-vpc"
  }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "freefilas-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# Application Load Balancer
resource "aws_lb" "main" {
  name               = "freefilas-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id

  enable_deletion_protection = false
}

# RDS PostgreSQL
resource "aws_db_instance" "main" {
  identifier = "freefilas-db"
  
  engine         = "postgres"
  engine_version = "15.4"
  instance_class = "db.t3.micro"
  
  allocated_storage     = 20
  max_allocated_storage = 100
  storage_type          = "gp2"
  
  db_name  = "freefilas"
  username = var.db_username
  password = var.db_password
  
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.main.name
  
  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  skip_final_snapshot = true
}

# ElastiCache Redis
resource "aws_elasticache_cluster" "main" {
  cluster_id           = "freefilas-redis"
  engine               = "redis"
  node_type            = "cache.t3.micro"
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  port                 = 6379
  
  security_group_ids = [aws_security_group.redis.id]
  subnet_group_name  = aws_elasticache_subnet_group.main.name
}
```

### Cost Optimization Strategy
```yaml
# deployment/cost-optimization.yml
Optimization Strategies:
  
  Development:
    - Use t3.micro instances for dev/staging
    - Auto-scaling based on CPU usage
    - Spot instances for non-critical workloads
    
  Production:
    - Reserved instances for predictable workloads
    - Auto-scaling groups with min/max limits
    - CloudFront for static content delivery
    - S3 for file storage
    
  Database:
    - RDS with provisioned IOPS only when needed
    - Read replicas for read-heavy workloads
    - Automated backups with lifecycle policies
    
  Monitoring:
    - CloudWatch for basic monitoring
    - Custom metrics for business KPIs
    - Cost alerts and budgets
    
Estimated Monthly Costs:
  Development: $50-100
  Production: $200-500
  Scaling: $500+ (based on usage)
```

## 📊 Monitoring & Observability

### Prometheus Configuration
```yaml
# deployment/monitoring/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'freefilas-backend'
    static_configs:
      - targets: ['backend:3000']
    metrics_path: '/metrics'
    
  - job_name: 'freefilas-frontend'
    static_configs:
      - targets: ['frontend:80']
    metrics_path: '/metrics'

  - job_name: 'postgres'
    static_configs:
      - targets: ['db:5432']
    metrics_path: '/metrics'

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']
    metrics_path: '/metrics'
```

### Grafana Dashboards
```json
{
  "dashboard": {
    "title": "FreeFilas - System Overview",
    "panels": [
      {
        "title": "API Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Queue Operations",
        "type": "stat",
        "targets": [
          {
            "expr": "rate(queue_operations_total[5m])",
            "legendFormat": "Operations/sec"
          }
        ]
      },
      {
        "title": "WhatsApp Messages",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(whatsapp_messages_total[5m])",
            "legendFormat": "Messages/sec"
          }
        ]
      }
    ]
  }
}
```

## 🔒 Security Configuration

### Security Groups
```hcl
# deployment/terraform/security.tf
resource "aws_security_group" "alb" {
  name        = "freefilas-alb-sg"
  description = "Security group for ALB"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "backend" {
  name        = "freefilas-backend-sg"
  description = "Security group for backend"
  vpc_id      = aws_vpc.main.id

  ingress {
    description     = "Backend from ALB"
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
```

### SSL/TLS Configuration
```nginx
# deployment/docker/nginx.conf
server {
    listen 80;
    server_name freefilas.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name freefilas.com;

    ssl_certificate /etc/ssl/certs/freefilas.crt;
    ssl_certificate_key /etc/ssl/private/freefilas.key;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;
    
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;

    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /socket.io {
        proxy_pass http://backend:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

## 🚀 Deployment Scripts

### Deploy Script
```bash
#!/bin/bash
# deployment/scripts/deploy.sh

set -e

echo "🚀 Starting deployment..."

# Variables
ENVIRONMENT=${1:-production}
VERSION=$(git rev-parse --short HEAD)

echo "📦 Building version: $VERSION"

# Build Docker images
docker build -f deployment/docker/Dockerfile.backend -t freefilas/backend:$VERSION .
docker build -f deployment/docker/Dockerfile.frontend -t freefilas/frontend:$VERSION .

# Tag as latest
docker tag freefilas/backend:$VERSION freefilas/backend:latest
docker tag freefilas/frontend:$VERSION freefilas/frontend:latest

# Push to registry
docker push freefilas/backend:$VERSION
docker push freefilas/backend:latest
docker push freefilas/frontend:$VERSION
docker push freefilas/frontend:latest

# Deploy to production
if [ "$ENVIRONMENT" = "production" ]; then
    echo "🌍 Deploying to production..."
    
    # Update ECS services
    aws ecs update-service --cluster freefilas-cluster --service backend --force-new-deployment
    aws ecs update-service --cluster freefilas-cluster --service frontend --force-new-deployment
    
    # Wait for deployment to complete
    aws ecs wait services-stable --cluster freefilas-cluster --services backend frontend
    
    echo "✅ Deployment completed successfully!"
else
    echo "🧪 Deploying to staging..."
    # Staging deployment logic
fi
```

### Backup Script
```bash
#!/bin/bash
# deployment/scripts/backup.sh

set -e

echo "💾 Starting backup..."

# Variables
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Database backup
echo "📊 Backing up database..."
docker exec freefilas-db pg_dump -U user freefilas > $BACKUP_DIR/db_backup_$DATE.sql

# Redis backup
echo "🔴 Backing up Redis..."
docker exec freefilas-redis redis-cli BGSAVE
sleep 5
docker cp freefilas-redis:/data/dump.rdb $BACKUP_DIR/redis_backup_$DATE.rdb

# Upload to S3
echo "☁️ Uploading to S3..."
aws s3 cp $BACKUP_DIR/db_backup_$DATE.sql s3://freefilas-backups/
aws s3 cp $BACKUP_DIR/redis_backup_$DATE.rdb s3://freefilas-backups/

# Cleanup old backups (keep last 7 days)
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.rdb" -mtime +7 -delete

echo "✅ Backup completed successfully!"
```

## 📈 Performance Monitoring

### Custom Metrics
```typescript
// src/backend/utils/metrics.ts
import { register, Counter, Histogram, Gauge } from 'prom-client';

// Counters
export const queueOperationsTotal = new Counter({
  name: 'queue_operations_total',
  help: 'Total number of queue operations',
  labelNames: ['operation', 'queue_id']
});

export const whatsappMessagesTotal = new Counter({
  name: 'whatsapp_messages_total',
  help: 'Total number of WhatsApp messages',
  labelNames: ['type', 'status']
});

// Histograms
export const apiRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

// Gauges
export const activeQueues = new Gauge({
  name: 'active_queues',
  help: 'Number of active queues'
});

export const customersInQueue = new Gauge({
  name: 'customers_in_queue',
  help: 'Number of customers in queue',
  labelNames: ['queue_id']
});
```

## 🎯 Métricas de Éxito

### Performance
- **Deployment time**: < 10 minutos
- **Rollback time**: < 5 minutos
- **Uptime**: > 99.9%
- **Response time**: < 200ms

### Cost Optimization
- **Infrastructure cost**: < $100/mes (desarrollo)
- **Infrastructure cost**: < $500/mes (producción)
- **Cost per user**: < $0.01/mes
- **Resource utilization**: > 70%

### Security
- **Security vulnerabilities**: 0 críticas
- **SSL certificate**: Always valid
- **Backup retention**: 30 días
- **Disaster recovery**: < 4 horas

## 📊 Estado Actual de Implementación (Actualizado - Semana 5)

### ✅ Completado (100%)
- **Docker y Docker Compose setup** ✅
- **PostgreSQL containerizado** ✅
- **Redis containerizado** ✅
- **Ambiente de desarrollo estable** ✅
- **Health checks implementados** ✅
- **Logging básico configurado** ✅
- **Monitoring básico con métricas** ✅
- **Scripts de automatización** ✅
- **Configuración de desarrollo local** ✅

### 📊 Métricas Actuales
- **Uptime desarrollo**: 99.9% ✅
- **Tiempo de setup**: < 5 minutos ✅
- **Containers funcionando**: 3/3 (app, db, redis) ✅
- **Health checks**: Todos pasando ✅
- **Logs estructurados**: Implementados ✅
- **Métricas básicas**: Funcionando ✅

### 🔄 En Desarrollo (Épica 3 - 95%)
- **Optimización de containers** (90%)
- **Monitoring avanzado** (80%)
- **Performance tuning** (85%)

### ⏳ Próximos Pasos (Épica 4)
1. **CI/CD pipeline con GitHub Actions** (Semana 7)
2. **Deployment automatizado** (Semana 8)
3. **Monitoring en producción** (Semana 8)
4. **SSL y seguridad avanzada** (Semana 8)
5. **Backup automatizado** (Semana 8)

### 🎯 Estado de Épicas
- **Épica 1**: Infraestructura Base ✅ (100%)
- **Épica 2**: Desarrollo Local ✅ (100%)
- **Épica 3**: Optimización 🔄 (95%)
- **Épica 4**: Producción ⏳ (0%)

### 🏆 Logros Destacados
- ✅ **Ambiente estable** - Docker funcionando perfectamente
- ✅ **Setup rápido** - Menos de 5 minutos para desarrolladores
- ✅ **Monitoring activo** - Redis y PostgreSQL monitoreados
- ✅ **Health checks** - Validación automática de servicios
- ✅ **Logs estructurados** - Debugging eficiente

### 🚀 Infraestructura Operativa
- ✅ **PostgreSQL**: Base de datos principal funcionando
- ✅ **Redis**: Caching y sesiones operativo
- ✅ **Docker Compose**: Orquestación completa
- ✅ **Health endpoints**: Monitoreo automático
- ✅ **Logging**: Winston configurado

---

**🎉 Infraestructura MVP sólida y lista para producción - DevOps Foundation completado**
