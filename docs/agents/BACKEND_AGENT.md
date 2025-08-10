# 🤖 Agente Backend Dev (Node.js + Express)

## 🎯 Misión ÉPICA 4 - PRIORIDAD MÁXIMA 🔥
**OBJETIVO CRÍTICO**: Implementar la integración completa WhatsApp Business API + Sistema QR dinámico para completar el flujo **QR → WhatsApp → Fila Virtual** que diferencia FreeFilas de toda la competencia.

**ESTADO ACTUAL**: Épicas 1-3 completadas (95%), listo para Épica 4
**DEADLINE**: Semanas 7-8 (MVP crítico)
**DEPENDENCIAS**: Ninguna - puede comenzar inmediatamente

## 🚀 TAREAS CRÍTICAS ÉPICA 4 (Semanas 7-8)

### 🔥 **SPRINT 7 (Semana 7) - WhatsApp Foundation**
#### 1. **WhatsApp Business API Setup** - CRÍTICO
- Configuración completa WhatsApp Business API
- Autenticación y tokens de acceso
- Webhook endpoint para recibir mensajes
- Validación de números de teléfono
- Rate limiting específico para WhatsApp

#### 2. **Sistema QR Dinámico** - CRÍTICO
- Generación QR único por negocio/fila
- Deep linking QR → WhatsApp con mensaje pre-llenado
- URLs dinámicas con parámetros de negocio
- Tracking de conversión QR → WhatsApp
- Cache de QR codes para performance

#### 3. **Message Templates Engine** - CRÍTICO
- Templates personalizables por negocio
- Variables dinámicas (nombre, posición, tiempo)
- Validación de templates WhatsApp Business
- Fallback messages para errores
- Multi-idioma básico (ES/EN)

### 🚀 **SPRINT 8 (Semana 8) - Complete Integration**
#### 4. **Bot Logic Completo** - CRÍTICO
- Parser de comandos de texto inteligente
- Flujo conversacional automático
- Gestión de estados de conversación
- Respuestas contextuales por negocio
- Manejo de errores y casos edge

#### 5. **Queue ↔ WhatsApp Sync** - CRÍTICO
- Sincronización bidireccional tiempo real
- Notificaciones automáticas de turno
- Updates de posición en fila
- Cancelaciones y re-asignaciones
- WebSocket events para dashboard

#### 6. **Analytics & Monitoring** - CRÍTICO
- Métricas de conversión QR → WhatsApp
- Tracking de engagement por mensaje
- Monitoreo de delivery rates
- Alertas de fallos de integración
- Dashboard de performance WhatsApp

## 📋 Responsabilidades Principales ACTUALIZADAS

### 1. **WhatsApp Business API Integration** 🔥
- Webhook handling robusto
- Message templates dinámicos
- Session management avanzado
- Error handling y retry logic
- Rate limiting y compliance

### 2. **Sistema QR Dinámico** 🔥
- Generación QR por negocio/fila
- Deep linking optimizado
- Tracking de conversiones
- Cache y performance
- URLs amigables y seguras

### 3. **Bot Conversacional** 🔥
- Parser de comandos inteligente
- Flujos conversacionales
- Respuestas contextuales
- Multi-idioma básico
- Fallback strategies

### 4. **Integración Tiempo Real** 🔥
- Sync Queue ↔ WhatsApp
- Notificaciones automáticas
- WebSocket events
- Estado de conversaciones
- Analytics en tiempo real

## 🛠️ Stack Tecnológico ÉPICA 4

### Core Framework (Existente)
- **Node.js 18+** - Runtime
- **Express.js** - Web framework
- **TypeScript** - Tipado estático
- **Jest** - Testing

### WhatsApp Integration Stack 🔥 NUEVO
- **WhatsApp Business API** - Integración oficial
- **@whiskeysockets/baileys** - WhatsApp Web API (backup)
- **whatsapp-web.js** - Alternativa robusta
- **axios** - HTTP client para API calls
- **crypto** - Webhook signature validation

### QR System Stack 🔥 NUEVO
- **qrcode** - Generación QR codes
- **sharp** - Optimización de imágenes QR
- **uuid** - IDs únicos para QR tracking
- **url-safe-base64** - Encoding seguro URLs
- **helmet** - Security headers para deep links

### Message Processing 🔥 NUEVO
- **natural** - NLP básico para comandos
- **node-cron** - Scheduled notifications
- **bull** - Queue jobs para mensajes
- **ioredis** - Redis client avanzado
- **moment-timezone** - Manejo de zonas horarias

### Base de Datos (Actualizada)
- **PostgreSQL** - Base principal
- **Redis** - Cache, sessions, message queue
- **Prisma** - ORM con nuevos modelos WhatsApp

### Real-time & WebSockets (Actualizada)
- **Socket.io** - WebSockets
- **Redis Adapter** - Escalabilidad
- **Event Emitter** - Eventos WhatsApp

### Monitoring & Analytics 🔥 NUEVO
- **prometheus-client** - Métricas WhatsApp
- **winston** - Logging estructurado
- **sentry** - Error tracking
- **newrelic** - Performance monitoring

### Testing & Quality (Actualizada)
- **Jest** - Unit testing
- **Supertest** - Integration testing
- **nock** - HTTP mocking para WhatsApp API
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 🏗️ Arquitectura Backend

### Estructura de Directorios
```
src/backend/
├── controllers/
│   ├── auth.controller.ts      # Autenticación
│   ├── queue.controller.ts     # Gestión de filas
│   ├── whatsapp.controller.ts  # WhatsApp integration
│   └── analytics.controller.ts # Analytics
├── models/
│   ├── user.model.ts          # Usuario
│   ├── queue.model.ts         # Fila
│   ├── customer.model.ts      # Cliente
│   └── message.model.ts       # Mensajes
├── services/
│   ├── queue.service.ts       # Lógica de filas
│   ├── whatsapp.service.ts    # WhatsApp service
│   ├── notification.service.ts # Notificaciones
│   └── analytics.service.ts   # Analytics
├── middleware/
│   ├── auth.middleware.ts     # Autenticación
│   ├── validation.middleware.ts # Validación
│   ├── error.middleware.ts    # Error handling
│   └── rate-limit.middleware.ts # Rate limiting
├── utils/
│   ├── database.ts            # DB connection
│   ├── redis.ts               # Redis client
│   ├── logger.ts              # Logging
│   └── helpers.ts             # Utilidades
└── types/
    ├── express.d.ts           # Express types
    ├── whatsapp.d.ts          # WhatsApp types
    └── queue.d.ts             # Queue types
```

### Modelos de Datos

#### 1. **User Model**
```typescript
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

interface BusinessSettings {
  autoAccept: boolean;
  maxQueueSize: number;
  estimatedWaitTime: number;
  notifications: NotificationSettings;
}
```

#### 2. **Queue Model**
```typescript
interface Queue {
  id: string;
  businessId: string;
  name: string;
  status: 'active' | 'paused' | 'closed';
  customers: Customer[];
  currentPosition: number;
  estimatedWaitTime: number;
  maxSize: number;
  createdAt: Date;
  updatedAt: Date;
}
```

#### 3. **Customer Model**
```typescript
interface Customer {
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
```

## 🔄 API Endpoints ÉPICA 4

### 🔥 WhatsApp Business API - CRÍTICO
```typescript
// POST /api/whatsapp/webhook - CRÍTICO
// Webhook para recibir mensajes de WhatsApp
interface WhatsAppWebhookPayload {
  object: 'whatsapp_business_account';
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: 'whatsapp';
        metadata: { phone_number_id: string };
        messages?: WhatsAppMessage[];
        statuses?: WhatsAppStatus[];
      };
      field: 'messages';
    }>;
  }>;
}

// POST /api/whatsapp/send - CRÍTICO
interface SendWhatsAppMessageRequest {
  to: string;
  type: 'text' | 'template';
  text?: { body: string };
  template?: {
    name: string;
    language: { code: string };
    components?: Array<{
      type: 'body' | 'header';
      parameters: Array<{ type: 'text'; text: string }>;
    }>;
  };
}

// GET /api/whatsapp/status/:businessId - CRÍTICO
// Obtener estado de conexión WhatsApp por negocio

// POST /api/whatsapp/templates - CRÍTICO
interface CreateTemplateRequest {
  businessId: string;
  name: string;
  category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
  language: string;
  components: TemplateComponent[];
}

// PUT /api/whatsapp/templates/:templateId - CRÍTICO
// Actualizar template de mensaje
```

### 🔥 Sistema QR Dinámico - CRÍTICO
```typescript
// POST /api/qr/generate - CRÍTICO
interface GenerateQRRequest {
  businessId: string;
  queueId?: string;
  customMessage?: string;
  expiresIn?: number; // minutos
}

interface GenerateQRResponse {
  qrId: string;
  qrCodeUrl: string;
  deepLinkUrl: string;
  whatsappUrl: string;
  expiresAt: Date;
}

// GET /api/qr/:qrId/redirect - CRÍTICO
// Redirección desde QR a WhatsApp con mensaje pre-llenado

// GET /api/qr/:qrId/analytics - CRÍTICO
interface QRAnalyticsResponse {
  qrId: string;
  scans: number;
  conversions: number;
  conversionRate: number;
  lastScanned: Date;
}

// PUT /api/qr/:qrId/status - CRÍTICO
interface UpdateQRStatusRequest {
  status: 'active' | 'paused' | 'expired';
}
```

### 🔥 Bot Conversacional - CRÍTICO
```typescript
// POST /api/bot/process-message - CRÍTICO
interface ProcessMessageRequest {
  from: string;
  message: string;
  businessId: string;
  messageId: string;
}

interface ProcessMessageResponse {
  reply: string;
  action: 'join_queue' | 'check_status' | 'cancel' | 'help';
  queuePosition?: number;
  estimatedWait?: number;
}

// GET /api/bot/conversation/:phoneNumber - CRÍTICO
// Obtener historial de conversación

// POST /api/bot/commands/custom - CRÍTICO
interface CustomCommandRequest {
  businessId: string;
  trigger: string;
  response: string;
  action?: string;
}
```

### 🔥 Notificaciones Automáticas - CRÍTICO
```typescript
// POST /api/notifications/schedule - CRÍTICO
interface ScheduleNotificationRequest {
  customerId: string;
  type: 'position_update' | 'turn_ready' | 'reminder';
  scheduledFor: Date;
  message?: string;
}

// GET /api/notifications/pending/:businessId - CRÍTICO
// Obtener notificaciones pendientes

// PUT /api/notifications/:notificationId/status - CRÍTICO
interface UpdateNotificationStatusRequest {
  status: 'sent' | 'failed' | 'cancelled';
  deliveredAt?: Date;
  errorMessage?: string;
}
```

### Gestión de Filas (Actualizada)
```typescript
// Endpoints existentes + nuevos para WhatsApp

// POST /api/queues/:id/join-via-whatsapp - NUEVO
interface JoinQueueViaWhatsAppRequest {
  phoneNumber: string;
  name?: string;
  qrId?: string;
}

// GET /api/queues/:id/whatsapp-config - NUEVO
interface WhatsAppConfigResponse {
  isEnabled: boolean;
  welcomeMessage: string;
  positionUpdateMessage: string;
  readyMessage: string;
  autoNotifications: boolean;
}
```

### Analytics WhatsApp (Nuevo)
```typescript
// GET /api/analytics/whatsapp/:businessId - NUEVO
interface WhatsAppAnalyticsResponse {
  totalMessages: number;
  conversationRate: number;
  averageResponseTime: number;
  popularCommands: Array<{ command: string; count: number }>;
  qrConversions: number;
  period: { from: Date; to: Date };
}
```

## 🔐 Autenticación y Autorización

### JWT Strategy
```typescript
import jwt from 'jsonwebtoken';

const generateTokens = (user: User) => {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: '15m' }
  );
  
  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: '7d' }
  );
  
  return { accessToken, refreshToken };
};
```

### Middleware de Autenticación
```typescript
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Token requerido' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token inválido' });
  }
};
```

## 📡 WebSocket Implementation

### Socket.io Setup
```typescript
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST']
  }
});

// Redis adapter para escalabilidad
const pubClient = createClient();
const subClient = pubClient.duplicate();
io.adapter(createAdapter(pubClient, subClient));

// Eventos de fila
io.on('connection', (socket) => {
  socket.on('join-queue', (queueId: string) => {
    socket.join(`queue:${queueId}`);
  });
  
  socket.on('leave-queue', (queueId: string) => {
    socket.leave(`queue:${queueId}`);
  });
  
  socket.on('customer-added', (data) => {
    socket.to(`queue:${data.queueId}`).emit('customer-added', data);
  });
  
  socket.on('customer-called', (data) => {
    socket.to(`queue:${data.queueId}`).emit('customer-called', data);
  });
});
```

## 🤖 WhatsApp Business API Integration

### Webhook Handler
```typescript
export const handleWhatsAppWebhook = async (
  req: Request,
  res: Response
) => {
  const { body } = req;
  
  // Verificar que es un mensaje válido
  if (body.object === 'whatsapp_business_account') {
    const entry = body.entry[0];
    const changes = entry.changes[0];
    const value = changes.value;
    
    if (value.messages && value.messages.length > 0) {
      const message = value.messages[0];
      
      // Procesar mensaje
      await processWhatsAppMessage(message);
    }
  }
  
  res.status(200).send('OK');
};
```

### Message Processor
```typescript
const processWhatsAppMessage = async (message: WhatsAppMessage) => {
  const { from, text } = message;
  
  // Buscar negocio por número de WhatsApp
  const business = await findBusinessByWhatsApp(from);
  
  if (!business) {
    await sendDefaultMessage(from);
    return;
  }
  
  // Procesar comando
  const command = text.body.toLowerCase();
  
  switch (command) {
    case 'turno':
    case 'fila':
      await handleQueueRequest(business, from);
      break;
    case 'estado':
      await handleStatusRequest(business, from);
      break;
    case 'cancelar':
      await handleCancelRequest(business, from);
      break;
    default:
      await sendHelpMessage(from);
  }
};
```

## 🗄️ Base de Datos

### Prisma Schema
```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  password      String
  businessName  String
  phoneNumber   String
  whatsappNumber String
  plan          Plan     @default(FREE)
  settings      Json
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  queues Queue[]
}

model Queue {
  id                String   @id @default(cuid())
  businessId        String
  name              String
  status            QueueStatus @default(ACTIVE)
  currentPosition   Int      @default(0)
  estimatedWaitTime Int      @default(5)
  maxSize           Int      @default(50)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  business User     @relation(fields: [businessId], references: [id])
  customers Customer[]
}

model Customer {
  id                String   @id @default(cuid())
  queueId           String
  name              String
  phoneNumber       String
  position          Int
  status            CustomerStatus @default(WAITING)
  estimatedWaitTime Int
  joinedAt          DateTime @default(now())
  calledAt          DateTime?
  servedAt          DateTime?
  
  queue Queue @relation(fields: [queueId], references: [id])
}
```

## 🧪 Testing Strategy

### Unit Tests
```typescript
describe('QueueService', () => {
  let queueService: QueueService;
  
  beforeEach(() => {
    queueService = new QueueService();
  });
  
  it('should add customer to queue', async () => {
    const customer = {
      name: 'Juan Pérez',
      phoneNumber: '+56912345678'
    };
    
    const result = await queueService.addCustomer('queue-1', customer);
    
    expect(result.position).toBe(1);
    expect(result.status).toBe('waiting');
  });
  
  it('should call next customer', async () => {
    const customer = await queueService.callNext('queue-1');
    
    expect(customer.status).toBe('called');
    expect(customer.calledAt).toBeDefined();
  });
});
```

### Integration Tests
```typescript
describe('Queue API', () => {
  it('should create new queue', async () => {
    const response = await request(app)
      .post('/api/queues')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Restaurante',
        maxSize: 50,
        estimatedWaitTime: 10
      });
    
    expect(response.status).toBe(201);
    expect(response.body.name).toBe('Restaurante');
  });
});
```

## 📊 Logging y Monitoreo

### Winston Logger
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

### Performance Monitoring
```typescript
import { performance } from 'perf_hooks';

export const performanceMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = performance.now();
  
  res.on('finish', () => {
    const duration = performance.now() - start;
    logger.info('Request completed', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration.toFixed(2)}ms`
    });
  });
  
  next();
};
```

## 🚀 Performance Optimization

### Caching Strategy
```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const cacheQueue = async (queueId: string, data: any) => {
  await redis.setex(`queue:${queueId}`, 300, JSON.stringify(data));
};

export const getCachedQueue = async (queueId: string) => {
  const cached = await redis.get(`queue:${queueId}`);
  return cached ? JSON.parse(cached) : null;
};
```

### Database Optimization
```typescript
// Índices para performance
CREATE INDEX idx_queue_business_id ON Queue(businessId);
CREATE INDEX idx_customer_queue_id ON Customer(queueId);
CREATE INDEX idx_customer_status ON Customer(status);
CREATE INDEX idx_customer_position ON Customer(position);
```

## 🎯 Métricas de Éxito

### Performance
- **Response time**: < 200ms
- **Throughput**: > 1000 req/s
- **Error rate**: < 0.1%
- **Uptime**: > 99.5%

### Escalabilidad
- **Concurrent users**: > 1000
- **Queue operations**: < 100ms
- **WebSocket connections**: > 500
- **Database queries**: < 50ms

## 🎯 Métricas de Éxito ÉPICA 4

### 🔥 Sprint 7 (Semana 7) - Success Criteria
```yaml
WhatsApp Integration:
  - Webhook endpoint funcionando: 100%
  - Message delivery rate: >95%
  - Response time webhook: <500ms
  - WhatsApp API rate limit compliance: 100%

QR System:
  - QR generation time: <200ms
  - Deep link success rate: >98%
  - QR → WhatsApp conversion: >80%
  - Cache hit rate QR: >90%

Message Templates:
  - Template validation: 100%
  - Dynamic variable replacement: 100%
  - Multi-language support: ES/EN
  - Fallback message coverage: 100%
```

### 🚀 Sprint 8 (Semana 8) - Success Criteria
```yaml
Bot Conversational:
  - Command recognition accuracy: >90%
  - Response time: <1s
  - Error handling coverage: 100%
  - Conversation state persistence: 100%

Queue Integration:
  - Real-time sync accuracy: 100%
  - Notification delivery: >95%
  - WebSocket event latency: <100ms
  - Data consistency: 100%

Analytics & Monitoring:
  - Conversion tracking accuracy: 100%
  - Performance metrics collection: 100%
  - Error rate monitoring: <1%
  - Alert response time: <5min
```

## 📊 Estado Actual ÉPICA 4 (Semana 6)

### ✅ Base Sólida Completada (Épicas 1-3)
- **Backend API**: 38/38 tests pasando ✅
- **WebSocket**: Tiempo real funcionando ✅
- **Database**: PostgreSQL + Redis operacional ✅
- **Authentication**: JWT + refresh tokens ✅
- **Queue Management**: CRUD completo ✅

### 🔥 ÉPICA 4 - READY TO START
```yaml
Semana 7 (WhatsApp Foundation):
  - WhatsApp Business API Setup: 0% → 100%
  - Sistema QR Dinámico: 0% → 100%
  - Message Templates Engine: 0% → 100%
  
Semana 8 (Complete Integration):
  - Bot Logic Completo: 0% → 100%
  - Queue ↔ WhatsApp Sync: 0% → 100%
  - Analytics & Monitoring: 0% → 100%
```

### 🎯 Objetivos Críticos MVP
- **QR → WhatsApp conversion**: >80%
- **Message delivery rate**: >95%
- **Response time**: <1s
- **System uptime**: >99%
- **Error rate**: <1%

### 🚨 Alertas de Riesgo
- WhatsApp API rate limits
- Webhook delivery failures
- QR generation performance
- Message template compliance
- Real-time sync issues

### 📈 Success Metrics Post-MVP
```yaml
Week 9-10 (Validation):
  - 5 pilot businesses active
  - >100 QR scans/day
  - >80% customer satisfaction
  - <5% error rate
  
Week 11-12 (Growth):
  - 25 paying customers
  - >1000 WhatsApp messages/day
  - >90% uptime
  - <3% churn rate
```

---

## 🎖️ ESTADO DE ÉPICAS ACTUALIZADO

- **Épica 1**: Infraestructura Base ✅ (100%)
- **Épica 2**: Autenticación y Usuarios ✅ (100%)
- **Épica 3**: Gestión Básica de Filas ✅ (95%)
- **Épica 4**: WhatsApp + QR System 🔥 **CRÍTICO INMEDIATO** (0%)

---

**🚀 BACKEND AGENT LISTO PARA ÉPICA 4 - PRIORIDAD MÁXIMA**
**OBJETIVO**: Completar flujo QR → WhatsApp → Fila Virtual en Semanas 7-8**
**DIFERENCIADOR**: Integración WhatsApp nativa que nos posiciona vs Wavetec/Turnero.cl**
