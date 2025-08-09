#!/bin/bash

# Script de configuración rápida para FreeFilas - Desarrollo
# Este script automatiza la configuración del entorno de desarrollo

set -e  # Salir si cualquier comando falla

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
GRAY='\033[0;37m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Configurando entorno de desarrollo de FreeFilas...${NC}"

# Función para verificar si un comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Función para ejecutar Docker Compose
docker_compose_cmd() {
    if command_exists docker-compose; then
        docker-compose "$@"
    elif docker compose version >/dev/null 2>&1; then
        docker compose "$@"
    else
        echo -e "${RED}❌ Docker Compose no está disponible${NC}"
        exit 1
    fi
}

# Verificar prerrequisitos
echo -e "${YELLOW}📋 Verificando prerrequisitos...${NC}"

if ! command_exists docker; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo -e "${YELLOW}   Instala Docker desde: https://docs.docker.com/get-docker/${NC}"
    exit 1
fi

if ! docker_compose_cmd version >/dev/null 2>&1; then
    echo -e "${RED}❌ Docker Compose no está disponible${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker y Docker Compose están disponibles${NC}"

# Verificar si Docker daemon está ejecutándose
if ! docker info >/dev/null 2>&1; then
    echo -e "${RED}❌ Docker daemon no está ejecutándose${NC}"
    echo -e "${YELLOW}   Inicia Docker y vuelve a ejecutar este script${NC}"
    exit 1
fi

# Verificar si los contenedores ya están ejecutándose
echo -e "${YELLOW}🔍 Verificando contenedores existentes...${NC}"

existing_containers=$(docker ps --filter "name=freefilas" --format "{{.Names}}" 2>/dev/null || true)
if [[ -n "$existing_containers" ]]; then
    echo -e "${YELLOW}⚠️  Contenedores de FreeFilas ya están ejecutándose:${NC}"
    docker ps --filter "name=freefilas" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    
    echo -n "¿Deseas detener y recrear los contenedores? (y/N): "
    read -r response
    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}🛑 Deteniendo contenedores existentes...${NC}"
        docker_compose_cmd -f docker-compose.dev.yml down
    else
        echo -e "${BLUE}ℹ️  Manteniendo contenedores existentes${NC}"
        exit 0
    fi
fi

# Iniciar servicios de infraestructura
echo -e "${GREEN}🐳 Iniciando servicios de infraestructura...${NC}"

if docker_compose_cmd -f docker-compose.dev.yml up -d postgres redis; then
    echo -e "${GREEN}✅ Servicios iniciados correctamente${NC}"
else
    echo -e "${RED}❌ Error al iniciar los servicios${NC}"
    exit 1
fi

# Esperar a que los servicios estén listos
echo -e "${YELLOW}⏳ Esperando a que los servicios estén listos...${NC}"

max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    attempt=$((attempt + 1))
    sleep 2
    
    postgres_ready=$(docker exec freefilas-postgres pg_isready -U postgres 2>/dev/null || echo "not ready")
    redis_ready=$(docker exec freefilas-redis redis-cli ping 2>/dev/null || echo "not ready")
    
    if [[ "$postgres_ready" == *"accepting connections"* ]] && [[ "$redis_ready" == "PONG" ]]; then
        echo -e "${GREEN}✅ Todos los servicios están listos${NC}"
        break
    fi
    
    echo -e "${GRAY}   Intento $attempt/$max_attempts - Esperando...${NC}"
done

if [ $attempt -eq $max_attempts ]; then
    echo -e "${RED}❌ Los servicios no estuvieron listos en el tiempo esperado${NC}"
    echo -e "${YELLOW}   Verifica los logs: docker-compose -f docker-compose.dev.yml logs${NC}"
    exit 1
fi

# Verificar archivo .env
echo -e "${YELLOW}📝 Verificando configuración...${NC}"

env_path="src/backend/.env"
if [ ! -f "$env_path" ]; then
    echo -e "${YELLOW}⚠️  Archivo .env no encontrado, copiando desde .env.example${NC}"
    cp "src/backend/.env.example" "$env_path"
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
else
    echo -e "${GREEN}✅ Archivo .env existe${NC}"
fi

# Mostrar información de conexión
echo -e "\n${GREEN}🎉 ¡Configuración completada!${NC}"
echo -e "\n${CYAN}📊 Servicios disponibles:${NC}"
echo -e "${WHITE}   PostgreSQL: localhost:5432${NC}"
echo -e "${GRAY}     Usuario: postgres${NC}"
echo -e "${GRAY}     Contraseña: password${NC}"
echo -e "${GRAY}     Base de datos: freefilas_dev${NC}"
echo -e "\n${WHITE}   Redis: localhost:6379${NC}"
echo -e "\n${CYAN}🔧 Herramientas de administración (opcionales):${NC}"
echo -e "${GRAY}   Para iniciar pgAdmin: docker-compose -f docker-compose.dev.yml up -d pgadmin${NC}"
echo -e "${GRAY}   Luego visita: http://localhost:8080${NC}"
echo -e "${GRAY}   Para iniciar Redis Commander: docker-compose -f docker-compose.dev.yml up -d redis-commander${NC}"
echo -e "${GRAY}   Luego visita: http://localhost:8081${NC}"

echo -e "\n${CYAN}📚 Próximos pasos:${NC}"
echo -e "${WHITE}   1. cd src/backend${NC}"
echo -e "${WHITE}   2. npm install${NC}"
echo -e "${WHITE}   3. npx prisma migrate dev --name init${NC}"
echo -e "${WHITE}   4. npx prisma generate${NC}"
echo -e "${WHITE}   5. npm run dev${NC}"

echo -e "\n${CYAN}🛑 Para detener los servicios:${NC}"
echo -e "${WHITE}   docker-compose -f docker-compose.dev.yml down${NC}"

echo -e "\n${GREEN}✨ ¡Listo para desarrollar!${NC}"