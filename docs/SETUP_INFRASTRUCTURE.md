# Configuración de Infraestructura - FreeFilas

Este documento explica cómo configurar la infraestructura necesaria para ejecutar FreeFilas en desarrollo.

## Prerrequisitos

- Node.js 18+ instalado
- npm o yarn instalado
- Windows 10/11 (para esta guía)

## 1. Instalación y Configuración de PostgreSQL

### Opción A: Instalación Local

1. **Descargar PostgreSQL**
   - Visita https://www.postgresql.org/download/windows/
   - Descarga la versión más reciente (recomendado: PostgreSQL 15+)
   - Ejecuta el instalador

2. **Configuración durante la instalación**
   - Puerto: `5432` (por defecto)
   - Usuario: `postgres`
   - Contraseña: Elige una contraseña segura (ej: `password` para desarrollo)
   - Locale: `Spanish, Spain` o `English, United States`

3. **Crear la base de datos**
   ```sql
   -- Conectarse a PostgreSQL usando pgAdmin o psql
   CREATE DATABASE freefilas_dev;
   CREATE USER freefilas_user WITH PASSWORD 'freefilas_password';
   GRANT ALL PRIVILEGES ON DATABASE freefilas_dev TO freefilas_user;
   ```

4. **Actualizar .env**
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/freefilas_dev"
   ```

### Opción B: Docker (Recomendado para desarrollo)

1. **Instalar Docker Desktop**
   - Descargar desde https://www.docker.com/products/docker-desktop/
   - Instalar y reiniciar el sistema

2. **Ejecutar PostgreSQL en Docker**
   ```bash
   docker run --name freefilas-postgres \
     -e POSTGRES_DB=freefilas_dev \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=password \
     -p 5432:5432 \
     -d postgres:15
   ```

3. **Verificar que funciona**
   ```bash
   docker ps
   # Deberías ver el contenedor freefilas-postgres corriendo
   ```

## 2. Instalación y Configuración de Redis

### Opción A: Redis en Windows (WSL recomendado)

1. **Instalar WSL2**
   ```powershell
   wsl --install
   ```

2. **Instalar Redis en WSL**
   ```bash
   sudo apt update
   sudo apt install redis-server
   sudo service redis-server start
   ```

3. **Verificar Redis**
   ```bash
   redis-cli ping
   # Debería responder: PONG
   ```

### Opción B: Redis con Docker (Recomendado)

1. **Ejecutar Redis en Docker**
   ```bash
   docker run --name freefilas-redis \
     -p 6379:6379 \
     -d redis:7-alpine
   ```

2. **Verificar que funciona**
   ```bash
   docker exec -it freefilas-redis redis-cli ping
   # Debería responder: PONG
   ```

### Opción C: Memurai (Redis para Windows)

1. **Descargar Memurai**
   - Visita https://www.memurai.com/
   - Descarga la versión Developer (gratuita)
   - Instala siguiendo las instrucciones

2. **Configurar en .env**
   ```env
   REDIS_URL="redis://localhost:6379"
   ```

## 3. Configuración del archivo .env

Actualiza tu archivo `.env` en `src/backend/.env`:

```env
# Database Configuration
DATABASE_URL="postgresql://postgres:password@localhost:5432/freefilas_dev"

# JWT Configuration
JWT_SECRET="development-jwt-secret-key-that-is-at-least-32-characters-long-for-security"
JWT_REFRESH_SECRET="development-refresh-secret-key-that-is-at-least-32-characters-long-for-security"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server Configuration
PORT=3000
NODE_ENV="development"
LOG_LEVEL="debug"

# CORS Configuration
CORS_ORIGIN="http://localhost:5173"
FRONTEND_URL="http://localhost:5173"

# Redis Configuration
REDIS_URL="redis://localhost:6379"
REDIS_PASSWORD=""

# WhatsApp Business API Configuration (Development placeholders)
WHATSAPP_ACCESS_TOKEN="dev_access_token_placeholder"
WHATSAPP_PHONE_NUMBER_ID="dev_phone_number_id_placeholder"
WHATSAPP_BUSINESS_ACCOUNT_ID="dev_business_account_id_placeholder"
WHATSAPP_WEBHOOK_VERIFY_TOKEN="dev_webhook_verify_token_placeholder"
WHATSAPP_APP_SECRET="dev_app_secret_placeholder"
WHATSAPP_API_VERSION="v18.0"

# File Upload Configuration
MAX_FILE_SIZE="10485760"
UPLOAD_PATH="./uploads"

# Rate Limiting
RATE_LIMIT_WINDOW_MS="900000"
RATE_LIMIT_MAX_REQUESTS="100"

# Security
BCRYPT_ROUNDS="10"
SESSION_SECRET="development-session-secret-key"

# Email Configuration (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="dev@example.com"
SMTP_PASS="dev_password"
FROM_EMAIL="noreply@freefilas.com"
```

## 4. Inicializar la Base de Datos

1. **Ejecutar migraciones de Prisma**
   ```bash
   cd src/backend
   npx prisma migrate dev --name init
   ```

2. **Generar el cliente de Prisma**
   ```bash
   npx prisma generate
   ```

3. **Opcional: Poblar con datos de prueba**
   ```bash
   npx prisma db seed
   ```

## 5. Verificar la Configuración

1. **Probar conexión a PostgreSQL**
   ```bash
   cd src/backend
   npx prisma db pull
   ```

2. **Probar conexión a Redis**
   ```bash
   # Si tienes redis-cli instalado
   redis-cli ping
   ```

3. **Ejecutar el servidor**
   ```bash
   cd src/backend
   npm run dev
   ```

## 6. Docker Compose (Opción Todo-en-Uno)

Para una configuración más simple, puedes usar Docker Compose:

```yaml
# docker-compose.dev.yml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: freefilas_dev
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

Ejecutar con:
```bash
docker-compose -f docker-compose.dev.yml up -d
```

## Solución de Problemas

### Error: "Environment validation failed"
- Verifica que el archivo `.env` existe en `src/backend/.env`
- Asegúrate de que todas las variables requeridas están definidas
- Verifica que PostgreSQL y Redis están ejecutándose

### Error de conexión a PostgreSQL
- Verifica que PostgreSQL está ejecutándose: `pg_isready -h localhost -p 5432`
- Comprueba las credenciales en DATABASE_URL
- Asegúrate de que la base de datos existe

### Error de conexión a Redis
- Verifica que Redis está ejecutándose: `redis-cli ping`
- Comprueba la URL de Redis en REDIS_URL

### Puertos ocupados
- PostgreSQL (5432): `netstat -an | findstr 5432`
- Redis (6379): `netstat -an | findstr 6379`
- Backend (3000): `netstat -an | findstr 3000`

## Próximos Pasos

1. Una vez configurada la infraestructura, ejecuta las migraciones de Prisma
2. Configura las credenciales de WhatsApp Business API cuando estés listo
3. Configura el servicio de email para notificaciones
4. Considera usar un servicio de monitoreo como Sentry para producción