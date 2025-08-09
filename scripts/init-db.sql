-- Inicialización de la base de datos FreeFilas
-- Este script se ejecuta automáticamente cuando se crea el contenedor de PostgreSQL

-- Crear usuario específico para la aplicación (si no existe)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'freefilas_user') THEN
        CREATE USER freefilas_user WITH PASSWORD 'freefilas_password';
    END IF;
END
$$;

-- Otorgar permisos al usuario
GRANT ALL PRIVILEGES ON DATABASE freefilas_dev TO freefilas_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO freefilas_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO freefilas_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO freefilas_user;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO freefilas_user;

-- Configurar permisos por defecto para objetos futuros
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO freefilas_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO freefilas_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO freefilas_user;

-- Crear extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Configurar timezone
SET timezone = 'UTC';

-- Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE 'Base de datos FreeFilas inicializada correctamente';
END
$$;