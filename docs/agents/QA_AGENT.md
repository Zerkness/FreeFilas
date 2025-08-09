# 🤖 Agente QA & Testing

## 🎯 Misión
Asegurar la calidad y estabilidad de FreeFilas mediante pruebas exhaustivas, validación de flujos de colas virtuales y simulación de picos de tráfico para garantizar una experiencia de usuario fluida.

## 📋 Responsabilidades Principales

### 1. **Testing Estratégico**
- Pruebas unitarias, integradas y end-to-end
- Validación de flujos de colas virtuales
- Testing de performance y escalabilidad
- Testing de seguridad y vulnerabilidades

### 2. **Validación de UX**
- Testing de usabilidad
- Validación de accesibilidad
- Testing cross-browser y cross-device
- Testing de flujos críticos de negocio

### 3. **Testing de Integración**
- Validación de APIs
- Testing de WebSocket connections
- Integración con WhatsApp Business API
- Testing de base de datos

### 4. **Testing de Performance**
- Load testing y stress testing
- Simulación de picos de tráfico
- Optimización de rendimiento
- Monitoreo de métricas

## 🛠️ Stack Tecnológico

### Testing Framework
- **Jest** - Testing unitario
- **Cypress** - Testing E2E
- **Playwright** - Testing de navegadores
- **Supertest** - Testing de APIs

### Performance Testing
- **Artillery** - Load testing
- **k6** - Performance testing
- **Lighthouse** - Performance audit
- **WebPageTest** - Real user testing

### Security Testing
- **OWASP ZAP** - Security scanning
- **Snyk** - Vulnerability scanning
- **npm audit** - Dependency scanning
- **SonarQube** - Code quality

### Monitoring & Analytics
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Google Analytics** - User behavior
- **Hotjar** - Heatmaps

## 🏗️ Estrategia de Testing

### Pirámide de Testing
```
    E2E Tests (10%)
   ┌─────────────────┐
   │                 │
   │  Integration    │
   │    Tests        │ (20%)
   │                 │
   └─────────────────┘
   ┌─────────────────┐
   │                 │
   │   Unit Tests    │ (70%)
   │                 │
   └─────────────────┘
```

### Tipos de Testing

#### 1. **Unit Testing**
```typescript
// tests/unit/queue.service.test.ts
import { QueueService } from '../../src/backend/services/queue.service';

describe('QueueService', () => {
  let queueService: QueueService;

  beforeEach(() => {
    queueService = new QueueService();
  });

  describe('addCustomer', () => {
    it('should add customer to queue with correct position', async () => {
      const customer = {
        name: 'Juan Pérez',
        phoneNumber: '+56912345678'
      };

      const result = await queueService.addCustomer('queue-1', customer);

      expect(result.position).toBe(1);
      expect(result.status).toBe('waiting');
      expect(result.name).toBe('Juan Pérez');
    });

    it('should increment position for subsequent customers', async () => {
      const customer1 = { name: 'Juan', phoneNumber: '+56911111111' };
      const customer2 = { name: 'María', phoneNumber: '+56922222222' };

      await queueService.addCustomer('queue-1', customer1);
      const result2 = await queueService.addCustomer('queue-1', customer2);

      expect(result2.position).toBe(2);
    });

    it('should throw error when queue is full', async () => {
      const queue = await queueService.createQueue('Test Queue', 1);
      
      await queueService.addCustomer(queue.id, { name: 'Juan', phoneNumber: '+56911111111' });
      
      await expect(
        queueService.addCustomer(queue.id, { name: 'María', phoneNumber: '+56922222222' })
      ).rejects.toThrow('Queue is full');
    });
  });

  describe('callNext', () => {
    it('should call next customer in queue', async () => {
      const customer = await queueService.addCustomer('queue-1', {
        name: 'Juan Pérez',
        phoneNumber: '+56912345678'
      });

      const calledCustomer = await queueService.callNext('queue-1');

      expect(calledCustomer.id).toBe(customer.id);
      expect(calledCustomer.status).toBe('called');
      expect(calledCustomer.calledAt).toBeDefined();
    });

    it('should return null when queue is empty', async () => {
      const result = await queueService.callNext('queue-1');
      expect(result).toBeNull();
    });
  });
});
```

#### 2. **Integration Testing**
```typescript
// tests/integration/queue.api.test.ts
import request from 'supertest';
import { app } from '../../src/backend/app';
import { createTestUser, createTestQueue } from '../helpers';

describe('Queue API Integration', () => {
  let authToken: string;
  let testQueue: any;

  beforeAll(async () => {
    const user = await createTestUser();
    authToken = user.token;
    testQueue = await createTestQueue(user.id);
  });

  describe('POST /api/queues/:id/customers', () => {
    it('should add customer to queue', async () => {
      const response = await request(app)
        .post(`/api/queues/${testQueue.id}/customers`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Juan Pérez',
          phoneNumber: '+56912345678'
        });

      expect(response.status).toBe(201);
      expect(response.body.position).toBe(1);
      expect(response.body.status).toBe('waiting');
    });

    it('should validate customer data', async () => {
      const response = await request(app)
        .post(`/api/queues/${testQueue.id}/customers`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'J', // Too short
          phoneNumber: 'invalid-phone'
        });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('should return 404 for non-existent queue', async () => {
      const response = await request(app)
        .post('/api/queues/non-existent/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Juan Pérez',
          phoneNumber: '+56912345678'
        });

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/queues/:id/customers/:customerId', () => {
    it('should update customer status', async () => {
      const customer = await request(app)
        .post(`/api/queues/${testQueue.id}/customers`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Juan Pérez',
          phoneNumber: '+56912345678'
        });

      const response = await request(app)
        .put(`/api/queues/${testQueue.id}/customers/${customer.body.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'called' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('called');
    });
  });
});
```

#### 3. **E2E Testing**
```typescript
// tests/e2e/queue-flow.test.ts
describe('Queue Management E2E', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should complete full queue flow', () => {
    // Login
    cy.get('[data-testid=login-button]').click();
    cy.get('[data-testid=email-input]').type('test@example.com');
    cy.get('[data-testid=password-input]').type('password123');
    cy.get('[data-testid=submit-login]').click();

    // Create queue
    cy.get('[data-testid=create-queue-button]').click();
    cy.get('[data-testid=queue-name-input]').type('Test Restaurant');
    cy.get('[data-testid=queue-max-size-input]').type('50');
    cy.get('[data-testid=save-queue-button]').click();

    // Verify queue created
    cy.get('[data-testid=queue-list]').should('contain', 'Test Restaurant');

    // Add customer
    cy.get('[data-testid=add-customer-button]').click();
    cy.get('[data-testid=customer-name-input]').type('Juan Pérez');
    cy.get('[data-testid=customer-phone-input]').type('+56912345678');
    cy.get('[data-testid=save-customer-button]').click();

    // Verify customer added
    cy.get('[data-testid=customer-list]').should('contain', 'Juan Pérez');
    cy.get('[data-testid=customer-position]').should('contain', '1');

    // Call customer
    cy.get('[data-testid=call-customer-button]').first().click();
    cy.get('[data-testid=customer-status]').should('contain', 'called');

    // Complete service
    cy.get('[data-testid=complete-service-button]').first().click();
    cy.get('[data-testid=customer-status]').should('contain', 'served');
  });

  it('should handle WhatsApp integration', () => {
    // Simulate WhatsApp message
    cy.intercept('POST', '/api/whatsapp/webhook', {
      statusCode: 200,
      body: {
        object: 'whatsapp_business_account',
        entry: [{
          changes: [{
            value: {
              messages: [{
                from: '+56987654321',
                text: { body: 'turno' }
              }]
            }
          }]
        }]
      }
    }).as('whatsappWebhook');

    // Trigger WhatsApp webhook
    cy.request('POST', '/api/whatsapp/webhook', {
      object: 'whatsapp_business_account',
      entry: [{
        changes: [{
          value: {
            messages: [{
              from: '+56987654321',
              text: { body: 'turno' }
            }]
          }
        }]
      }]
    });

    // Verify customer was added via WhatsApp
    cy.get('[data-testid=customer-list]').should('contain', '+56987654321');
  });
});
```

## 🚀 Performance Testing

### Load Testing con Artillery
```yaml
# tests/performance/load-test.yml
config:
  target: 'https://api.freefilas.com'
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 300
      arrivalRate: 50
      name: "Sustained load"
    - duration: 120
      arrivalRate: 100
      name: "Peak load"
  defaults:
    headers:
      Authorization: 'Bearer {{ $randomString() }}'

scenarios:
  - name: "Queue Operations"
    weight: 70
    flow:
      - get:
          url: "/api/queues"
      - post:
          url: "/api/queues"
          json:
            name: "Test Queue"
            maxSize: 50
            estimatedWaitTime: 10
      - post:
          url: "/api/queues/{{ queueId }}/customers"
          json:
            name: "Test Customer"
            phoneNumber: "+569{{ $randomNumber(10000000, 99999999) }}"

  - name: "WhatsApp Integration"
    weight: 30
    flow:
      - post:
          url: "/api/whatsapp/webhook"
          json:
            object: "whatsapp_business_account"
            entry:
              - changes:
                  - value:
                      messages:
                        - from: "+569{{ $randomNumber(10000000, 99999999) }}"
                          text:
                            body: "turno"
```

### Performance Testing con k6
```javascript
// tests/performance/queue-performance.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 10 }, // Ramp up
    { duration: '5m', target: 10 }, // Stay at 10 users
    { duration: '2m', target: 50 }, // Ramp up to 50
    { duration: '5m', target: 50 }, // Stay at 50
    { duration: '2m', target: 0 },  // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    http_req_failed: ['rate<0.1'],    // Error rate must be below 10%
  },
};

const BASE_URL = 'https://api.freefilas.com';

export default function () {
  const token = 'test-token'; // In production, get from login
  
  // Get queues
  const queuesResponse = http.get(`${BASE_URL}/api/queues`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  check(queuesResponse, {
    'queues response time < 200ms': (r) => r.timings.duration < 200,
    'queues response status is 200': (r) => r.status === 200,
  });

  // Add customer to queue
  const addCustomerResponse = http.post(`${BASE_URL}/api/queues/test-queue/customers`, {
    name: 'Performance Test Customer',
    phoneNumber: `+569${Math.floor(Math.random() * 100000000)}`
  }, {
    headers: { Authorization: `Bearer ${token}` }
  });

  check(addCustomerResponse, {
    'add customer response time < 300ms': (r) => r.timings.duration < 300,
    'add customer response status is 201': (r) => r.status === 201,
  });

  sleep(1);
}
```

## 🔒 Security Testing

### OWASP ZAP Configuration
```yaml
# tests/security/zap-config.yml
apiVersion: v1
kind: ConfigMap
metadata:
  name: zap-config
data:
  zap-baseline.conf: |
    # ZAP Baseline Configuration
    # Target URL
    target: https://freefilas.com
    
    # Scan rules
    -c config/scan_rules.conf
    
    # Report format
    -J baseline-report.json
    
    # Fail on high/critical issues
    -f
    
    # Include all alerts
    -I
    
    # Exclude false positives
    -x exclude.conf
```

### Security Test Cases
```typescript
// tests/security/security.test.ts
import request from 'supertest';
import { app } from '../../src/backend/app';

describe('Security Tests', () => {
  describe('Authentication', () => {
    it('should not expose user data without authentication', async () => {
      const response = await request(app)
        .get('/api/users/profile');

      expect(response.status).toBe(401);
    });

    it('should validate JWT token format', async () => {
      const response = await request(app)
        .get('/api/queues')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(403);
    });

    it('should prevent SQL injection', async () => {
      const maliciousInput = "'; DROP TABLE users; --";
      
      const response = await request(app)
        .post('/api/queues')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          name: maliciousInput,
          maxSize: 50
        });

      expect(response.status).toBe(400);
    });
  });

  describe('Input Validation', () => {
    it('should sanitize XSS in customer names', async () => {
      const xssPayload = '<script>alert("xss")</script>';
      
      const response = await request(app)
        .post('/api/queues/test-queue/customers')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          name: xssPayload,
          phoneNumber: '+56912345678'
        });

      // Should escape HTML
      expect(response.body.name).not.toContain('<script>');
    });

    it('should validate phone number format', async () => {
      const response = await request(app)
        .post('/api/queues/test-queue/customers')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          name: 'Test Customer',
          phoneNumber: 'invalid-phone'
        });

      expect(response.status).toBe(400);
    });
  });

  describe('Rate Limiting', () => {
    it('should limit API requests', async () => {
      const requests = Array(100).fill(null).map(() =>
        request(app)
          .get('/api/queues')
          .set('Authorization', `Bearer ${validToken}`)
      );

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });
});
```

## 📊 Test Automation

### GitHub Actions Test Workflow
```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm run install:all
      
      - name: Run unit tests
        run: npm run test:unit
        env:
          NODE_ENV: test
          DATABASE_URL: postgresql://test:test@localhost:5432/test

  integration-tests:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
      
      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm run install:all
      
      - name: Run integration tests
        run: npm run test:integration
        env:
          NODE_ENV: test
          DATABASE_URL: postgresql://test:test@localhost:5432/test
          REDIS_URL: redis://localhost:6379

  e2e-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm run install:all
      
      - name: Start application
        run: |
          npm run build
          npm run start:test &
          sleep 10
      
      - name: Run E2E tests
        run: npm run test:e2e
        env:
          CYPRESS_baseUrl: http://localhost:3000

  performance-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm run install:all
      
      - name: Run performance tests
        run: npm run test:performance
```

## 📈 Test Metrics & Reporting

### Coverage Reports
```typescript
// jest.config.js
module.exports = {
  collectCoverageFrom: [
    'src/**/*.{js,ts}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{js,ts}',
    '!src/**/*.spec.{js,ts}'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  coverageReporters: ['text', 'lcov', 'html'],
  coverageDirectory: 'coverage'
};
```

### Test Results Dashboard
```typescript
// tests/reporting/test-reporter.ts
interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
}

interface TestSuite {
  name: string;
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  results: TestResult[];
}

export class TestReporter {
  private suites: TestSuite[] = [];

  addSuite(suite: TestSuite): void {
    this.suites.push(suite);
  }

  generateReport(): string {
    const totalTests = this.suites.reduce((sum, suite) => sum + suite.total, 0);
    const totalPassed = this.suites.reduce((sum, suite) => sum + suite.passed, 0);
    const totalFailed = this.suites.reduce((sum, suite) => sum + suite.failed, 0);
    const totalDuration = this.suites.reduce((sum, suite) => sum + suite.duration, 0);

    return `
# Test Report

## Summary
- **Total Tests**: ${totalTests}
- **Passed**: ${totalPassed}
- **Failed**: ${totalFailed}
- **Success Rate**: ${((totalPassed / totalTests) * 100).toFixed(2)}%
- **Total Duration**: ${(totalDuration / 1000).toFixed(2)}s

## Test Suites
${this.suites.map(suite => `
### ${suite.name}
- **Total**: ${suite.total}
- **Passed**: ${suite.passed}
- **Failed**: ${suite.failed}
- **Duration**: ${(suite.duration / 1000).toFixed(2)}s
`).join('')}
    `;
  }
}
```

## 🎯 Métricas de Éxito

### Quality Metrics
- **Test coverage**: > 90%
- **Bug detection rate**: > 95%
- **False positive rate**: < 5%
- **Test execution time**: < 10 minutos

### Performance Metrics
- **API response time**: < 200ms (95th percentile)
- **Page load time**: < 2 segundos
- **Concurrent users**: > 1000
- **Error rate**: < 0.1%

### Security Metrics
- **Security vulnerabilities**: 0 críticas
- **OWASP compliance**: 100%
- **SSL/TLS score**: A+
- **Security headers**: Implementados

## 📊 Estado Actual del Testing

### Coverage Actual
```
Overall Coverage: 85% (Target: 80%) ✅
Unit Tests: 90% (38/38 tests pasando) ✅
Integration Tests: 75% (auth routes completadas) ✅
E2E Tests: Pendiente (próxima fase)
```

### Tests Implementados
```
- Unit Tests: ✅ Completados (auth.controller, rateLimit.middleware)
- Integration Tests: ✅ Completados (auth.routes)
- E2E Tests: ⏳ Setup pendiente (próxima épica)
- Test Setup: ✅ Configuración robusta con mocks
```

### Próximas Tareas
1. **Implementar E2E tests con Cypress** (Épica 3)
2. **Tests para gestión de filas** (queue.controller, queue.service)
3. **Tests de WebSocket** (tiempo real)
4. **Performance testing** con Artillery
5. **Visual regression testing** (frontend)

## 🚀 Próximos Pasos

1. **Setup de testing framework**
2. **Implementación de tests unitarios**
3. **Configuración de CI/CD para testing**
4. **Implementación de performance testing**

---

**¿Listo para implementar la estrategia de testing completa?**
