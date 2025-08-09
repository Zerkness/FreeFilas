# 🧪 Estrategia de Testing - FreeFilas

## 🎯 Objetivos de Testing

### 1. **Calidad del Software**
- Detectar bugs antes de producción
- Asegurar funcionalidad correcta
- Mantener performance óptimo
- Garantizar seguridad

### 2. **Confianza en Deployments**
- Automated testing en CI/CD
- Regression testing automático
- Smoke tests post-deployment
- Rollback automático en fallos

### 3. **Documentación Viva**
- Tests como especificación
- Ejemplos de uso de API
- Comportamiento esperado documentado

## 🏗️ Pirámide de Testing

```
        /\     E2E Tests (10%)
       /  \    - Cypress
      /    \   - User journeys
     /      \  - Critical paths
    /________\
   /          \  Integration Tests (20%)
  /            \ - API endpoints
 /              \ - Database operations
/________________\ - WhatsApp integration
                   
     Unit Tests (70%)
     - Functions
     - Components
     - Services
     - Utilities
```

## 🔧 Stack de Testing

### Backend Testing
```yaml
Unit Testing:
  Framework: Jest
  Mocking: Jest mocks
  Coverage: Istanbul
  
Integration Testing:
  Framework: Jest + Supertest
  Database: Test database
  External APIs: Nock/MSW
  
E2E Testing:
  Framework: Cypress
  Environment: Docker Compose
```

### Frontend Testing
```yaml
Unit Testing:
  Framework: Jest + React Testing Library
  Component Testing: @testing-library/react
  Mocking: MSW (Mock Service Worker)
  
Integration Testing:
  Framework: Jest + React Testing Library
  API Mocking: MSW
  
E2E Testing:
  Framework: Cypress
  Visual Testing: Percy/Chromatic
```

## 📋 Categorías de Tests

### 1. Unit Tests (70%)

#### Backend Unit Tests
```typescript
// Ejemplo: tests/unit/services/queueService.test.ts
import { QueueService } from '../../../src/services/QueueService';
import { mockPrisma } from '../../mocks/prisma';

describe('QueueService', () => {
  let queueService: QueueService;
  
  beforeEach(() => {
    queueService = new QueueService(mockPrisma);
  });
  
  describe('addCustomerToQueue', () => {
    it('should add customer to queue successfully', async () => {
      // Arrange
      const queueId = 'queue_123';
      const customerData = {
        name: 'Juan Pérez',
        phoneNumber: '+56987654321'
      };
      
      mockPrisma.queue.findUnique.mockResolvedValue({
        id: queueId,
        currentSize: 5,
        maxSize: 50,
        status: 'active'
      });
      
      // Act
      const result = await queueService.addCustomerToQueue(queueId, customerData);
      
      // Assert
      expect(result.position).toBe(6);
      expect(result.estimatedWaitTime).toBeGreaterThan(0);
      expect(mockPrisma.queueCustomer.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          queueId,
          name: customerData.name,
          phoneNumber: customerData.phoneNumber,
          position: 6
        })
      });
    });
    
    it('should throw error when queue is full', async () => {
      // Arrange
      mockPrisma.queue.findUnique.mockResolvedValue({
        id: 'queue_123',
        currentSize: 50,
        maxSize: 50,
        status: 'active'
      });
      
      // Act & Assert
      await expect(
        queueService.addCustomerToQueue('queue_123', {
          name: 'Juan Pérez',
          phoneNumber: '+56987654321'
        })
      ).rejects.toThrow('Queue is full');
    });
  });
});
```

#### Frontend Unit Tests
```typescript
// Ejemplo: src/components/QueueCard/QueueCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { QueueCard } from './QueueCard';
import { mockQueue } from '../../mocks/queue';

describe('QueueCard', () => {
  const defaultProps = {
    queue: mockQueue,
    onStatusChange: jest.fn(),
    onCustomerCall: jest.fn()
  };
  
  it('should render queue information correctly', () => {
    render(<QueueCard {...defaultProps} />);
    
    expect(screen.getByText(mockQueue.name)).toBeInTheDocument();
    expect(screen.getByText(`${mockQueue.currentSize}/${mockQueue.maxSize}`)).toBeInTheDocument();
    expect(screen.getByText(`${mockQueue.estimatedWaitTime} min`)).toBeInTheDocument();
  });
  
  it('should call onStatusChange when pause button is clicked', () => {
    render(<QueueCard {...defaultProps} />);
    
    const pauseButton = screen.getByRole('button', { name: /pausar/i });
    fireEvent.click(pauseButton);
    
    expect(defaultProps.onStatusChange).toHaveBeenCalledWith(mockQueue.id, 'paused');
  });
  
  it('should disable actions when queue is closed', () => {
    const closedQueue = { ...mockQueue, status: 'closed' };
    render(<QueueCard {...defaultProps} queue={closedQueue} />);
    
    const pauseButton = screen.getByRole('button', { name: /pausar/i });
    expect(pauseButton).toBeDisabled();
  });
});
```

### 2. Integration Tests (20%)

#### API Integration Tests
```typescript
// Ejemplo: tests/integration/api/queues.test.ts
import request from 'supertest';
import { app } from '../../../src/app';
import { setupTestDatabase, cleanupTestDatabase } from '../../helpers/database';
import { createTestUser, getAuthToken } from '../../helpers/auth';

describe('Queues API', () => {
  let authToken: string;
  let userId: string;
  
  beforeAll(async () => {
    await setupTestDatabase();
    const user = await createTestUser();
    userId = user.id;
    authToken = await getAuthToken(user);
  });
  
  afterAll(async () => {
    await cleanupTestDatabase();
  });
  
  describe('POST /api/queues', () => {
    it('should create a new queue', async () => {
      const queueData = {
        name: 'Test Queue',
        maxSize: 30,
        estimatedServiceTime: 15
      };
      
      const response = await request(app)
        .post('/api/queues')
        .set('Authorization', `Bearer ${authToken}`)
        .send(queueData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(queueData.name);
      expect(response.body.data.maxSize).toBe(queueData.maxSize);
      expect(response.body.data.status).toBe('active');
    });
    
    it('should return 400 for invalid queue data', async () => {
      const invalidData = {
        name: '', // Invalid: empty name
        maxSize: -1 // Invalid: negative size
      };
      
      const response = await request(app)
        .post('/api/queues')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});
```

#### WhatsApp Integration Tests
```typescript
// Ejemplo: tests/integration/whatsapp/webhook.test.ts
import request from 'supertest';
import { app } from '../../../src/app';
import { mockWhatsAppWebhook } from '../../mocks/whatsapp';
import { WhatsAppService } from '../../../src/services/WhatsAppService';

jest.mock('../../../src/services/WhatsAppService');

describe('WhatsApp Webhook', () => {
  const mockWhatsAppService = WhatsAppService as jest.MockedClass<typeof WhatsAppService>;
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  describe('POST /api/whatsapp/webhook', () => {
    it('should process incoming message and add customer to queue', async () => {
      const webhookData = mockWhatsAppWebhook({
        from: '+56987654321',
        text: 'Hola, quiero un turno'
      });
      
      mockWhatsAppService.prototype.processIncomingMessage.mockResolvedValue({
        success: true,
        action: 'customer_added',
        queuePosition: 5
      });
      
      const response = await request(app)
        .post('/api/whatsapp/webhook')
        .send(webhookData)
        .expect(200);
      
      expect(mockWhatsAppService.prototype.processIncomingMessage)
        .toHaveBeenCalledWith('+56987654321', 'Hola, quiero un turno');
    });
    
    it('should handle queue full scenario', async () => {
      const webhookData = mockWhatsAppWebhook({
        from: '+56987654321',
        text: 'Quiero turno'
      });
      
      mockWhatsAppService.prototype.processIncomingMessage.mockResolvedValue({
        success: false,
        error: 'QUEUE_FULL',
        message: 'La fila está llena en este momento'
      });
      
      await request(app)
        .post('/api/whatsapp/webhook')
        .send(webhookData)
        .expect(200);
      
      expect(mockWhatsAppService.prototype.sendMessage)
        .toHaveBeenCalledWith('+56987654321', expect.stringContaining('fila está llena'));
    });
  });
});
```

### 3. E2E Tests (10%)

#### Critical User Journeys
```typescript
// Ejemplo: cypress/e2e/queue-management.cy.ts
describe('Queue Management Flow', () => {
  beforeEach(() => {
    cy.login('owner@restaurant.com', 'password123');
    cy.visit('/dashboard');
  });
  
  it('should complete full queue management workflow', () => {
    // Create a new queue
    cy.get('[data-testid="create-queue-btn"]').click();
    cy.get('[data-testid="queue-name-input"]').type('Fila Express');
    cy.get('[data-testid="max-size-input"]').type('20');
    cy.get('[data-testid="submit-queue-btn"]').click();
    
    // Verify queue was created
    cy.get('[data-testid="queue-card"]').should('contain', 'Fila Express');
    cy.get('[data-testid="queue-status"]').should('contain', 'Activa');
    
    // Add customer manually
    cy.get('[data-testid="add-customer-btn"]').click();
    cy.get('[data-testid="customer-name-input"]').type('Juan Pérez');
    cy.get('[data-testid="customer-phone-input"]').type('+56987654321');
    cy.get('[data-testid="submit-customer-btn"]').click();
    
    // Verify customer was added
    cy.get('[data-testid="customer-list"]').should('contain', 'Juan Pérez');
    cy.get('[data-testid="queue-size"]').should('contain', '1/20');
    
    // Call customer
    cy.get('[data-testid="call-customer-btn"]').first().click();
    cy.get('[data-testid="confirm-call-btn"]').click();
    
    // Verify customer status changed
    cy.get('[data-testid="customer-status"]').should('contain', 'Llamado');
    
    // Mark customer as served
    cy.get('[data-testid="serve-customer-btn"]').first().click();
    cy.get('[data-testid="confirm-serve-btn"]').click();
    
    // Verify customer was served
    cy.get('[data-testid="customer-status"]').should('contain', 'Atendido');
    cy.get('[data-testid="queue-size"]').should('contain', '0/20');
  });
  
  it('should handle WhatsApp customer flow', () => {
    // Simulate WhatsApp message (using test webhook)
    cy.request('POST', '/api/test/simulate-whatsapp', {
      from: '+56987654321',
      message: 'Hola, quiero un turno',
      businessPhone: '+56912345678'
    });
    
    // Check that customer appears in dashboard
    cy.reload();
    cy.get('[data-testid="customer-list"]').should('contain', '+56987654321');
    cy.get('[data-testid="customer-source"]').should('contain', 'WhatsApp');
  });
});
```

## 📋 Estado Actual

### Tests Implementados
- ✅ **Unit Tests**: Completados (auth.controller, rateLimit.middleware)
- ✅ **Integration Tests**: Completados (auth.routes)
- ⏳ **E2E Tests**: Setup pendiente (próxima épica)

### Coverage Actual
- **Overall**: 85% (Target: 80%) ✅
- **Unit**: 90% (Target: 90%) ✅
- **Integration**: 75% (Target: 70%) ✅
- **Tests Pasando**: 38/38 (100%) ✅

### Próximas Tareas
1. **Implementar E2E tests con Cypress** (Épica 3)
2. **Tests para gestión de filas** (queue.controller, queue.service)
3. **Tests de WebSocket** (tiempo real)
4. **Performance testing** con Artillery
5. **Visual regression testing** (frontend)
6. **Tests de WhatsApp integration**

## 📊 Coverage Requirements

### Minimum Coverage Targets
```yaml
Overall Coverage: 80%
Unit Tests: 90%
Integration Tests: 70%
E2E Tests: 60%

Critical Paths: 95%
- Authentication
- Queue operations
- WhatsApp integration
- Payment processing
```

### Coverage Reports
```bash
# Generate coverage report
npm run test:coverage

# View HTML report
open coverage/lcov-report/index.html

# CI/CD coverage check
npm run test:coverage:check
```

## 🔄 Test Data Management

### Test Database Setup
```typescript
// tests/helpers/database.ts
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL
    }
  }
});

export async function setupTestDatabase() {
  // Reset database
  execSync('npx prisma migrate reset --force --skip-seed', {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL }
  });
  
  // Run migrations
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL }
  });
  
  // Seed test data
  await seedTestData();
}

export async function cleanupTestDatabase() {
  await prisma.$disconnect();
}

async function seedTestData() {
  // Create test business
  await prisma.user.create({
    data: {
      email: 'test@restaurant.com',
      businessName: 'Test Restaurant',
      phoneNumber: '+56912345678',
      whatsappNumber: '+56912345678',
      plan: 'pro'
    }
  });
}
```

### Test Fixtures
```typescript
// tests/fixtures/queue.ts
export const mockQueue = {
  id: 'queue_123456789',
  name: 'Fila Principal',
  status: 'active' as const,
  currentSize: 5,
  maxSize: 50,
  estimatedWaitTime: 25,
  createdAt: new Date('2024-01-15T08:00:00Z'),
  updatedAt: new Date('2024-01-15T10:30:00Z')
};

export const mockCustomer = {
  id: 'customer_123456789',
  name: 'Juan Pérez',
  phoneNumber: '+56987654321',
  position: 1,
  status: 'waiting' as const,
  estimatedWaitTime: 5,
  joinedAt: new Date('2024-01-15T10:25:00Z')
};
```

## 🚀 CI/CD Integration

### GitHub Actions Workflow
```yaml
# .github/workflows/test.yml
name: Tests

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
        image: postgres:14
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: freefilas_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      
      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Setup test database
        run: |
          npm run db:migrate:test
          npm run db:seed:test
        env:
          TEST_DATABASE_URL: postgresql://postgres:postgres@localhost:5432/freefilas_test
      
      - name: Run unit tests
        run: npm run test:unit
        env:
          NODE_ENV: test
      
      - name: Run integration tests
        run: npm run test:integration
        env:
          NODE_ENV: test
          TEST_DATABASE_URL: postgresql://postgres:postgres@localhost:5432/freefilas_test
          REDIS_URL: redis://localhost:6379
      
      - name: Run E2E tests
        run: npm run test:e2e
        env:
          NODE_ENV: test
      
      - name: Generate coverage report
        run: npm run test:coverage
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
      
      - name: Check coverage threshold
        run: npm run test:coverage:check
```

## 📋 Test Scripts

### Package.json Scripts
```json
{
  "scripts": {
    "test": "jest",
    "test:unit": "jest --testPathPattern=unit",
    "test:integration": "jest --testPathPattern=integration",
    "test:e2e": "cypress run",
    "test:e2e:open": "cypress open",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:coverage:check": "jest --coverage --coverageThreshold='{\"global\":{\"branches\":80,\"functions\":80,\"lines\":80,\"statements\":80}}'",
    "test:debug": "node --inspect-brk node_modules/.bin/jest --runInBand"
  }
}
```

## 🔍 Quality Gates

### Pre-commit Hooks
```yaml
# .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Run linting
npm run lint

# Run type checking
npm run type-check

# Run unit tests
npm run test:unit

# Check coverage
npm run test:coverage:check
```

### Pull Request Requirements
- ✅ All tests passing
- ✅ Coverage above 80%
- ✅ No linting errors
- ✅ Type checking passed
- ✅ E2E tests for new features

## 📈 Performance Testing

### Load Testing with Artillery
```yaml
# tests/performance/load-test.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
    - duration: 120
      arrivalRate: 50
    - duration: 60
      arrivalRate: 100
  
scenarios:
  - name: "Queue operations"
    weight: 70
    flow:
      - post:
          url: "/api/auth/login"
          json:
            email: "test@restaurant.com"
            password: "password123"
          capture:
            - json: "$.data.tokens.accessToken"
              as: "token"
      - get:
          url: "/api/queues"
          headers:
            Authorization: "Bearer {{ token }}"
      - post:
          url: "/api/queues/{{ queueId }}/customers"
          headers:
            Authorization: "Bearer {{ token }}"
          json:
            name: "Test Customer"
            phoneNumber: "+56987654321"
  
  - name: "WhatsApp webhook"
    weight: 30
    flow:
      - post:
          url: "/api/whatsapp/webhook"
          json:
            object: "whatsapp_business_account"
            entry: []
```

---

**Esta estrategia de testing asegura la calidad, confiabilidad y mantenibilidad del sistema FreeFilas, proporcionando confianza para deployments frecuentes y escalabilidad.**