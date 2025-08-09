# 🏗️ Arquitectura del Sistema FreeFilas

## 📋 Visión General

FreeFilas es un sistema de filas virtuales que permite a pequeños y medianos negocios gestionar colas de clientes a través de WhatsApp, con un panel web para administración en tiempo real.

## 🎯 Principios de Arquitectura

### 1. **Simplicidad Primero**
- Arquitectura monolítica para MVP
- Componentes desacoplados para futura migración a microservicios
- APIs RESTful simples y documentadas

### 2. **Escalabilidad Gradual**
- SQLite para desarrollo → PostgreSQL para producción
- WebSockets con Redis adapter para escalado horizontal
- CDN y caching estratégico

### 3. **Confiabilidad**
- Manejo robusto de errores
- Retry logic para integraciones externas
- Monitoring y alertas proactivas

## 🏗️ Arquitectura de Alto Nivel

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   WhatsApp      │    │   Web Client    │    │   Mobile Web    │
│   Business API  │    │   (Dashboard)   │    │   (Customer)    │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          │              ┌───────▼──────────────────────▼───────┐
          │              │           Load Balancer              │
          │              │         (Nginx/Cloudflare)          │
          │              └───────┬──────────────────────────────┘
          │                      │
          │              ┌───────▼───────┐
          │              │   Frontend    │
          │              │  (React SPA)  │
          │              └───────┬───────┘
          │                      │
          │                      │ HTTP/WebSocket
          │                      │
          ▼              ┌───────▼───────┐
    ┌─────────────┐      │   Backend     │
    │  Webhook    │◄─────┤  (Node.js)    │
    │  Handler    │      │   Express     │
    └─────────────┘      └───────┬───────┘
                                 │
                         ┌───────▼───────┐
                         │   Database    │
                         │ (PostgreSQL)  │
                         └───────────────┘
```

## 🔧 Stack Tecnológico Detallado

### Backend
```yaml
Runtime: Node.js 18+
Framework: Express.js
Language: TypeScript
ORM: Prisma
Database: PostgreSQL (SQLite para dev)
Cache: Redis
WebSockets: Socket.io
Testing: Jest + Supertest
Validation: Zod
Authentication: JWT
```

### Frontend
```yaml
Framework: React 18
Language: TypeScript
Build Tool: Vite
UI Library: Ant Design
State Management: Zustand
HTTP Client: Axios
WebSocket Client: Socket.io-client
Testing: Jest + React Testing Library
E2E Testing: Cypress
```

### DevOps
```yaml
Containerization: Docker
Orchestration: Docker Compose
CI/CD: GitHub Actions
Cloud: AWS/GCP
Monitoring: Prometheus + Grafana
Logging: Winston + ELK Stack
Error Tracking: Sentry
```

## 📊 Modelo de Datos

### Entidades Principales

```typescript
// User (Business Owner)
interface User {
  id: string;
  email: string;
  businessName: string;
  phoneNumber: string;
  whatsappNumber: string;
  plan: 'free' | 'pro' | 'business' | 'enterprise';
  settings: BusinessSettings;
  createdAt: Date;
  updatedAt: Date;
}

// Queue
interface Queue {
  id: string;
  businessId: string;
  name: string;
  status: 'active' | 'paused' | 'closed';
  maxSize: number;
  estimatedWaitTime: number; // minutes
  currentPosition: number;
  createdAt: Date;
  updatedAt: Date;
}

// Customer in Queue
interface QueueCustomer {
  id: string;
  queueId: string;
  name: string;
  phoneNumber: string;
  position: number;
  status: 'waiting' | 'called' | 'served' | 'left';
  estimatedWaitTime: number;
  joinedAt: Date;
  calledAt?: Date;
  servedAt?: Date;
}

// WhatsApp Message
interface WhatsAppMessage {
  id: string;
  businessId: string;
  customerId?: string;
  from: string;
  to: string;
  message: string;
  type: 'text' | 'template' | 'interactive';
  status: 'sent' | 'delivered' | 'read' | 'failed';
  createdAt: Date;
}
```

## 🔄 Flujos de Datos Principales

### 1. Flujo de Solicitud de Turno
```
1. Cliente envía mensaje a WhatsApp Business
2. Webhook recibe mensaje en /api/whatsapp/webhook
3. Sistema identifica negocio por URL desde donde proviene el usuario, así como el mensaje predeterminado que envia el usuario.
4. Valida si hay fila activa
5. Agrega cliente a la fila
6. Envía confirmación con posición y tiempo estimado
7. Emite evento WebSocket para actualizar dashboard
8. Programa notificación cuando sea su turno
```

### 2. Flujo de Gestión de Fila
```
1. Negocio accede al dashboard web
2. Ve fila en tiempo real via WebSocket
3. Marca cliente como "llamado" o "atendido"
4. Sistema envía notificación WhatsApp al cliente
5. Actualiza posiciones de clientes restantes
6. Emite eventos WebSocket para sincronizar
```

### 3. Flujo de Notificaciones
```
1. Sistema calcula tiempo estimado de espera
2. Programa notificación 5 min antes del turno
3. Envía mensaje WhatsApp automático
4. Cliente puede confirmar o cancelar
5. Sistema actualiza estado y notifica al negocio
```

## 🔐 Seguridad

### Autenticación y Autorización
- JWT tokens con refresh token rotation
- Rate limiting por IP y usuario
- CORS configurado para dominios específicos
- Validación de entrada con Zod

### Protección de Datos
- Encriptación en tránsito (HTTPS/WSS)
- Encriptación en reposo para datos sensibles
- Anonimización de datos de clientes
- GDPR compliance desde el diseño

### WhatsApp Security
- Verificación de webhook signature
- Validación de números de teléfono
- Rate limiting para mensajes
- Detección de spam y abuse

## 📈 Escalabilidad

### Fase 1: Monolito (0-1000 usuarios)
- Single server con Docker Compose
- PostgreSQL single instance
- Redis single instance
- File-based logging

### Fase 2: Escalado Vertical (1K-10K usuarios)
- Servidor más potente
- PostgreSQL con read replicas
- Redis cluster
- Centralized logging

### Fase 3: Escalado Horizontal (10K+ usuarios)
- Load balancer con múltiples instancias
- Database sharding por región
- Redis cluster distribuido
- Microservicios por dominio

## 🔍 Monitoreo y Observabilidad

### Métricas Clave
```yaml
Business Metrics:
  - Queues created per day
  - Customers served per day
  - Average wait time
  - Customer satisfaction

Technical Metrics:
  - API response time
  - Error rate
  - Database query performance
  - WebSocket connection count

Infrastructure Metrics:
  - CPU/Memory usage
  - Disk I/O
  - Network latency
  - Uptime
```

### Alertas
- Error rate > 2%
- Response time > 500ms
- Database connections > 80%
- WhatsApp API failures

## 🚀 Deployment Strategy

### Environments
```yaml
Development:
  - Local Docker Compose
  - SQLite database
  - Mock WhatsApp API
  - Hot reload enabled

Staging:
  - Cloud deployment
  - PostgreSQL
  - WhatsApp test account
  - Production-like config

Production:
  - Multi-AZ deployment
  - Managed PostgreSQL
  - WhatsApp Business API
  - Full monitoring
```

### CI/CD Pipeline
1. Code push triggers GitHub Actions
2. Run tests (unit, integration, E2E)
3. Build Docker images
4. Deploy to staging
5. Run smoke tests
6. Deploy to production (manual approval)
7. Run health checks

## 📋 Próximos Pasos de Implementación

### Semana 1-2: Fundación
- [ ] Setup repositorio y estructura
- [ ] Configurar Docker Compose para desarrollo
- [ ] Implementar modelos de datos con Prisma
- [ ] Crear endpoints básicos de autenticación

### Semana 3-4: Core Features
- [ ] Implementar gestión de filas
- [ ] Integración básica con WhatsApp
- [ ] Dashboard React básico
- [ ] WebSocket para tiempo real

### Semana 5-6: Testing y Pulido
- [ ] Tests unitarios y de integración
- [ ] Testing E2E con Cypress
- [ ] Optimización de performance
- [ ] Documentación de API

### Semana 7-8: Deployment y Piloto
- [ ] Configurar CI/CD
- [ ] Deploy a staging
- [ ] Piloto con 3 restaurantes
- [ ] Monitoreo y métricas

---

**Esta arquitectura está diseñada para ser simple, escalable y mantenible, permitiendo un desarrollo ágil mientras se prepara para el crecimiento futuro.**