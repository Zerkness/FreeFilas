# 🔌 Diseño de API - FreeFilas

## 📋 Principios de Diseño

### 1. **RESTful Design**
- Recursos claramente definidos
- Métodos HTTP semánticamente correctos
- URLs descriptivas y consistentes
- Respuestas JSON estructuradas

### 2. **Consistencia**
- Nomenclatura uniforme (camelCase)
- Estructura de respuesta estándar
- Códigos de error consistentes
- Paginación uniforme

### 3. **Seguridad**
- Autenticación JWT obligatoria
- Rate limiting por endpoint
- Validación estricta de entrada
- Sanitización de datos

## 🔐 Autenticación

### JWT Token Structure
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "businessId": "business_uuid",
  "plan": "pro",
  "iat": 1640995200,
  "exp": 1641081600
}
```

### Headers Requeridos
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
X-API-Version: v1
```

## 📊 Estructura de Respuesta Estándar

### Respuesta Exitosa
```json
{
  "success": true,
  "data": {
    // Datos específicos del endpoint
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_123456789"
  }
}
```

### Respuesta con Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos proporcionados no son válidos",
    "details": {
      "field": "email",
      "reason": "Formato de email inválido"
    }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_123456789"
  }
}
```

### Respuesta Paginada
```json
{
  "success": true,
  "data": [
    // Array de elementos
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_123456789"
  }
}
```

## 🔑 Endpoints de Autenticación

### POST /api/auth/register
Registra un nuevo usuario/negocio.

**Request Body:**
```json
{
  "email": "owner@restaurant.com",
  "password": "securePassword123",
  "businessName": "Restaurante El Buen Sabor",
  "phoneNumber": "+56912345678",
  "whatsappNumber": "+56912345678"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_123456789",
      "email": "owner@restaurant.com",
      "businessName": "Restaurante El Buen Sabor",
      "plan": "free",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 3600
    }
  }
}
```

### POST /api/auth/login
Autentica un usuario existente.

**Request Body:**
```json
{
  "email": "owner@restaurant.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_123456789",
      "email": "owner@restaurant.com",
      "businessName": "Restaurante El Buen Sabor",
      "plan": "pro"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 3600
    }
  }
}
```

### POST /api/auth/refresh
Renueva el token de acceso.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### POST /api/auth/logout
Cierra sesión e invalida tokens.

## 🏪 Endpoints de Gestión de Negocio

### GET /api/business/profile
Obtiene el perfil del negocio.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "biz_123456789",
    "name": "Restaurante El Buen Sabor",
    "email": "owner@restaurant.com",
    "phoneNumber": "+56912345678",
    "whatsappNumber": "+56912345678",
    "plan": "pro",
    "settings": {
      "maxQueueSize": 50,
      "estimatedServiceTime": 15,
      "notificationSettings": {
        "reminderMinutes": 5,
        "enableSMS": false,
        "enableWhatsApp": true
      }
    },
    "stats": {
      "totalCustomersServed": 1250,
      "averageWaitTime": 12,
      "customerSatisfaction": 4.2
    }
  }
}
```

### PUT /api/business/profile
Actualiza el perfil del negocio.

**Request Body:**
```json
{
  "businessName": "Restaurante El Buen Sabor - Sucursal Centro",
  "phoneNumber": "+56912345679",
  "settings": {
    "maxQueueSize": 60,
    "estimatedServiceTime": 20
  }
}
```

## 📋 Endpoints de Gestión de Filas

### GET /api/queues
Obtiene todas las filas del negocio.

**Query Parameters:**
- `status`: `active` | `paused` | `closed`
- `page`: número de página (default: 1)
- `limit`: elementos por página (default: 20)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "queue_123456789",
      "name": "Fila Principal",
      "status": "active",
      "currentSize": 8,
      "maxSize": 50,
      "estimatedWaitTime": 25,
      "averageServiceTime": 15,
      "createdAt": "2024-01-15T08:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

### POST /api/queues
Crea una nueva fila.

**Request Body:**
```json
{
  "name": "Fila Express",
  "maxSize": 30,
  "estimatedServiceTime": 10
}
```

### GET /api/queues/:queueId
Obtiene detalles de una fila específica.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "queue_123456789",
    "name": "Fila Principal",
    "status": "active",
    "currentSize": 8,
    "maxSize": 50,
    "estimatedWaitTime": 25,
    "customers": [
      {
        "id": "customer_123456789",
        "name": "Juan Pérez",
        "phoneNumber": "+56987654321",
        "position": 1,
        "status": "waiting",
        "estimatedWaitTime": 5,
        "joinedAt": "2024-01-15T10:25:00Z"
      }
    ]
  }
}
```

### PUT /api/queues/:queueId
Actualiza una fila.

**Request Body:**
```json
{
  "status": "paused",
  "maxSize": 40
}
```

### DELETE /api/queues/:queueId
Elimina una fila.

## 👥 Endpoints de Gestión de Clientes

### GET /api/queues/:queueId/customers
Obtiene clientes en una fila.

**Query Parameters:**
- `status`: `waiting` | `called` | `served` | `left`
- `page`: número de página
- `limit`: elementos por página

### POST /api/queues/:queueId/customers
Agrega un cliente a la fila.

**Request Body:**
```json
{
  "name": "María González",
  "phoneNumber": "+56987654321",
  "notes": "Cliente VIP"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "customer_123456789",
    "name": "María González",
    "phoneNumber": "+56987654321",
    "position": 9,
    "status": "waiting",
    "estimatedWaitTime": 30,
    "queueToken": "QT-ABC123",
    "joinedAt": "2024-01-15T10:30:00Z"
  }
}
```

### PUT /api/customers/:customerId/status
Actualiza el estado de un cliente.

**Request Body:**
```json
{
  "status": "called",
  "notes": "Cliente llamado a mesa 5"
}
```

### DELETE /api/customers/:customerId
Remove un cliente de la fila.

## 📱 Endpoints de WhatsApp

### POST /api/whatsapp/webhook
Webhook para recibir mensajes de WhatsApp.

**Request Body (WhatsApp Format):**
```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "WHATSAPP_BUSINESS_ACCOUNT_ID",
      "changes": [
        {
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {
              "display_phone_number": "56912345678",
              "phone_number_id": "PHONE_NUMBER_ID"
            },
            "messages": [
              {
                "from": "56987654321",
                "id": "wamid.ID",
                "timestamp": "1640995200",
                "text": {
                  "body": "Hola, quiero un turno"
                },
                "type": "text"
              }
            ]
          },
          "field": "messages"
        }
      ]
    }
  ]
}
```

### GET /api/whatsapp/webhook
Verificación del webhook de WhatsApp.

**Query Parameters:**
- `hub.mode`: "subscribe"
- `hub.challenge`: token de verificación
- `hub.verify_token`: token configurado

### POST /api/whatsapp/send
Envía un mensaje de WhatsApp.

**Request Body:**
```json
{
  "to": "+56987654321",
  "type": "template",
  "template": {
    "name": "queue_position_update",
    "language": {
      "code": "es"
    },
    "components": [
      {
        "type": "body",
        "parameters": [
          {
            "type": "text",
            "text": "3"
          },
          {
            "type": "text",
            "text": "15 minutos"
          }
        ]
      }
    ]
  }
}
```

## 📊 Endpoints de Analytics

### GET /api/analytics/dashboard
Obtiene métricas del dashboard.

**Query Parameters:**
- `period`: `today` | `week` | `month` | `year`
- `timezone`: zona horaria (default: America/Santiago)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "period": "today",
    "metrics": {
      "totalCustomers": 45,
      "averageWaitTime": 12,
      "customersSatisfaction": 4.3,
      "peakHours": {
        "start": "12:00",
        "end": "14:00",
        "customers": 18
      }
    },
    "charts": {
      "hourlyCustomers": [
        {"hour": "08:00", "count": 3},
        {"hour": "09:00", "count": 5}
      ],
      "waitTimeDistribution": [
        {"range": "0-5 min", "count": 12},
        {"range": "5-15 min", "count": 20}
      ]
    }
  }
}
```

## ⚠️ Códigos de Error

### Códigos HTTP
- `200`: OK
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `409`: Conflict
- `422`: Unprocessable Entity
- `429`: Too Many Requests
- `500`: Internal Server Error

### Códigos de Error Personalizados
```json
{
  "VALIDATION_ERROR": "Datos de entrada inválidos",
  "AUTHENTICATION_FAILED": "Credenciales inválidas",
  "TOKEN_EXPIRED": "Token expirado",
  "INSUFFICIENT_PERMISSIONS": "Permisos insuficientes",
  "RESOURCE_NOT_FOUND": "Recurso no encontrado",
  "QUEUE_FULL": "La fila está llena",
  "CUSTOMER_ALREADY_IN_QUEUE": "Cliente ya está en la fila",
  "WHATSAPP_API_ERROR": "Error en la API de WhatsApp",
  "RATE_LIMIT_EXCEEDED": "Límite de solicitudes excedido",
  "PLAN_LIMIT_EXCEEDED": "Límite del plan excedido"
}
```

## 🔄 Rate Limiting

### Límites por Endpoint
```yaml
Authentication:
  - /api/auth/login: 5 requests/minute
  - /api/auth/register: 3 requests/minute

General API:
  - Default: 100 requests/minute
  - WhatsApp webhook: 1000 requests/minute

Plan-based limits:
  Free: 500 requests/hour
  Pro: 2000 requests/hour
  Business: 10000 requests/hour
  Enterprise: Unlimited
```

## 📝 Versionado

### Estrategia de Versionado
- URL versioning: `/api/v1/`
- Backward compatibility por 12 meses
- Deprecation warnings en headers
- Migración automática cuando sea posible

### Headers de Versionado
```http
X-API-Version: v1
X-API-Deprecated: false
X-API-Sunset: 2025-01-15T00:00:00Z
```

---

**Esta documentación de API está diseñada para ser clara, consistente y fácil de implementar, siguiendo las mejores prácticas de diseño RESTful.**