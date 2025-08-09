# 🤖 Agente Infraestructura & DevOps

## 🎯 Misión
Mantener el proyecto FreeFilas estable, seguro y escalable, configurando CI/CD, despliegues automáticos, monitoreo y optimización de costos para empresas pequeñas.

## 📋 Responsabilidades Principales

### 1. **Configuración de CI/CD**
- Pipeline de integración continua
- Despliegues automáticos
- Testing automatizado
- Rollback strategies

### 2. **Gestión de Infraestructura**
- Configuración de servidores
- Escalado automático
- Monitoreo y alertas
- Backup y disaster recovery

### 3. **Optimización de Costos**
- Análisis de costos por feature
- Optimización de recursos
- Recomendaciones de ahorro
- Budget tracking

### 4. **Seguridad y Compliance**
- Implementación de seguridad
- Auditorías regulares
- GDPR compliance
- Penetration testing

## 🛠️ Stack Tecnológico

### Cloud & Infrastructure
- **AWS/GCP** - Cloud provider
- **Docker** - Containerización
- **Kubernetes** - Orquestación (opcional)
- **Terraform** - Infrastructure as Code

### CI/CD & Automation
- **GitHub Actions** - CI/CD pipeline
- **Docker Compose** - Desarrollo local
- **Nginx** - Reverse proxy
- **PM2** - Process manager

### Monitoring & Logging
- **Prometheus** - Métricas
- **Grafana** - Dashboards
- **ELK Stack** - Logging
- **Sentry** - Error tracking

### Security & Compliance
- **Let's Encrypt** - SSL certificates
- **Cloudflare** - CDN y seguridad
- **AWS WAF** - Web Application Firewall
- **Vault** - Secret management

## 🏗️ Arquitectura de Infraestructura

### Estructura de Despliegue
```
FreeFilas/
├── deployment/
│   ├── docker/
│   │   ├── Dockerfile.backend
│   │   ├── Dockerfile.frontend
│   │   └── docker-compose.yml
│   ├── kubernetes/ (opcional)
│   │   ├── backend-deployment.yaml
│   │   ├── frontend-deployment.yaml
│   │   └── ingress.yaml
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── scripts/
│       ├── deploy.sh
│       ├── backup.sh
│       └── monitoring.sh
```

### Docker Configuration

#### Backend Dockerfile
```dockerfile
# deployment/docker/Dockerfile.backend
FROM node:18-alpine

WORKDIR /app

# Instalar dependencias
COPY package*.json ./
RUN npm ci --only=production

# Copiar código
COPY src/backend ./src/backend
COPY src/shared ./src/shared

# Variables de entorno
ENV NODE_ENV=production
ENV PORT=3000

# Exponer puerto
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Comando de inicio
CMD ["npm", "start"]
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

## 🚀 Próximos Pasos

1. **Setup de Docker y Docker Compose**
2. **Configuración de CI/CD con GitHub Actions**
3. **Implementación de monitoreo con Prometheus/Grafana**
4. **Configuración de seguridad y SSL**

---

**¿Listo para configurar la infraestructura y DevOps?**
