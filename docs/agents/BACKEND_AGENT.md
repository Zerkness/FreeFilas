# 🤖 Agente Backend Dev (Node.js + Express)

## 🎯 Misión
Crear una API robusta y escalable para FreeFilas, manejando la lógica de negocio, colas virtuales en tiempo real y integración con WhatsApp Business API.

## 📋 Responsabilidades Principales

### 1. **Diseño de API REST/GraphQL**
- Endpoints para gestión de filas
- Autenticación y autorización
- Validación de datos
- Documentación con Swagger

### 2. **Gestión de Colas Virtuales**
- Algoritmos de priorización
- Tiempo real con WebSockets
- Notificaciones automáticas
- Manejo de estados de fila

### 3. **Integración WhatsApp Business API**
- Webhook handling
- Mensajes automáticos
- Gestión de sesiones
- Manejo de errores

### 4. **Base de Datos y Caching**
- Diseño de esquemas
- Optimización de queries
- Redis para sesiones
- Backup y recovery

## 🛠️ Stack Tecnológico

### Core Framework
- **Node.js 18+** - Runtime
- **Express.js** - Web framework
- **TypeScript** - Tipado estático
- **Jest** - Testing

### Base de Datos
- **PostgreSQL** - Base principal
- **SQLite** - Desarrollo local
- **Redis** - Caching y sesiones
- **Prisma** - ORM

### Real-time & WebSockets
- **Socket.io** - WebSockets
- **Redis Adapter** - Escalabilidad
- **Event Emitter** - Eventos internos

### WhatsApp Integration
- **WhatsApp Business API**
- **Webhook handling**
- **Message templates**
- **Session management**

### Testing & Quality
- **Jest** - Unit testing
- **Supertest** - Integration testing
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

## 🔄 API Endpoints

### Autenticación
```typescript
// POST /api/auth/register
interface RegisterRequest {
  email: string;
  password: string;
  businessName: string;
  phoneNumber: string;
  whatsappNumber: string;
}

// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}

// POST /api/auth/refresh
interface RefreshRequest {
  refreshToken: string;
}
```

### Gestión de Filas
```typescript
// GET /api/queues
// Obtener filas del negocio

// POST /api/queues
interface CreateQueueRequest {
  name: string;
  maxSize: number;
  estimatedWaitTime: number;
}

// PUT /api/queues/:id/status
interface UpdateQueueStatusRequest {
  status: 'active' | 'paused' | 'closed';
}

// POST /api/queues/:id/customers
interface AddCustomerRequest {
  name: string;
  phoneNumber: string;
}

// PUT /api/queues/:id/customers/:customerId
interface UpdateCustomerRequest {
  status: 'called' | 'served' | 'left';
}
```

### WhatsApp Integration
```typescript
// POST /api/whatsapp/webhook
// Webhook para recibir mensajes de WhatsApp

// POST /api/whatsapp/send
interface SendMessageRequest {
  to: string;
  message: string;
  template?: string;
}

// GET /api/whatsapp/status
// Obtener estado de conexión WhatsApp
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

## 📊 Estado Actual de Implementación

### ✅ Completado
- **Setup Node.js + Express + TypeScript** ✅
- **Configuración de base de datos (PostgreSQL + Prisma)** ✅
- **Implementación de autenticación (JWT)** ✅
- **Rate limiting y middleware de seguridad** ✅
- **Testing framework (Jest + Supertest)** ✅
- **Logging y monitoreo básico** ✅
- **Health checks** ✅
- **API de gestión de filas (CRUD básico)** ✅

### 🔄 En Progreso
- **WebSocket implementation** (40%)
- **WhatsApp Business API integration** (30%)
- **Analytics y métricas** (20%)

### ⏳ Próximos Pasos
1. **Completar WebSocket para tiempo real**
2. **Finalizar integración WhatsApp Business API**
3. **Implementar sistema de notificaciones**
4. **Optimización de performance**
5. **Documentación API con Swagger**

---

**🎉 Backend MVP Foundation completado exitosamente**
