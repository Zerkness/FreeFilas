# 🤖 Agente Full-Stack Integrador

## 🎯 Misión
Coordinar y alinear el desarrollo entre frontend y backend, garantizando que el flujo de datos sea óptimo y que ambos sistemas trabajen en perfecta sincronización.

## 📋 Responsabilidades Principales

### 1. **Coordinación Frontend-Backend**
- Definir contratos de API
- Validar tipos compartidos
- Optimizar flujos de datos
- Resolver conflictos de integración

### 2. **Arquitectura de Datos**
- Diseñar modelos compartidos
- Optimizar transferencia de datos
- Implementar caching estratégico
- Gestionar estados de sincronización

### 3. **Estándares de Código**
- Definir convenciones de nomenclatura
- Establecer patrones de arquitectura
- Coordinar documentación técnica
- Mantener consistencia cross-stack

### 4. **Testing de Integración**
- Validar flujos end-to-end
- Probar escenarios de error
- Verificar performance de integración
- Asegurar compatibilidad de versiones

## 🛠️ Stack Tecnológico

### Herramientas de Integración
- **TypeScript** - Tipado compartido
- **OpenAPI/Swagger** - Documentación de API
- **Zod** - Validación de esquemas
- **Axios** - Cliente HTTP

### Herramientas de Testing
- **Jest** - Testing unitario
- **Supertest** - Testing de API
- **Cypress** - Testing E2E
- **Postman** - Testing de endpoints

### Herramientas de Desarrollo
- **ESLint** - Linting compartido
- **Prettier** - Formateo de código
- **Husky** - Git hooks
- **Conventional Commits** - Commits estandarizados

## 🏗️ Arquitectura de Integración

### Estructura de Tipos Compartidos
```
src/shared/
├── types/
│   ├── api.ts              # Tipos de API
│   ├── queue.ts            # Tipos de filas
│   ├── user.ts             # Tipos de usuario
│   └── whatsapp.ts         # Tipos de WhatsApp
├── constants/
│   ├── api.ts              # Constantes de API
│   ├── queue.ts            # Constantes de filas
│   └── validation.ts       # Reglas de validación
└── utils/
    ├── validation.ts       # Utilidades de validación
    ├── formatting.ts       # Formateo de datos
    └── helpers.ts          # Utilidades compartidas
```

### Tipos Compartidos
```typescript
// src/shared/types/api.ts
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// src/shared/types/queue.ts
export interface Queue {
  id: string;
  businessId: string;
  name: string;
  status: QueueStatus;
  currentPosition: number;
  estimatedWaitTime: number;
  maxSize: number;
  customers: Customer[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  queueId: string;
  name: string;
  phoneNumber: string;
  position: number;
  status: CustomerStatus;
  estimatedWaitTime: number;
  joinedAt: Date;
  calledAt?: Date;
  servedAt?: Date;
}

export type QueueStatus = 'active' | 'paused' | 'closed';
export type CustomerStatus = 'waiting' | 'called' | 'served' | 'left';
```

## 🔄 Flujos de Integración

### 1. **Flujo de Autenticación**
```typescript
// Backend: Generar tokens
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

// Frontend: Interceptor de requests
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await apiClient.post('/auth/refresh', {
            refreshToken,
          });
          localStorage.setItem('accessToken', response.data.accessToken);
          return apiClient.request(error.config);
        } catch (refreshError) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);
```

### 2. **Flujo de Gestión de Filas**
```typescript
// Backend: WebSocket events
io.on('connection', (socket) => {
  socket.on('join-queue', (queueId: string) => {
    socket.join(`queue:${queueId}`);
    // Emitir estado actual de la fila
    const queue = getQueue(queueId);
    socket.emit('queue-update', queue);
  });
  
  socket.on('customer-added', (data) => {
    // Actualizar base de datos
    const customer = await addCustomer(data.queueId, data.customer);
    // Emitir a todos los clientes conectados
    socket.to(`queue:${data.queueId}`).emit('customer-added', customer);
  });
  
  socket.on('customer-called', (data) => {
    // Actualizar base de datos
    const customer = await callCustomer(data.queueId, data.customerId);
    // Emitir a todos los clientes conectados
    socket.to(`queue:${data.queueId}`).emit('customer-called', customer);
  });
});

// Frontend: WebSocket hooks
export const useQueueWebSocket = (queueId: string) => {
  const [queue, setQueue] = useState<Queue | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  
  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_WS_URL!);
    setSocket(newSocket);
    
    newSocket.emit('join-queue', queueId);
    
    newSocket.on('queue-update', (updatedQueue: Queue) => {
      setQueue(updatedQueue);
    });
    
    newSocket.on('customer-added', (customer: Customer) => {
      setQueue(prev => prev ? {
        ...prev,
        customers: [...prev.customers, customer]
      } : null);
    });
    
    newSocket.on('customer-called', (customer: Customer) => {
      setQueue(prev => prev ? {
        ...prev,
        customers: prev.customers.map(c => 
          c.id === customer.id ? customer : c
        )
      } : null);
    });
    
    return () => {
      newSocket.close();
    };
  }, [queueId]);
  
  return { queue, socket };
};
```

### 3. **Flujo de WhatsApp Integration**
```typescript
// Backend: Webhook handler
export const handleWhatsAppWebhook = async (req: Request, res: Response) => {
  const { body } = req;
  
  if (body.object === 'whatsapp_business_account') {
    const message = body.entry[0].changes[0].value.messages[0];
    
    // Procesar mensaje
    const response = await processWhatsAppMessage(message);
    
    // Enviar respuesta
    await sendWhatsAppMessage(message.from, response);
    
    // Emitir evento WebSocket para actualizar UI
    io.emit('whatsapp-message', {
      from: message.from,
      message: message.text.body,
      timestamp: new Date()
    });
  }
  
  res.status(200).send('OK');
};

// Frontend: WhatsApp status monitoring
export const useWhatsAppStatus = () => {
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const [lastMessage, setLastMessage] = useState<string>('');
  
  useEffect(() => {
    const socket = io(process.env.REACT_APP_WS_URL!);
    
    socket.on('whatsapp-status', (data: { status: string; lastMessage: string }) => {
      setStatus(data.status);
      setLastMessage(data.lastMessage);
    });
    
    socket.on('whatsapp-message', (data: { from: string; message: string }) => {
      setLastMessage(`${data.from}: ${data.message}`);
    });
    
    return () => {
      socket.close();
    };
  }, []);
  
  return { status, lastMessage };
};
```

## 📊 Validación de Datos

### Esquemas de Validación Compartidos
```typescript
// src/shared/utils/validation.ts
import { z } from 'zod';

export const CustomerSchema = z.object({
  name: z.string().min(2, 'Nombre debe tener al menos 2 caracteres'),
  phoneNumber: z.string().regex(/^\+569\d{8}$/, 'Formato de teléfono inválido'),
});

export const QueueSchema = z.object({
  name: z.string().min(3, 'Nombre debe tener al menos 3 caracteres'),
  maxSize: z.number().min(1).max(1000),
  estimatedWaitTime: z.number().min(1).max(120),
});

export const UserSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Contraseña debe tener al menos 8 caracteres'),
  businessName: z.string().min(2, 'Nombre del negocio debe tener al menos 2 caracteres'),
  phoneNumber: z.string().regex(/^\+569\d{8}$/, 'Formato de teléfono inválido'),
  whatsappNumber: z.string().regex(/^\+569\d{8}$/, 'Formato de WhatsApp inválido'),
});

// Backend: Middleware de validación
export const validateRequest = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = await schema.parseAsync(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Datos inválidos',
          details: error.errors,
        });
      }
      next(error);
    }
  };
};

// Frontend: Validación de formularios
export const useFormValidation = <T>(schema: z.ZodSchema<T>) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const validate = (data: any): data is T => {
    try {
      schema.parse(data);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          newErrors[err.path.join('.')] = err.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };
  
  return { validate, errors };
};
```

## 🔧 Configuración de Desarrollo

### ESLint Config Compartido
```json
// .eslintrc.json
{
  "extends": [
    "@typescript-eslint/recommended",
    "prettier"
  ],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-explicit-any": "warn"
  },
  "overrides": [
    {
      "files": ["src/shared/**/*"],
      "rules": {
        "@typescript-eslint/explicit-function-return-type": "error"
      }
    }
  ]
}
```

### Prettier Config
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

### Husky Hooks
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  },
  "lint-staged": {
    "*.{js,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

## 🧪 Testing de Integración

### API Testing
```typescript
// tests/integration/api.test.ts
describe('Queue API Integration', () => {
  let authToken: string;
  
  beforeAll(async () => {
    // Login para obtener token
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    
    authToken = response.body.accessToken;
  });
  
  it('should create queue and add customer', async () => {
    // Crear fila
    const queueResponse = await request(app)
      .post('/api/queues')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Test Queue',
        maxSize: 50,
        estimatedWaitTime: 10
      });
    
    expect(queueResponse.status).toBe(201);
    const queueId = queueResponse.body.id;
    
    // Agregar cliente
    const customerResponse = await request(app)
      .post(`/api/queues/${queueId}/customers`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Juan Pérez',
        phoneNumber: '+56912345678'
      });
    
    expect(customerResponse.status).toBe(201);
    expect(customerResponse.body.position).toBe(1);
  });
});
```

### E2E Testing
```typescript
// tests/e2e/queue-flow.test.ts
describe('Queue Management E2E', () => {
  it('should complete full queue flow', () => {
    // Login
    cy.visit('/login');
    cy.get('[data-testid=email-input]').type('test@example.com');
    cy.get('[data-testid=password-input]').type('password123');
    cy.get('[data-testid=login-button]').click();
    
    // Crear fila
    cy.get('[data-testid=create-queue-button]').click();
    cy.get('[data-testid=queue-name-input]').type('Test Queue');
    cy.get('[data-testid=queue-max-size-input]').type('50');
    cy.get('[data-testid=save-queue-button]').click();
    
    // Verificar que la fila se creó
    cy.get('[data-testid=queue-list]').should('contain', 'Test Queue');
    
    // Agregar cliente
    cy.get('[data-testid=add-customer-button]').click();
    cy.get('[data-testid=customer-name-input]').type('Juan Pérez');
    cy.get('[data-testid=customer-phone-input]').type('+56912345678');
    cy.get('[data-testid=save-customer-button]').click();
    
    // Verificar que el cliente se agregó
    cy.get('[data-testid=customer-list]').should('contain', 'Juan Pérez');
  });
});
```

## 📈 Monitoreo de Integración

### Métricas de Performance
```typescript
// src/shared/utils/monitoring.ts
export const trackApiCall = (endpoint: string, duration: number, status: number) => {
  // Enviar métricas a sistema de monitoreo
  console.log(`API Call: ${endpoint} - ${duration}ms - ${status}`);
};

export const trackWebSocketEvent = (event: string, queueId: string) => {
  // Trackear eventos de WebSocket
  console.log(`WebSocket Event: ${event} - Queue: ${queueId}`);
};

// Frontend: Interceptor para tracking
apiClient.interceptors.response.use(
  (response) => {
    const duration = Date.now() - response.config.metadata.startTime;
    trackApiCall(response.config.url!, duration, response.status);
    return response;
  },
  (error) => {
    const duration = Date.now() - error.config.metadata.startTime;
    trackApiCall(error.config.url!, duration, error.response?.status || 0);
    return Promise.reject(error);
  }
);
```

## 🎯 Métricas de Éxito

### Integración
- **API response time**: < 200ms
- **WebSocket latency**: < 100ms
- **Data consistency**: 100%
- **Error rate**: < 0.1%

### Desarrollo
- **Type safety**: 100%
- **Code coverage**: > 90%
- **Build time**: < 2 minutos
- **Deployment time**: < 5 minutos

## 📊 Estado Actual de Integración

### ✅ Completado
- **Contratos de API definidos** ✅
- **Tipos compartidos con TypeScript** ✅
- **Testing de integración (auth)** ✅
- **Flujos de autenticación** ✅
- **Validación de datos con Zod** ✅
- **Error handling consistente** ✅
- **Estándares de código (ESLint, Prettier)** ✅

### 🔄 En Progreso
- **API de gestión de filas** (70%)
- **WebSocket integration** (30%)
- **Testing E2E** (20%)

### ⏳ Próximos Pasos
1. **Completar integración de gestión de filas**
2. **Implementar WebSocket para tiempo real**
3. **Configurar testing E2E con Cypress**
4. **Optimizar transferencia de datos**
5. **Documentar APIs con OpenAPI/Swagger**
6. **Implementar caching estratégico**

---

**🎉 Integración MVP Foundation completada exitosamente**
