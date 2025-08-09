# 🚀 FreeFilas - Sistema de Filas Virtuales

> **La forma más simple de gestionar filas de clientes a través de WhatsApp**

## 📋 Descripción del Proyecto

FreeFilas es una plataforma que permite a pequeños y medianos negocios gestionar filas de clientes de forma digital, utilizando WhatsApp como canal principal. Los clientes pueden solicitar turnos enviando un mensaje, y los negocios pueden gestionar las filas desde un panel web en tiempo real.

## 🔒 Repositorio Privado

> **⚠️ IMPORTANTE**: Este repositorio contiene propiedad intelectual valiosa y debe mantenerse **PRIVADO**. Ver [SECURITY.md](docs/SECURITY.md) para más detalles.

## 🚀 Estado del Proyecto

**Fase Actual**: MVP Foundation (Semana 5/16) - **75% Completado**

### ✅ Completado
- ✅ **Infraestructura base** (Docker, PostgreSQL, Redis)
- ✅ **Setup de desarrollo** (Node.js, React, TypeScript)
- ✅ **Sistema de autenticación** (JWT, registro, login)
- ✅ **API REST básica** (auth, queues)
- ✅ **Componentes de UI** (login, register, dashboard)
- ✅ **Testing framework** (Jest, Supertest - 38/38 tests pasando)
- ✅ **Rate limiting y seguridad**
- ✅ **Documentación técnica**

### 🔄 En Desarrollo
- 🔄 **Gestión de filas** (API CRUD implementada)
- 🔄 **WebSocket para tiempo real** (40%)
- 🔄 **WhatsApp Business API** (30%)

### ⏳ Próximo
- **E2E testing con Cypress**
- **Dashboard con métricas**
- **Notificaciones en tiempo real**

## 🎯 Propuesta de Valor

- **WhatsApp-first**: Los clientes usan WhatsApp que ya conocen
- **Setup en 5 minutos**: Configuración rápida y simple
- **Tiempo real**: Notificaciones instantáneas
- **Precio accesible**: Desde $0 hasta $30/mes
- **Sin app móvil**: Funciona desde WhatsApp y web

## 🤖 Agentes Especializados

Este proyecto utiliza 7 agentes especializados para garantizar un desarrollo robusto y profesional:

### 1. **Agente UX Research & UI Design** 📱
- **Archivo**: `docs/agents/UX_AGENT.md`
- **Responsabilidad**: Experiencia de usuario y diseño de interfaces
- **Stack**: Figma, Adobe XD, UserTesting, WCAG Guidelines

### 2. **Agente Frontend Dev (React + Ant Design)** ⚛️
- **Archivo**: `docs/agents/FRONTEND_AGENT.md`
- **Responsabilidad**: Implementación de interfaces y lógica frontend
- **Stack**: React, TypeScript, Ant Design, Vite, React Query

### 3. **Agente Backend Dev (Node.js + Express)** 🔧
- **Archivo**: `docs/agents/BACKEND_AGENT.md`
- **Responsabilidad**: API, lógica de negocio y base de datos
- **Stack**: Node.js, Express, TypeScript, PostgreSQL, Socket.io

### 4. **Agente Full-Stack Integrador** 🔗
- **Archivo**: `docs/agents/INTEGRATOR_AGENT.md`
- **Responsabilidad**: Coordinación entre frontend y backend
- **Stack**: TypeScript, API Design, Documentation

### 5. **Agente Infraestructura & DevOps** ☁️
- **Archivo**: `docs/agents/DEVOPS_AGENT.md`
- **Responsabilidad**: Despliegue, monitoreo y escalabilidad
- **Stack**: Docker, AWS/GCP, CI/CD, Monitoring

### 6. **Agente QA & Testing** 🧪
- **Archivo**: `docs/agents/QA_AGENT.md`
- **Responsabilidad**: Calidad, testing y estabilidad
- **Stack**: Jest, Cypress, Playwright, Postman

### 7. **Agente Product Manager** 📊
- **Archivo**: `docs/agents/PRODUCT_AGENT.md`
- **Responsabilidad**: Estrategia de producto y roadmap
- **Stack**: Analytics, User Research, Business Strategy

## 🚀 Configuración Rápida del Entorno de Desarrollo

### Paso 1: Instalación Automática de Dependencias

```powershell
# Instalar todas las dependencias de Node.js automáticamente
.\scripts\install-dependencies.ps1
```

### Paso 2: Verificar Estado de Configuración

```powershell
# Verificar qué componentes están instalados y funcionando
.\scripts\check-setup.ps1
```

### Paso 3: Configuración de Infraestructura

**Opción A: Con Docker (Recomendada)**
```powershell
# Después de instalar Docker Desktop
.\scripts\setup-dev.ps1
```

**Opción B: Instalación Manual**
- Ver documentación completa en `docs/SETUP_INFRASTRUCTURE.md`

### Opción 2: Configuración Manual

1. **Instalar Docker Desktop**
   - Windows/macOS: https://www.docker.com/products/docker-desktop/
   - Linux: https://docs.docker.com/engine/install/

2. **Iniciar servicios de infraestructura**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d postgres redis
   ```

3. **Configurar el backend**
   ```bash
   cd src/backend
   npm install
   cp .env.example .env
   npx prisma migrate dev --name init
   npx prisma generate
   npm run dev
   ```

4. **Configurar el frontend**
   ```bash
   cd src/frontend
   npm install
   npm run dev
   ```

### 📚 Documentación Detallada

- **[Configuración de Infraestructura](docs/SETUP_INFRASTRUCTURE.md)** - Guía completa para PostgreSQL, Redis y servicios
- **[Arquitectura del Sistema](docs/ARCHITECTURE.md)** - Diseño técnico y decisiones arquitectónicas
- **[API Design](docs/API_DESIGN.md)** - Documentación de endpoints y contratos

### 🔧 Servicios de Desarrollo

Una vez configurado, tendrás acceso a:

- **Backend API**: http://localhost:3000
- **Frontend**: http://localhost:5173
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **pgAdmin** (opcional): http://localhost:8080
- **Redis Commander** (opcional): http://localhost:8081
- **Responsabilidad**: Visión estratégica y roadmap del producto
- **Stack**: Market Research, Analytics, Strategy

## 🏗️ Estructura del Proyecto

```
FreeFilas/
├── docs/
│   ├── agents/                    # Documentación de agentes
│   │   ├── UX_AGENT.md
│   │   ├── FRONTEND_AGENT.md
│   │   ├── BACKEND_AGENT.md
│   │   ├── INTEGRATOR_AGENT.md
│   │   ├── DEVOPS_AGENT.md
│   │   ├── QA_AGENT.md
│   │   └── PRODUCT_AGENT.md
│   └── AGENTS.md                  # Visión general de agentes
├── src/
│   ├── backend/                   # API y lógica de negocio
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── utils/
│   ├── frontend/                  # Interfaz de usuario
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── utils/
│   └── shared/                    # Tipos y utilidades compartidas
│       ├── types/
│       └── constants/
├── tests/                         # Tests automatizados
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── deployment/                    # Configuración de despliegue
│   ├── docker/
│   └── scripts/
├── package.json                   # Dependencias principales
└── README.md                      # Este archivo
```

## 🚀 Cómo Usar los Agentes

### En Cursor:

1. **Cargar el contexto específico del agente**:
   - Abre el archivo del agente que necesites
   - Lee su documentación completa
   - Entiende sus responsabilidades y stack

2. **Hacer preguntas específicas**:
   ```
   "Como Agente Backend, revisa esta implementación de la API de turnos"
   "Como Agente UX, evalúa este flujo de onboarding"
   "Como Agente DevOps, sugiere optimizaciones de performance"
   ```

3. **Solicitar revisiones de código**:
   ```
   "Como Agente QA, revisa este test unitario"
   "Como Agente Frontend, optimiza este componente React"
   "Como Agente Integrador, valida esta integración API"
   ```

4. **Pedir recomendaciones**:
   ```
   "Como Agente Producto, analiza esta métrica de negocio"
   "Como Agente UX, sugiere mejoras de accesibilidad"
   "Como Agente DevOps, recomienda estrategias de escalado"
   ```

### Ejemplos de Uso:

#### Para Desarrollo Backend:
```
"Como Agente Backend, implementa el endpoint POST /api/queues/:id/customers"
"Como Agente Backend, diseña el modelo de datos para Customer"
"Como Agente Backend, configura la integración con WhatsApp Business API"
```

#### Para Desarrollo Frontend:
```
"Como Agente Frontend, crea el componente QueueManager con Ant Design"
"Como Agente Frontend, implementa el hook useQueueWebSocket"
"Como Agente Frontend, optimiza el performance del dashboard"
```

#### Para Testing:
```
"Como Agente QA, escribe tests unitarios para QueueService"
"Como Agente QA, crea tests E2E para el flujo completo"
"Como Agente QA, implementa load testing para la API"
```

#### Para DevOps:
```
"Como Agente DevOps, configura el pipeline de CI/CD"
"Como Agente DevOps, implementa monitoreo con Prometheus"
"Como Agente DevOps, optimiza los costos de infraestructura"
```

## 🎯 Flujo de Trabajo Recomendado

### Fase 1: Planificación
1. **Product Agent** define requerimientos y roadmap
2. **UX Agent** crea wireframes y flujos de usuario
3. **Backend Agent** diseña la arquitectura de la API
4. **Frontend Agent** planifica los componentes

### Fase 2: Desarrollo
1. **Backend Agent** implementa la API y lógica de negocio
2. **Frontend Agent** desarrolla las interfaces
3. **Integrator Agent** coordina la integración
4. **QA Agent** valida la funcionalidad

### Fase 3: Despliegue
1. **DevOps Agent** configura la infraestructura
2. **QA Agent** ejecuta pruebas finales
3. **Product Agent** valida con usuarios
4. **UX Agent** optimiza basado en feedback

## 📊 Métricas de Éxito

### Técnicas:
- **Uptime**: > 99.5%
- **Response time**: < 200ms
- **Error rate**: < 0.1%
- **Setup time**: < 10 min

### Negocio:
- **MRR growth**: > 20%/mes
- **Customer acquisition**: < $50
- **Churn rate**: < 5%/mes
- **NPS**: > 50

## 🛠️ Stack Tecnológico

### Backend:
- **Node.js** + Express.js
- **TypeScript**
- **PostgreSQL** (SQLite para desarrollo)
- **Redis** (opcional para desarrollo)
- **Socket.io** para tiempo real
- **WhatsApp Business API**

### Frontend:
- **React** + TypeScript
- **Ant Design** para UI
- **Vite** para build
- **React Query** para estado
- **Socket.io-client** para tiempo real

### DevOps:
- **Docker** para containerización
- **GitHub Actions** para CI/CD
- **AWS/GCP** para cloud
- **Prometheus** + Grafana para monitoreo

### Testing:
- **Jest** para unit testing ✅
- **Supertest** para API testing ✅
- **Coverage**: 85% (Target: 80%) ✅
- **Tests Pasando**: 38/38 (100%) ✅
- **Cypress** para E2E testing (setup pendiente)
- **Artillery** para load testing

## 🚀 Próximos Pasos

1. **Setup del entorno de desarrollo**
2. **Implementación del MVP**
3. **Testing con restaurantes piloto**
4. **Lanzamiento beta**

## 📞 Contacto

- **Email**: equipo@freefilas.cl
- **WhatsApp**: +56912345678
- **Website**: https://freefilas.cl

## 📄 Licencia

MIT License - ver [LICENSE](LICENSE) para más detalles.

---

**¿Listo para comenzar el desarrollo con los agentes especializados?** 🚀
